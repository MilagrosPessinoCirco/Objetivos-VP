---

description: "Tareas de implementación de los ajustes al presupuesto de la tarea: monto con tope, montos editables y ejecución por CECO"
---

# Tasks: Ajustes al presupuesto de la tarea

**Input**: `specs/015-ajustes-presupuesto/` (`spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/ui-contracts.md`, `quickstart.md`)

**Prerequisites**:

- la feature 012 implementada y compilando (`npm run build` sin errores);
- **a cargo de la usuaria, antes de la primera prueba en el sitio de desarrollo** (T001): columna `PresupuestoTarea` en `Historial presupuesto` y título visible "Monto" en la columna del aporte de `Presupuesto tarea`.

**Tests**: no se piden ni se agregan. Sin tests automáticos ni mocks de pantalla, por decisión de la usuaria; se valida con `npm run build` y las pruebas manuales del [quickstart](./quickstart.md). No se agregan archivos de test ni configuración de Jest, ni se restauran los de la 012.

**Organization**: las tareas están agrupadas por historia, pero varias historias tocan los mismos archivos (servicio, reglas, loc); por eso la mayoría son secuenciales. Se marca [P] solo donde los archivos son distintos y no hay dependencias.

## Format: `[ID] [P?] [Story] Descripción con ruta de archivo`

- **[Story]**: historia de `spec.md`:
  - US1: cargar y editar los montos de los CECO con tope (P1);
  - US2: registrar una ejecución sobre un CECO (P1);
  - US3: ver el presupuesto en el detalle de la tarea y el historial (P1);
  - US4: ver el desglose por CECO en la iniciativa (P2).

## Reglas que aplican a TODAS las tareas

- No modificar `src/core/ui`. No reexportar `ui` desde `core/index.ts`. Si un elemento no tiene componente en `docs/design-system-catalog.md`, detenerse y consultar.
- No modificar `spec.md` ni `plan.md`. Si una tarea no puede cumplirse como está escrita, detenerse y explicar el motivo.
- En el código, `Aporte` (`CAMPO_APORTE`, `AporteObligatorio`, `AporteInvalido`, `aporte`) es el **"Monto"** del CECO en pantalla: solo cambian los textos visibles, no los identificadores.
- No crear, modificar ni eliminar listas, columnas, permisos ni datos reales de SharePoint. No agregar dependencias ni rutas ni componentes nuevos.
- Sin `any`, sin comentarios que expliquen código confuso, sin literales mágicos, sin textos hardcodeados (todo en `loc/`), sin textos de ayuda, mensajes de una línea. Importes en centavos enteros (`toCentavos`).
- Cada cambio de `src/core` (fuera de `src/core/ui`) se registra en `docs/plantilla-cambios.md` en T019.
- Toda tarea termina con `npm run build` sin errores.

---

## Phase 1: Setup

- [ ] T001 Avisar a la usuaria qué debe preparar antes de usar el código contra el sitio de desarrollo, y esperar su confirmación para las pruebas de las historias (no para compilar).
  - **Plan**: A3, A5, P1, P1b. **Data model**: "Lo que debe preparar la usuaria".
  - Pedir: (1) columna de búsqueda `PresupuestoTarea` en `Historial presupuesto`, a la lista **Presupuesto tarea** (columna `Title`), un valor, **no obligatoria**; (2) cambiar el título visible de la columna del aporte en `Presupuesto tarea` a **"Monto"** (el nombre interno no cambia); (3) dejar las ejecuciones de la 012 **sin CECO**.
  - No crear ni modificar nada en SharePoint. **Terminado**: la usuaria confirmó las tres cosas, o se dejó asentado que las pruebas en el sitio quedan bloqueadas hasta que lo haga.

---

## Phase 2: Foundational

**Purpose**: entidad, reglas puras, textos y contratos del servicio de los que dependen todas las historias.

**⚠️ CRÍTICO**: ninguna historia puede empezar hasta terminar esta fase.

- [x] T002 Agregar la referencia al CECO a la entidad `EjecucionPresupuesto` en `src/core/entities/EjecucionPresupuesto.ts` y a su datasource en `src/core/api/EjecucionPresupuesto/EjecucionPresupuestoDataSource.ts`.
  - **Spec**: FR-026. **Plan**: D1. **Contrato**: "Entidad y datasource".
  - Constante `CAMPO_CECO = 'PresupuestoTarea'` (búsqueda a "Presupuesto tarea", un valor, **no obligatoria**: las ejecuciones de la 012 quedan vacías) y propiedad `Ceco?: ILookupValue`, leída con `toLookupValue` (ausente = sin CECO).
  - `toListItem` envía `${CAMPO_CECO}Id` **solo si `Ceco` está definido**, para no pisar nada. `Tarea` sigue obligatoria.
  - Datasource: sumar `${CAMPO_CECO}/Id` y `${CAMPO_CECO}/Title` al `select` y la columna al `expand`. Las lecturas siguen filtrando por `Tarea` (columna indexada). Reutilizar los patrones de lookup que ya usan la entidad y el datasource.
  - **Terminado**: `npm run build` sin errores. Probar en el sitio solo después de T001.

- [x] T003 Reglas puras en `src/core/api/PresupuestoTarea/presupuestoReglas.ts`.
  - **Spec**: FR-002, FR-004, FR-014, FR-018, FR-019, FR-020. **Plan**: D2, D4, D8. **Contrato**: "Dominio y reglas puras".
  - Agregar a `PresupuestoRegla`: `MontosSuperanAprobado`, `AprobadoMenorQueMontos`, `CecoNoElegido`, `TareaSinCecos` (sin cambiar los existentes).
  - `montosSuperanAprobado(aprobado: number | undefined, montos: number[], sumaGuardada?: number): boolean`, en centavos con `toCentavos`: `false` sin aprobado; `false` si la suma es igual al aprobado; `true` si lo supera. **Excepción A1**: si `sumaGuardada` supera el aprobado, devuelve `false` cuando la suma de `montos` es **menor o igual** a `sumaGuardada`.
  - `ejecutadoPorCeco(cecos: PresupuestoTarea[], ejecuciones: EjecucionPresupuesto[]): number[]`: misma longitud y orden que `cecos`; suma de `Monto` de las ejecuciones con `Ceco.Id` igual al `Id` del CECO, en centavos exactos. Las ejecuciones sin `Ceco` no suman a ninguno.
  - `calcularPresupuesto(tareaId, aprobadoTarea | undefined, cecos, ejecuciones)`: `cecos[i].ejecutado` = `ejecutadoPorCeco`; ejecutado de la tarea = suma de **todas** las ejecuciones (con o sin CECO); saldo = aprobado (0 si está vacío) − ejecutado. Misma firma.
  - **Eliminar** `repartirEjecutado` y `mulDiv` y todo lo que solo ellos usaban (no dejar código muerto). No cambian `getAporteIssue`, `getFilasIssues`, `getMontoIssue`, `getComentarioIssue`, `superaAprobado`, `canCargarPresupuesto`, `calcularTotales` ni `agruparPorCeco`.
  - Como el servicio todavía usa `repartirEjecutado`, en esta tarea **borrar la función** y dejar su uso en `PresupuestoService.ts` para T005 haría fallar el build. Por eso T003 y T005 se hacen **juntas, sin ejecutar el build entre ellas**: el build de cierre es el de T005.
  - **Terminado**: `npm run build` sin errores al cerrar T005 (T003 + T005).

- [x] T004 (se ejecuta **después de T005**, para que el build compile) Textos de "Monto" y reglas nuevas en `src/webparts/objetivosVp/loc/mystrings.d.ts` y `src/webparts/objetivosVp/loc/en-us.js`, y sus consumidores en `src/webparts/objetivosVp/components/Presupuesto/presupuestoUtils.ts`, `PresupuestoTable/PresupuestoTable.tsx` y `PresupuestoCecosBloque/PresupuestoCecosBloque.tsx`.
  - **Spec**: FR-001, FR-030. **Plan**: D6. **Contrato**: "Textos de localización".
  - Claves nuevas (español AR, una línea, mismo orden en contrato e idioma): `PresupuestoColumnAmount` «Monto»; `PresupuestoRuleMontosExceedApproved` «La suma de los montos no puede superar el presupuesto aprobado.»; `PresupuestoRuleApprovedBelowMontos` «El presupuesto aprobado no puede ser menor que la suma de los montos.»; `PresupuestoRuleCecoNotChosen` «Elegí el CECO.»; `PresupuestoHistorySubjectCeco` «· {0} · CECO {1}».
  - Eliminar `PresupuestoColumnContribution`, `PresupuestoFieldContribution`, `PresupuestoRuleContributionRequired` y `PresupuestoRuleContributionInvalid` en el contrato **y** en `en-us.js`.
  - Reemplazar sus usos: `PresupuestoTable.tsx` (columna 2) → `PresupuestoColumnAmount`; `PresupuestoCecosBloque.tsx` (rótulo del monto, líneas con `Contribution`) → `PresupuestoColumnAmount` en el `Field` de los guardados y `PresupuestoFieldAmount` («Monto (USD)») en el campo de las filas nuevas; `presupuestoUtils.ts`: `AporteObligatorio` → `PresupuestoRuleAmountRequired`, `AporteInvalido` → `PresupuestoRuleAmountInvalid`.
  - En `getPresupuestoRuleMessage` mapear: `MontosSuperanAprobado` → `PresupuestoRuleMontosExceedApproved`; `AprobadoMenorQueMontos` → `PresupuestoRuleApprovedBelowMontos`; `CecoNoElegido` → `PresupuestoRuleCecoNotChosen`; `TareaSinCecos` → `PresupuestoSectionEmpty`.
  - **Terminado**: `grep -ri "aporte"` sobre `loc/en-us.js` no devuelve textos visibles. `npm run build` sin errores.

- [x] T005 Contratos del servicio en `src/core/api/PresupuestoTarea/IPresupuestoService.ts` y adaptación mínima de `PresupuestoService.ts` para que compile sin reparto.
  - **Plan**: D2, D3, D4. **Contrato**: "Servicio".
  - `IEjecucionInput` suma `cecoId?: number` (**opcional** por ahora, para que el panel de ejecución siga compilando; pasa a obligatorio en T012). Nuevo `IMontoEdicion { cecoId: number; aporte: number }`. `PresupuestoCampo` suma `'ceco' | 'tope'`. Agregar `editarMontos(tareaId: number, ediciones: IMontoEdicion[]): Promise<IPresupuestoTarea>` a `IPresupuestoService`. `IEjecucionRegistrada.repartoGuardado` conserva su nombre.
  - En `PresupuestoService.ts`: **solo quitar los usos** de `repartirEjecutado` (T003 ya borró la función y su import deja de existir); `crearCecos` deja de releer ejecuciones y de recalcular el guardado de los existentes (un CECO nuevo nace con `PresupuestoEjecutado = 0`); reemplazar `sincronizarReparto` por una sincronización de la suma por CECO con `ejecutadoPorCeco` que escribe `PresupuestoEjecutado` solo donde difiere (recálculo, no incremento) y devuelve `false` si falla una escritura. Implementar `editarMontos` en la clase como método que **lanza un error explícito de no implementado** (por ejemplo `throw new Error('editarMontos no está implementado todavía')`) hasta que T007 lo reemplace.
  - `registrarEjecucion` sigue aceptando `IEjecucionInput` sin `cecoId` hasta T011; el resto del servicio no cambia en esta tarea.
  - **Terminado**: `npm run build` sin errores (no queda ningún llamador roto).

**Checkpoint**: entidad, reglas, textos y contratos listos. Las historias pueden empezar.

---

## Phase 3: User Story 1 - Cargar y editar los montos con tope (Priority: P1) 🎯 MVP

**Goal**: con aprobado cargado, la suma de los montos no lo supera; los montos de los CECO guardados se editan; el aprobado cargado después no es menor que la suma.

**Independent Test**: escenarios 1 a 16 y L1 a L10, L16 de [quickstart.md](./quickstart.md).

- [x] T006 [US1] Tope en `crearCecos` y `cargarAprobado` en `src/core/api/PresupuestoTarea/PresupuestoService.ts`.
  - **Spec**: FR-002 a FR-005. **Plan**: D2. **Depende de**: T003, T005.
  - `crearCecos`: tras las validaciones existentes y con el aprobado y los montos guardados releídos, comparar la suma de guardados + nuevos con `montosSuperanAprobado(aprobado, montos, sumaGuardada)` (pasando la suma guardada para la excepción A1). Si falla: `PresupuestoValidationError` con `campos.tope = MontosSuperanAprobado` y el error en la fila nueva correspondiente; no escribir nada. Sin aprobado, no validar.
  - `cargarAprobado`: si el aprobado es menor que la suma de los montos guardados (en centavos; igual se acepta), `PresupuestoValidationError` con `campos.aprobado = AprobadoMenorQueMontos`. El no-op de repetir el mismo valor (reintento) y la regla de aprobado fijo no cambian.
  - **Terminado**: `npm run build` sin errores. Probar en el sitio (L1 a L5) solo después de T001.

- [x] T007 [US1] Implementar `editarMontos` en `src/core/api/PresupuestoTarea/PresupuestoService.ts`.
  - **Spec**: FR-007 a FR-011. **Plan**: D3. **Depende de**: T006.
  - Leer la tarea y los CECO (guardados). Validar: `assertPermiso`/habilitación como el resto de métodos (`RequiereInversion = Sí`, tarea no Cancelada, `canManagePresupuesto`); que cada `cecoId` pertenezca a la tarea (`campos.ceco`); cada monto con `getAporteIssue` (obligatorio, mayor que 0, a lo sumo 2 decimales), con los errores en `filas` alineadas con `ediciones`; y el tope sobre la suma de los guardados con las ediciones aplicadas con `montosSuperanAprobado(aprobado, montos, sumaGuardada)` (`campos.tope = MontosSuperanAprobado`).
  - Si hay cualquier error: `PresupuestoValidationError` y no escribir nada. Si no, `edit` de **solo `Aporte`** (`CAMPO_APORTE`) en los CECO cuyo monto cambió (los iguales no se tocan, FR-010). No recibe ni modifica el nombre del CECO. No hay regla contra lo ejecutado (FR-008). Devolver el presupuesto recalculado con `calcularPresupuesto`.
  - **Terminado**: `npm run build` sin errores.

- [x] T008 [US1] Montos editables en `src/webparts/objetivosVp/components/Presupuesto/PresupuestoCecosBloque/PresupuestoCecosBloque.tsx`.
  - **Spec**: FR-007, FR-009, FR-022. **Plan**: D5. **Contrato**: tabla de componentes. **Prototipo**: `docs/Gestion-Objetivos-VP-RRII-prototipo_v5/index.html` (`tInv`, bloque de CECO). **Componentes DS**: `Input` (`type="number"`, `step`, `required`, `errorMessage`), `Field`. **Depende de**: T004.
  - Nuevas props: `montosEditados: Record<number, string>` (clave = Id del CECO guardado; ausente = sin cambio), `montoIssues: Record<number, string | undefined>`, `onMontoChange(cecoId: number, valor: string)`.
  - Cada CECO guardado muestra el nombre en `Field` (no editable, sin botón de quitar) y el monto en `Input type="number"` con el valor editado o el guardado; con `soloLectura` ambos en `Field`. Las filas nuevas siguen igual y su `issues` puede traer el error del tope en el monto. Reutilizar el patrón existente del `Input` de las filas nuevas.
  - **Terminado**: `npm run build` sin errores.

- [x] T009 [US1] Estado y validación en vivo del tope en `src/webparts/objetivosVp/components/Tarea/TareaForm/TareaForm.tsx`.
  - **Spec**: FR-002 a FR-005, FR-007. **Plan**: D2, D5. **Depende de**: T003, T008.
  - En `TareaFormBody`, estado `montosEditados: Record<number, string>`; limpiar la entrada si el valor vuelve al guardado. Validar cada monto editado con `getAporteIssue` (mensajes de "Monto") y pasar `montoIssues` al bloque.
  - Tope en vivo sobre el estado final (guardados con sus ediciones + filas nuevas) con `montosSuperanAprobado(aprobadoGuardado, montos, sumaGuardada)`: con aprobado guardado, mostrar «La suma de los montos no puede superar el presupuesto aprobado.» en cada monto nuevo o editado **solo si hay montos cambiados**; con el aprobado aún vacío y uno escrito en el formulario, si la suma final lo supera, mostrar «El presupuesto aprobado no puede ser menor que la suma de los montos.» en el campo del aprobado. Con aprobado vacío y sin escribir, no validar. Solo lectura sin `canManagePresupuesto` (ya existente).
  - `buildMontos(): IMontoEdicion[]` devuelve solo los montos que difieren del guardado, ya como número. `onSave(tarea, cecosNuevos, montosEditados)`; el alta pasa `[]`. Bloquear el guardado si hay errores. Los cambios sin guardar de una fila editada se descartan al cerrar el panel, como las filas nuevas.
  - **Terminado**: `npm run build` sin errores.

- [x] T010 [US1] Guardado conjunto en `src/webparts/objetivosVp/components/Tarea/TareaForm/TareaFormPanel.tsx`.
  - **Spec**: FR-004, FR-006, FR-010, FR-011. **Plan**: D2, D7. **Depende de**: T007, T009.
  - `saveEdicion`: exigir `canManagePresupuesto` (releyendo permisos antes de escribir, como hoy) también cuando hay montos editados; sin permiso, no guardar nada y mostrar «No tenés permiso para realizar esta acción.».
  - Orden de escritura: editar la tarea → `editarMontos` (si hay ediciones) → `crearCecos` (si hay nuevos) → `cargarAprobado` **al final** (si se escribió un aprobado). Así el aprobado, irreversible, solo se escribe si cubre la suma final guardada.
  - Alta: el aprobado viaja con la tarea; `crearCecos` lo valida y, si falla, el alta se deshace como en la 012 (sin tarea a medias). Mostrar los errores del servicio (`campos.tope`, `campos.aprobado`, `filas`) en una línea junto al campo, usando `getPresupuestoRuleMessage`.
  - **Terminado**: `npm run build` sin errores. Probar escenarios 2 a 16, L1 a L10 y L16 del quickstart (después de T001).

**Checkpoint**: US1 funcional y probable sin tocar las ejecuciones.

---

## Phase 4: User Story 2 - Registrar una ejecución sobre un CECO (Priority: P1)

**Goal**: cada ejecución se imputa a un CECO elegido, sin redistribución; sin CECO no se puede registrar.

**Independent Test**: escenarios 17 a 24, 29 a 31 y L11 a L14 del quickstart.

- [x] T011 [US2] `registrarEjecucion` por CECO en `src/core/api/PresupuestoTarea/PresupuestoService.ts`.
  - **Spec**: FR-012 a FR-019, FR-026, FR-027. **Plan**: D4. **Depende de**: T005.
  - Además de las reglas de la 012 (habilitación, permiso con `verificar()`, monto con `getMontoIssue`, comentario con `superaAprobado` a nivel tarea): exigir que la tarea tenga CECO (`campos.tarea = TareaSinCecos`) y que `cecoId` sea uno de ellos (`campos.ceco = CecoNoElegido`). No hay tope por CECO.
  - Mientras `cecoId` sea opcional en `IEjecucionInput` (T005), un `cecoId` ausente se trata como `CecoNoElegido`; el panel actual aún no lo envía, por lo que hasta T012 registrar una ejecución falla en pantalla con ese error, pero el build compila.
  - Escribir la ejecución con `Ceco: { Id: cecoId }` además de `Tarea`; la conciliación de un `add` ambiguo suma `Ceco.Id` a sus criterios (Id mayor, mismo monto, comentario y CECO). Luego releer el historial y sincronizar `PresupuestoEjecutado` de cada CECO con la suma de sus ejecuciones (la sincronización de T005), solo donde difiere. Si una escritura de la sincronización falla, la ejecución queda registrada y devuelve `repartoGuardado: false`.
  - **Terminado**: `npm run build` sin errores.

- [x] T012 [US2] Selector de CECO en `src/webparts/objetivosVp/components/Presupuesto/PresupuestoEjecucionPanel/PresupuestoEjecucionPanel.tsx`.
  - **Spec**: FR-012, FR-013. **Plan**: A1, mapeo de componentes. **Prototipo**: sin correspondencia (H10): aproximación A1. **Componentes DS**: `Dropdown` (`label`, `options`, `value`, `required`, `errorMessage`, `onChange`), `Input`, `Panel`. **Depende de**: T004, T011.
  - Primer campo del panel, sobre Monto y Comentario: `Dropdown` `required` con rótulo `PresupuestoColumnCeco` («CECO»), marcador `ObjetivoFormSelect` («Seleccionar»), opciones = `presupuesto.cecos` (clave = Id de la fila, texto = nombre), **sin valor inicial**. Reutilizar el uso del `Dropdown` de `TareaForm.tsx`.
  - Sin CECO elegido, mostrar «Elegí el CECO.» (`PresupuestoRuleCecoNotChosen`) y no guardar. Enviar `cecoId` en `IEjecucionInput`. Mismas props del panel.
  - En `src/core/api/PresupuestoTarea/IPresupuestoService.ts`, **volver obligatorio** `cecoId: number` en `IEjecucionInput` (era opcional desde T005) y corregir en la misma tarea cualquier otro llamador de `registrarEjecucion` para que el build siga sin errores.
  - **Terminado**: `npm run build` sin errores.

- [x] T013 [US2] Ocultar "Registrar ejecución" sin CECO en `src/webparts/objetivosVp/components/Tarea/TareaDetalle/TareaPresupuesto/TareaPresupuesto.tsx`.
  - **Spec**: FR-013. **Plan**: A4. **Depende de**: T012.
  - No mostrar el `Button` "Registrar ejecución" si `presupuesto.cecos` está vacío; la tabla ya muestra «Esta tarea no tiene CECO cargados.» (`PresupuestoSectionEmpty`). El resto de las condiciones del botón no cambia. Sin cambio de props.
  - **Terminado**: `npm run build` sin errores. Probar escenarios 17 a 24 y L11 a L14 (después de T001).

**Checkpoint**: US1 y US2 funcionan; el ejecutado ya se imputa por CECO.

---

## Phase 5: User Story 3 - Detalle de la tarea e historial (Priority: P1)

**Goal**: la tabla muestra CECO, Monto y Ejecutado real; el historial muestra el CECO de cada ejecución nueva y las viejas sin CECO.

**Independent Test**: escenarios 25 a 27 y L15 del quickstart.

- [x] T014 [US3] CECO en el historial en `src/webparts/objetivosVp/components/Presupuesto/PresupuestoHistorialPanel/PresupuestoHistorialPanel.tsx`.
  - **Spec**: FR-017, FR-024. **Plan**: A2, D6. **Prototipo**: sin correspondencia (H10): aproximación A2. **Componentes DS**: `ActivityItems` (sin cambios), `Panel`. **Depende de**: T002, T004.
  - Nueva prop `cecos: ICecoPresupuesto[]`. El nombre del CECO de cada ejecución se resuelve por `Ceco.Id` contra `cecos`, con el `Title` de la búsqueda como alternativa.
  - `subject`: con CECO, `PresupuestoHistorySubjectCeco` → «· USD 30,00 · CECO 4100123» (importe con `formatMonto`); sin CECO (ejecuciones de la 012), `PresupuestoHistorySubject` («· USD 30,00»), sin esa parte. Orden de más reciente a más antigua, sin acciones de editar ni borrar, como hoy.
  - **Terminado**: `npm run build` sin errores.

- [x] T015 [US3] Pasar los CECO al historial en `src/webparts/objetivosVp/components/Tarea/TareaDetalle/TareaDetalle.tsx`.
  - **Spec**: FR-023, FR-024. **Depende de**: T014.
  - Pasar `presupuesto.cecos` a `PresupuestoHistorialPanel`.
  - Lista de verificación (no hay que cambiar nada si se cumple): la tabla `PresupuestoTable` tiene las columnas CECO, Monto y Ejecutado; **sin fila de total**; **sin saldo por CECO**; las tarjetas de **aprobado, ejecutado y saldo** quedan **sin cambios** de formato.
  - **Terminado**: `npm run build` sin errores. Probar escenarios 25 a 27 y L15 (después de T001).

**Checkpoint**: US1, US2 y US3 funcionan.

---

## Phase 6: User Story 4 - Desglose por CECO en la iniciativa (Priority: P2)

**Goal**: el desglose de la iniciativa muestra CECO, Monto y Ejecutado sumados por CECO normalizado, sin tareas canceladas.

**Independent Test**: escenario 28 del quickstart.

- [x] T016 [US4] Verificar el desglose en `src/webparts/objetivosVp/components/Iniciativa/IniciativaDetalle/IniciativaPresupuesto/IniciativaPresupuesto.tsx`.
  - **Spec**: FR-021, FR-025. **Plan**: "IniciativaPresupuesto.tsx no cambia". **Depende de**: T003, T004.
  - Confirmar que usa `PresupuestoTable` (rótulo "Monto" por T004) y `agruparPorCeco`/`calcularTotales` sin cambios, y que con el ejecutado real por CECO (T003) el desglose suma monto y ejecutado por CECO normalizado y excluye tareas Canceladas. No modificar el archivo salvo que se detecte una diferencia; en ese caso, informarla antes de cambiar.
  - **Terminado**: `npm run build` sin errores. Probar escenario 28 (después de T001).

---

## Phase 7: Polish & Cross-Cutting

- [x] T017 Barrido de "aporte" visible: buscar `aporte` (sin distinguir mayúsculas) en `src/webparts/objetivosVp/loc/`, en los componentes de `Presupuesto/`, `Tarea/` e `Iniciativa/` y en los textos de error, y confirmar que ningún texto visible lo contiene (los identificadores del código se conservan). **Spec**: FR-001, SC-006.

- [x] T018 Búsqueda de código muerto: confirmar que no quedan referencias a `repartirEjecutado`, `mulDiv`, `sincronizarReparto` ni a las claves `...Contribution...` en `src/`. **Spec**: FR-014.

- [x] T019 Registrar los cambios de `src/core` en `docs/plantilla-cambios.md`: fecha, archivo, cambio, motivo y feature `015-ajustes-presupuesto` para `EjecucionPresupuesto.ts`, `EjecucionPresupuestoDataSource.ts`, `presupuestoReglas.ts`, `IPresupuestoService.ts` y `PresupuestoService.ts`.

- [x] T020 Preparar la actualización de `docs/especificacion-funcional.md` (RF-15 y C-06, v1.13) como propuesta en `specs/015-ajustes-presupuesto/cambios-especificacion-funcional.md` (como la 013), con "Monto" en lugar de "aporte", el tope, la edición de montos, la ejecución por CECO y el historial con CECO. **No modificar `docs/` hasta que la usuaria apruebe.** **Plan**: D10.

- [x] T021 Ejecutar `npm run build` completo (lint + `heft build`) y registrar el resultado. No desactivar ni relajar reglas de lint. **Principio V.**

- [ ] T022 Ejecutar el [quickstart](./quickstart.md) completo (escenarios 1 a 32 y L1 a L16) en el sitio de desarrollo, **solo con T001 confirmada** y con autorización para escribir datos de prueba. Informar qué escenarios se pudieron ejecutar y cuáles no.

---

## Phase 8: Ajustes visuales (sin cambios de comportamiento)

- [x] T023 Botón principal del panel "Registrar ejecución" en `src/webparts/objetivosVp/components/Presupuesto/PresupuestoEjecucionPanel/PresupuestoEjecucionPanel.tsx`: el texto pasa de `strings.Save` a `strings.PresupuestoRegisterExecution` (clave existente, «Registrar ejecución»; no se agrega clave ni texto fijo). Cancelar no cambia. **Terminado**: `npm run build` sin errores.

- [x] T024 Botón "Agregar CECO" más chico en `PresupuestoCecosBloque.tsx` y `PresupuestoCecosBloque.module.scss`: mismo `Button` `size="small"` e ícono; el estilo `.small` del DS pierde por especificidad contra `.button`, así que se aplica una clase local (`.agregar`) con los valores del propio `.small` (alto mínimo 28px, relleno 4px 12px), sin tocar `src/core/ui` y sin alterar el alto de la franja del título (34px). **Terminado**: `npm run build` sin errores.

- [x] T025 Tacho de cada CECO nuevo en `PresupuestoCecosBloque.tsx` y `PresupuestoCecosBloque.module.scss`: cada fila es una grilla de dos campos y una tercera columna fija de 28px (también en los CECO guardados, donde queda vacía) para que los campos no cambien de ancho; el tacho se centra con la caja de los campos (etiqueta 14px + separación 5px + media diferencia de alto) y no depende de los mensajes de error. Se quitan los estilos que quedaron sin uso. Sin cambios en el orden del formulario ni en los textos «Monto (USD)». **Terminado**: `npm run build` sin errores.

---

## Dependencies & Execution Order

- **Setup (T001)**: no bloquea la compilación; bloquea las pruebas contra el sitio.
- **Foundational (T002 → T003 + T005 → T004)**: secuencial. T003 y T005 se hacen juntas (el build de cierre es el de T005); T004 depende de los identificadores de T003. Bloquea todas las historias.
- **US1 (T006 → T007 → T010; T008 → T009 → T010)**: T006 y T007 son del servicio (secuenciales); T008 y T009 son de pantalla y pueden avanzar en paralelo con T006/T007 **si hay dos personas**, pero T010 espera a ambos.
- **US2 (T011 → T012 → T013)**: T011 depende de T005 y comparte archivo con T006/T007, por lo que va después.
- **US3 (T014 → T015)**: depende solo de T002 y T004; puede hacerse en paralelo con US1 y US2 si hay otra persona.
- **US4 (T016)**: depende de T003 y T004.
- **Polish (T017 a T022)**: después de las historias deseadas.

### Parallel Opportunities

- [P] no se usa de forma explícita: casi todo comparte archivos. Las únicas ramas independientes son pantallas (T008, T009), historial (T014, T015) y verificación de la iniciativa (T016), que no tocan el servicio.

## Implementation Strategy

### MVP primero (US1)

1. T001 (aviso), T002 a T005.
2. T006 a T010 → **validar US1** con el quickstart (escenarios 1 a 16, L1 a L10, L16).
3. Seguir con US2 (T011 a T013), US3 (T014, T015) y US4 (T016); validar cada una.
4. Polish (T017 a T022).

### Entrega incremental

Cada tarea deja la aplicación compilando. T003 borra `repartirEjecutado` y T005 solo quita sus usos; desde ese punto no hay reparto. US1 se puede probar sin US2, pero entre T005 y T012 el panel de ejecución no envía `cecoId` y registrar una ejecución falla en pantalla con «Elegí el CECO.», por lo que US1 y US2 deberían desplegarse juntas.

## Notes

- Todas las tareas terminan con `npm run build`.
- Sin tests ni mocks de pantalla, por decisión de la usuaria; validación manual con el quickstart.
- Commit por tarea o grupo lógico solo cuando la usuaria lo pida.

---

## Phase 9: Convergence

- [x] T026 Resolver la discrepancia de permisos entre el plan y el código por plan: D7 (doble verificación de permiso en el servicio y en el formulario) (contradicts). Hoy `PresupuestoService` no verifica permisos (no conoce al usuario) y solo lo hacen `TareaFormPanel` y `PresupuestoEjecucionPanel`. Antes de implementar, la usuaria decide: (a) mantener solo la verificación de los paneles y corregir el texto de D7 del lado de la especificación, o (b) cambiar la firma de los servicios para recibir el permiso. No cambiar firmas sin esa decisión.
- [x] T027 Mostrar los errores del servicio junto al campo en `src/webparts/objetivosVp/components/Tarea/TareaForm/TareaForm.tsx` y `TareaFormPanel.tsx` por FR-005 (partial). Cuando `PresupuestoValidationError` llega desde el servicio (por ejemplo, por una edición simultánea), `save` muestra el mensaje genérico `PresupuestoCecosSaveError`; mapear `campos.tope`, `campos.aprobado` y `filas` a un mensaje de una línea en el monto o el aprobado correspondiente con `getPresupuestoRuleMessage`.
- [x] T028 Evitar el rechazo por CECO repetido al reintentar un guardado de edición que falló después de escribir los CECO nuevos, en `src/webparts/objetivosVp/components/Tarea/TareaForm/TareaFormPanel.tsx`, por spec Edge Cases: «Falla al guardar: reintentar no duplica» (partial). Si `crearCecos` ya escribió y falla `cargarAprobado`, el reintento vuelve a enviar los mismos CECO y recibe `CecoRepetido`; recargar el presupuesto de la tarea y descartar los borradores ya guardados antes de reintentar.
- [x] T029 Revisar y justificar los cambios de rendimiento del guardado por plan: Constitution IV «Se implementa lo que pide la tarea» (unrequested). Se agregó lectura en paralelo en `PresupuestoService.ts` y el alta paralela de la primera entrada de avance y los CECO en `TareaFormPanel.tsx` (pedido aparte de la usuaria, fuera de la spec). Dejar la decisión registrada en `docs/plantilla-cambios.md` (entrada del servicio) o revertir la parte del alta si la usuaria lo prefiere.
