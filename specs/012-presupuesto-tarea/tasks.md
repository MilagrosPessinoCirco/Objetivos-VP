---

description: "Tareas de implementación de Presupuesto de la tarea por CECO (aprobado propio de la tarea, CECO con aporte y reparto del ejecutado)"
---

# Tasks: Presupuesto de la tarea por CECO

**Input**: `specs/012-presupuesto-tarea/` (`spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/ui-contracts.md`, `quickstart.md`)

**Corrección del 2026-11-27**: el presupuesto aprobado es un dato propio de la tarea (manual, opcional, fijo una vez cargado) y no la suma de los aportes de los CECO; los CECO son filas independientes con su aporte que reparten el ejecutado. Estas tareas reemplazan a las anteriores y reutilizan lo que sigue valiendo.

**Prerequisites**:

- las features 006, 007, 010 y 011 completas y compilando (`npm run build` sin errores); `npm ci` ejecutado;
- prototipo `docs/Gestion-Objetivos-VP-RRII-prototipo_v5/index.html` y `docs/design-system-catalog.md`;
- **precondición para la primera prueba contra el sitio de desarrollo (no es una tarea de código)**: la usuaria prepara en SharePoint (detalle en [plan.md](./plan.md#verificaciones-y-preparación-a-cargo-de-la-usuaria)):
  - **P1**: columna `PresupuestoAprobado` en `Tarea` (Número, 2 decimales, no obligatoria) y lista `Historial presupuesto` con `Tarea` (búsqueda a la lista **Tarea**, un valor, indexada, obligatoria), `Monto` (tipo **Número** con 2 decimales, no Moneda), `Comentario` (texto de varias líneas, sin formato) y `Title`. `PresupuestoTarea` deja de usarse. **El código avisa antes de usar la columna de Tarea (R10): sin ella, la lectura de tareas falla.**
  - **P2**: permisos de `Presupuesto tarea` e `Historial presupuesto`: Colaborar para Usuario, CargadorObjetivo y Administrador; Lectura para Visualizador. **P3**: índices en `Historial presupuesto.Tarea` y `Presupuesto tarea.Tarea`. **P4**: `Tarea.RequiereInversion` sí/no, por defecto "No".
  - **V1** nombres internos (aporte: `PresupuestoAprobado` de Presupuesto tarea, o `Aporte` si se renombra y se avisa); **V2** `PresupuestoEjecutado` y `Saldo` no obligatorias; **V3** tipos Número con 2 decimales; **V4** Colaborar permite crear, editar `PresupuestoEjecutado` y eliminar (solo deshacer un alta); **V5** volumen de ejecuciones por tarea.

**Tests**: se piden. Unitarios del reparto, las reglas, el servicio, las entidades y los permisos, con datasources falsos inyectados. Sin mocks en pantalla. Sin dependencias nuevas.

**Organization**: por historia: US1 cargar el presupuesto desde el formulario (P1), US2 ver el presupuesto de la tarea y registrar ejecuciones (P1), US3 presupuesto de la iniciativa (P1), US4 permisos (P1).

## Format: `[ID] [P?] [Story] Descripción con ruta de archivo`

## Reglas que aplican a TODAS las tareas

- **Validación (constitución V)**: cada tarea termina con `npm run build` sin errores; las que tocan tests, también `npx heft test --clean` en verde. Las verificaciones manuales requieren P1 a P4 y autorización explícita para escribir en el sitio de desarrollo.
- **Bloqueo**: si una tarea no puede cumplirse como está escrita, o necesita modificar `src/core/ui`, `package.json` o configuración global, o agregar una dependencia, detenerse y consultar.
- **Referencia al prototipo**: `t_bud`, `i_bud`, `tInv` y el bloque "Resultados clave" del formulario de la iniciativa (006). **No reproducir**: tarjeta CECO de un solo valor, un solo CECO en el formulario, "Ejecutado" en el avance, saldo por CECO, fila de total, textos de ayuda.
- **Textos** desde `import * as strings from 'ObjetivosVpWebPartStrings';`; claves de [contracts/ui-contracts.md](./contracts/ui-contracts.md#textos-de-localización).
- **`src/core/ui` es de solo lectura.** Imports por capa. Consultar `docs/design-system-catalog.md` antes de tocar la interfaz.
- **TypeScript estricto**: sin `any` nuevos (salvo el item de SharePoint, patrón existente), sin comentarios de código, sin literales mágicos. Target ES5 (sin `BigInt`).
- **Estilos**: solo tokens del DS, sin hexadecimales; `.module.scss` junto a su componente.
- **Datos (FR-026)**: no se crean ni modifican listas, columnas, índices ni permisos desde código. Importes: a lo sumo 2 decimales y sumas en centavos. `Title` lo escribe siempre la app. **Constantes sin ambigüedad**: `CAMPO_APROBADO_TAREA` (Tarea) y `CAMPO_APORTE` (Presupuesto tarea) nombran columnas distintas con el mismo nombre interno.
- **Permisos (D8)**: `Permisos.ts` e `IPermisos` suman `canManagePresupuesto` (2026-11-30); `canUpdateTarea` no cambia; el servicio no recibe permisos.
- **Cambios en `src/core`**: se registran en `docs/plantilla-cambios.md`.
- **Fuera de alcance**: vista por CECO, presupuesto de objetivo, ampliaciones, SAP, tablero, cumplimiento homologado.

## Phase 1: Setup

- [X] T001 Verificar la rama (`012-presupuesto-tarea`), `npm run build` y `npx heft test --clean` antes de tocar nada. **Criterio de terminado**: ambos verdes.

## Phase 2: Foundational (datos, reglas, reparto, servicio y textos)

- [X] T002 [P] En `src/core/entities/Tarea.ts` y `src/core/api/Tarea/TareaDataSource.ts`: propiedad `PresupuestoAprobado` (número, 2 decimales, opcional) mapeada con la constante exportada `CAMPO_APROBADO_TAREA = 'PresupuestoAprobado'`; `toListItem` la envía solo si está definida; el `select` la pide. **Spec**: FR-005, FR-025. **Plan**: D1. **Criterio de terminado**: build verde; un valor vacío queda sin definir.
- [X] T003 [P] En `src/core/entities/PresupuestoTarea.ts` y `PresupuestoTareaDataSource.ts`: la fila es el CECO de la tarea: `Tarea`, `CECO`, `Aporte` (columna `PresupuestoAprobado` de Presupuesto tarea, constante `CAMPO_APORTE`), `PresupuestoEjecutado`; sin `Saldo`; `getFilteredItemsByTareas`. **Criterio de terminado**: build verde.
- [X] T004 [P] En `src/core/entities/EjecucionPresupuesto.ts` y `src/core/api/EjecucionPresupuesto/`: la ejecución se refiere a la **tarea** (`CAMPO_TAREA = 'Tarea'`, propiedad `Tarea`, `TareaId` al escribir), `Monto` (número) y `Comentario`; datasource con `getFilteredItemsByTareas` (tandas de 40), `getFilteredItems`, `add` y `getById`; `edit` y `delete` solo por el patrón base. **Criterio de terminado**: build verde.
- [X] T005 Reescribir `src/core/api/PresupuestoTarea/presupuestoReglas.ts` según [ui-contracts.md](./contracts/ui-contracts.md#dominio-y-reglas-puras-core-apipresupuestotareapresupuestoreglasts): `PresupuestoRegla` (incluye `AprobadoInvalido` y `AprobadoYaCargado`; sin regla de suma), `getAprobadoIssue` (vacío válido; 0, negativo o más de 2 decimales inválidos), `getFilasIssues` (CECO obligatorio, largo, repetido entre nuevas y contra guardados; aporte obligatorio y > 0), `getMontoIssue`, `getComentarioIssue`, `superaAprobado(presupuesto, monto)` (aprobado vacío: siempre), `canCargarPresupuesto`, **`repartirEjecutado`** (única función de reparto, centavos, división larga exacta sin `BigInt`, mayor resto, empate por orden de alta; sin CECO o con aportes que suman 0, sin reparto), `calcularPresupuesto(tareaId, aprobadoTarea, cecos, ejecuciones)` (aprobado = el de la tarea, **no** la suma de aportes), `calcularTotales` (suma el aprobado de cada tarea) y `agruparPorCeco`. **Spec**: FR-005 a FR-009, FR-011, FR-012, FR-015 a FR-018. **Criterio de terminado**: sin dependencias de `webparts`; build verde.
- [X] T006 `src/core/api/PresupuestoTarea/presupuestoReglas.test.ts`: aprobado vacío válido y 0, negativo, coma y 3 decimales inválidos; CECO repetido (espacios y mayúsculas, entre filas y contra guardados); aporte 0, negativo y 3 decimales; monto 0, negativo y 3 decimales; `superaAprobado` justo en el límite, un centavo más, aprobado vacío y **contra el aprobado de la tarea y no contra la suma de aportes**; `canCargarPresupuesto` (Finalizada sí, Cancelada no, "No" no); aportes que suman menos, igual y más que el aprobado sin cambiar aprobado ni saldo; suma exacta 0,1 + 0,2; **reparto**: 80/10/10 con ejecutado 50 da 40/5/5, 100,01 entre tres aportes iguales da 33,34/33,34/33,33 con suma exacta, empate por orden de alta, mayor resto, sin CECO, ejecutado 0, montos grandes y ejecutado mayor que el aprobado; CECO cargados después de las ejecuciones; total de iniciativa con aprobado distinto de la suma de aportes; el mismo CECO en dos tareas. **Criterio de terminado**: tests verdes.
- [X] T007 [P] Actualizar las claves `Presupuesto*` de `src/webparts/objetivosVp/loc/mystrings.d.ts` y `loc/en-us.js` a la tabla de [ui-contracts.md](./contracts/ui-contracts.md#textos-de-localización) (incluye `PresupuestoFieldApproved`, `PresupuestoRuleApprovedInvalid`, `PresupuestoRuleApprovedAlreadyLoaded` y el mensaje de "No" con presupuesto cargado). **Criterio de terminado**: contrato y archivo de idioma sincronizados; build verde.
- [X] T008 Reescribir `IPresupuestoService.ts`, `PresupuestoService.ts` y `getPresupuestoService.ts` según [ui-contracts.md](./contracts/ui-contracts.md#servicio-ipresupuestoservice): `getByTarea` (lee tarea, CECO y historial), `getByTareas` (usa el aprobado de cada tarea; descarta Canceladas), `tienePresupuesto`, **`cargarAprobado`** (habilitación, > 0, una sola vez; mismo valor = no-op; otro = `AprobadoYaCargado`; escribe solo `PresupuestoAprobado` de la tarea), **`crearCecos(tareaId, nuevos)`** (solo nuevos; rechaza repetidos contra guardados y entre nuevos; escribe con `PresupuestoEjecutado` repartido; recalcula el reparto de los existentes si ya había CECO; no valida la suma de aportes; concilia un `add` ambiguo; deshace los creados en esa llamada si falla), `registrarEjecucion` (comentario obligatorio contra el aprobado de la tarea; concilia el reintento; sincroniza el reparto desde el historial; `repartoGuardado`) y `eliminarCecos`. **Spec**: FR-005 a FR-012, FR-015 a FR-019, FR-021, FR-023. **Criterio de terminado**: sin `any` nuevos ni importaciones de `webparts`; build verde.
- [X] T009 `src/core/api/PresupuestoTarea/PresupuestoService.test.ts` con datasources falsos en memoria (nombres de dominio `Tarea`, `Aporte`, `PresupuestoEjecutado`, `PresupuestoAprobado`): varios CECO sin aprobado; aportes mayores, menores e iguales que el aprobado sin error y sin cambios en aprobado ni saldo; guardar con "Sí" sin aprobado y sin CECO; cargar el aprobado después; aprobado 0 o negativo rechazado; **edición del aprobado ya cargado rechazada** (y mismo valor sin efecto); ejecución con aprobado vacío exige comentario; ejecución que supera el aprobado con y sin comentario y que lo deja justo igual; CECO repetido; aporte 0 o negativo; **agregar un CECO a una tarea que ya tiene CECO** (solo se crea el nuevo; los existentes y su aporte no cambian); **agregar un CECO después de ejecuciones con recálculo del reparto**; cambio a "No" con aprobado, con CECO y con ejecuciones (`tienePresupuesto`); tarea Cancelada y Finalizada; falla al guardar con deshacer y sin deshacer; **reintento sin duplicar** (CECO, aprobado y ejecución); falla parcial del reparto con **recálculo en la próxima ejecución**; reparto guardado 40/5/5; suma exacta de 0,1 + 0,2; **total de iniciativa con aprobado distinto de la suma de aportes** y el mismo CECO en dos tareas; `edit` solo de `PresupuestoEjecutado` y `PresupuestoAprobado`, sin `delete` salvo `eliminarCecos`. **Criterio de terminado**: tests verdes.
- [X] T010 [P] `src/core/entities/Tarea.test.ts`, `EjecucionPresupuesto.test.ts` y `PresupuestoTarea.test.ts`: lectura y escritura de `CAMPO_APROBADO_TAREA`, `CAMPO_TAREA` y `CAMPO_APORTE`; montos como número; sin `Saldo`; actualización parcial. **Criterio de terminado**: tests verdes.
- [X] T011 [P] `components/Presupuesto/presupuestoUtils.ts`: `formatMonto` (negativo con guion ASCII: `USD -1.000,00`), `getPresupuestoRuleMessage` (incluye `AprobadoInvalido` y `AprobadoYaCargado`), `buildCecoRows` y `buildDesgloseRows`. **Spec**: FR-029. **Criterio de terminado**: build verde.
- [X] T012 [P] Hooks `usePresupuestoTarea.ts` y `usePresupuestoIniciativa.ts` en `src/core/api/PresupuestoTarea/` (sin mostrar vacío antes de terminar de cargar). **Criterio de terminado**: build verde.

**Checkpoint**: datos, reglas, reparto, servicio y textos listos; build y tests verdes.

## Phase 3: User Story 1 — Cargar el presupuesto desde el formulario de la tarea (P1) 🎯 MVP

**Independent Test**: quickstart 1 a 16 y 38.

- [X] T013 [US1] `components/Presupuesto/PresupuestoCecosBloque/PresupuestoCecosBloque.tsx` (+ `.module.scss`) con el patrón de `ResultadosClaveBloque`: primero "Presupuesto aprobado (USD)" (`Input type="number"` editable mientras esté vacío; `Input` `disabled` con el valor cuando ya está cargado); luego los CECO guardados en solo lectura (`Field`, sin botón de quitar), las filas nuevas (CECO y Aporte, con botón de quitar) y "Agregar CECO" siempre disponible. No hay un aprobado calculado como suma. **DS**: `SectionBand`, `Input`, `Button`, `Tooltip`, `Field`. **Spec**: FR-004 a FR-009. **Criterio de terminado**: build verde.
- [X] T014 [US1] `components/Tarea/TareaForm/TareaForm.tsx`: bloque Presupuesto después de las fechas (encabezado siempre visible, "Agregar CECO" solo con "Sí", campo "Requiere inversión" debajo; con "Sí", aprobado y filas); solo lectura sin `canManagePresupuesto`; validar el aprobado (si se carga, > 0) y las filas (`getFilasIssues` contra guardados), sin validar la suma de aportes; `buildTarea` lleva `PresupuestoAprobado` solo si se está cargando; `onSave(tarea, cecosNuevos)`; mostrar el error de FR-003a. **Criterio de terminado**: con "No" solo se ven el encabezado y el campo; con "Sí" se puede guardar sin aprobado ni CECO; build verde.
- [X] T015 [US1] `components/Tarea/TareaForm/TareaFormPanel.tsx`: cargar el presupuesto con `usePresupuestoTarea`. **Alta**: tarea (con el aprobado), primera entrada y `crearCecos`, con referencias; si falla un paso, deshacer en orden inverso (`eliminarCecos`, entrada, tarea); reintentar limpia los CECO del intento y los vuelve a crear. **Edición**: editar la tarea; si corresponde, `cargarAprobado` y `crearCecos` solo con los nuevos; rechazar el cambio de Sí a No si `tienePresupuesto`; `verificar()` antes de escribir. **Spec**: FR-003a, FR-010, FR-021. **Criterio de terminado**: build verde.
- [ ] T016 [US1] Verificar la fase en el sitio de desarrollo: quickstart 1 a 16 y 38; revisar contra `tInv` y el bloque de la 006. **Criterio de terminado**: escenarios en verde.

## Phase 4: User Story 2 — Ver el presupuesto de la tarea y registrar ejecuciones (P1)

**Independent Test**: quickstart 17 a 28, 39 y 40.

- [X] T017 [P] [US2] `components/Presupuesto/PresupuestoTable/PresupuestoTable.tsx`: `Table` de tres columnas CECO, Aporte y Ejecutado, sin fila de total ni saldo; props `rows`, `emptyText`, `toolbar?`. **Criterio de terminado**: build verde.
- [X] T018 [US2] `components/Tarea/TareaDetalle/TareaPresupuesto/TareaPresupuesto.tsx`: `SectionBand` con lápiz (siempre con "Sí", permiso y tarea no Cancelada), tarjetas ("Requiere inversión" siempre; con "Sí", aprobado de la tarea, ejecutado y saldo, saldo negativo en rojo), tabla con `toolbar` a la derecha ("Registrar ejecución" con permiso e "Historial de presupuesto"), estado vacío de una línea, `Spinner` y error con "Reintentar". Sin "Agregar CECO". **Spec**: FR-001, FR-014, FR-015, FR-020, FR-023. **Criterio de terminado**: con "No" solo la tarjeta "Requiere inversión"; build verde.
- [X] T019 [US2] `components/Presupuesto/PresupuestoEjecucionPanel/PresupuestoEjecucionPanel.tsx`: solo Monto y Comentario (`required` cuando `superaAprobado`); `assertPermiso((await verificar()).canManagePresupuesto(...))` antes de `registrarEjecucion`. **Spec**: FR-011, FR-012, FR-021. **Criterio de terminado**: build verde.
- [X] T020 [P] [US2] `components/Presupuesto/PresupuestoHistorialPanel/PresupuestoHistorialPanel.tsx`: autor, «registró una ejecución», «· USD monto», comentario y fecha; sin CECO. **Spec**: FR-013, FR-014. **Criterio de terminado**: build verde.
- [X] T021 [US2] `components/Tarea/TareaDetalle/TareaDetalle.tsx`: sección siempre visible, lápiz que abre `TareaFormPanel`, paneles de ejecución e historial, recarga al guardar y `SuccessNotice`; `TareaInfo.tsx` sin "Requiere inversión" duplicado. **Criterio de terminado**: "Requiere inversión" aparece una sola vez; build verde.
- [ ] T022 [US2] Verificar la fase en el sitio de desarrollo: quickstart 17 a 28, 39 y 40. **Criterio de terminado**: escenarios en verde.

## Phase 5: User Story 3 — Presupuesto de la iniciativa y desglose por CECO (P1)

**Independent Test**: quickstart 29 a 33.

- [X] T023 [US3] `IniciativaPresupuesto.tsx`: tarjetas (aprobado = suma del aprobado de cada tarea, ejecutado y saldo en rojo si es negativo) y tabla de tres columnas con `buildDesgloseRows`; vacío sin totales; `SectionBand` `defaultCollapsed`; sin botones de carga. **Spec**: FR-017. **Criterio de terminado**: build verde.
- [X] T024 [US3] `IniciativaDetalle.tsx`: adaptar el hook de la iniciativa. **Criterio de terminado**: funciona en iniciativas de otras VP; build verde.
- [ ] T025 [US3] Verificar la fase: quickstart 29 a 33. **Criterio de terminado**: escenarios en verde.

## Phase 6: User Story 4 — Permisos (P1)

**Independent Test**: quickstart 34 a 37.

- [X] T026 [US4] Revisar que el lápiz y "Registrar ejecución" usen `canManagePresupuesto(...) && canCargarPresupuesto(tarea)`, que el formulario y el panel verifiquen con `verificar()` **antes** de llamar a los servicios, y que `canManagePresupuesto` (nuevo en `Permisos.ts` e `IPermisos`) sea el único cálculo; el formulario queda en solo lectura sin ese permiso y `TareaFormPanel` lo verifica al guardar; `src/core/utils/PermisosPresupuesto.test.ts` con la matriz por rol (Visualizador, Usuario responsable, Usuario Accountable, Usuario sin relación, CargadorObjetivo sin relación y como responsable/Accountable, y Administrador). **Spec**: FR-020 a FR-024. **Criterio de terminado**: tests y build verdes.
- [ ] T027 [US4] Verificar la fase: quickstart 34 a 37 con una persona por rol y un guardado tras cambiarle el rol con el panel abierto. **Criterio de terminado**: ningún guardado sin permiso escribe en las listas.

## Phase 7: Polish & cross-cutting

- [X] T028 Repasar textos (de `loc/`, una línea, sin ayudas, botones con título e ícono), `edit`/`delete` solo donde corresponde, sin `any`, comentarios, hexadecimales ni `useMemo` nuevos, y que `src/core/ui` no cambió. **Criterio de terminado**: sin hallazgos o informados.
- [ ] T029 Escenario 41 del quickstart y comparación con `t_bud`/`i_bud`. **Criterio de terminado**: diferencias anotadas.
- [ ] T030 Revisar el rendimiento (V5): lecturas y escrituras según el plan, sin consultas sin filtro. **Spec**: SC-008. **Criterio de terminado**: documentado.
- [X] T031 Registrar los cambios de `core` en `docs/plantilla-cambios.md` y regenerar `checklists/requirements.md` con el modelo nuevo. **Criterio de terminado**: hecho.
- [X] T032 Cierre: `npm run build` y `npx heft test --clean` verdes; análisis de consistencia; informe de cambios, validación, escenarios no ejecutados y riesgos pendientes.

---

## Dependencies & Execution Order

- **Phase 1** → **Phase 2** (bloquea todo). T005 antes de T006, T008, T011 y T012; T002 a T004 antes de T008; T007 antes de T011; T008 antes de T009 y T012.
- **US1** (T013 a T016): T013 → T014 → T015. **US2** (T017 a T022): T018 depende de T017; T021 de T018, T019 y T020. **US3** (T023 a T025): depende de T017. **US4** (T026 a T027): al final de las P1. **Polish**: al final.

## Implementation Strategy

1. **MVP**: Phase 1 + 2 + US1 + US2.
2. Agregar US3 y cerrar con US4 y Polish.
3. Sin las listas preparadas (P1 a P4), el código compila y los tests pasan, pero las verificaciones contra el sitio de desarrollo no son posibles.
