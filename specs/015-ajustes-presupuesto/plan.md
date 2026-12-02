# Implementation Plan: Ajustes al presupuesto de la tarea

**Branch**: `015-ajustes-presupuesto` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/015-ajustes-presupuesto/spec.md`. Modifica la [012-presupuesto-tarea](../012-presupuesto-tarea/plan.md) (servicio, reglas, formulario, detalle de la tarea, paneles y detalle de la iniciativa). Usa los permisos de la [010-permisos-roles](../010-permisos-roles/plan.md) sin cambiarlos.

## Summary

Cuatro cambios sobre lo implementado en la 012: (1) el "aporte" del CECO se llama **Monto** en lo visible; (2) con aprobado cargado, la **suma de los montos no puede superarlo**; (3) el **monto de un CECO guardado se edita**; (4) cada **ejecución se registra sobre un CECO** y se elimina el reparto proporcional.

Enfoque técnico:

- **Datos**: el historial vuelve a referirse al CECO con una columna de búsqueda a "Presupuesto tarea" (a cargo de la usuaria, P1); `PresupuestoEjecutado` de cada CECO pasa a ser la suma de sus ejecuciones. El aprobado, la lista de CECO y los permisos de lista no cambian.
- **Reglas puras** (`presupuestoReglas.ts`): se **elimina** `repartirEjecutado` (y su división larga); se agrega `ejecutadoPorCeco` y `montosSuperanAprobado`; `calcularPresupuesto` calcula el ejecutado de cada CECO desde las ejecuciones que lo referencian y el de la tarea desde todo el historial (incluidas las que no tienen CECO).
- **Servicio**: `registrarEjecucion` recibe `cecoId`; `crearCecos` y `cargarAprobado` validan el tope; método nuevo `editarMontos`; la sincronización del `PresupuestoEjecutado` guardado pasa a ser la suma por CECO.
- **Pantallas**: ninguna ruta nueva ni componente nuevo. El bloque del formulario hace editable el monto de los guardados; el panel de ejecución suma un `Dropdown` de CECO; la tabla y las secciones solo cambian de rótulo; el historial muestra el CECO.
- **Permisos**: sin cambios. La edición de montos usa `canManagePresupuesto` (decisión del 2026-12-01, FR-011).
- **Fuera de este plan**: lo que lista FR-032 de la spec.

## Technical Context

**Language/Version**: TypeScript `~5.8.0`, target ES5 (sin `BigInt`), con la configuración de `@microsoft/spfx-web-build-rig`.

**Primary Dependencies**: SPFx `1.22.2`, React `17.0.1`, Fluent UI v8, PnPjs `@pnp/sp 4.18.0`, `react-router-dom 6.30.6`. Sin dependencias nuevas.

**Storage**: listas `Tarea` (sin cambios), `Presupuesto tarea` (sin columnas nuevas) e `Historial presupuesto` (**columna de búsqueda nueva al CECO**, a cargo de la usuaria).

**Testing**: `npm run build` (lint + `heft build`) en cada tarea (principio V) y los escenarios de [quickstart.md](./quickstart.md) en el sitio de desarrollo. Sin tests automáticos ni mocks de pantalla, por decisión de la usuaria (H8): no se agregan tests ni configuración de Jest.

**Target Platform**: SharePoint Online, navegador de escritorio.

**Project Type**: webpart SPFx (Heft).

**Performance Goals**: las secciones de presupuesto se muestran en menos de 3 s (RNF-05). Sin lecturas nuevas: las ejecuciones ya se leen por tarea; la columna del CECO viaja en el mismo `select`. Editar montos: 2 lecturas (tarea y CECO) y una escritura por monto cambiado. Registrar ejecución: 3 lecturas, 1 escritura, 1 relectura del historial y hasta N escrituras de `PresupuestoEjecutado` (solo las que difieren).

**Constraints**: `src/core/ui` de solo lectura; sin colores ni tipografías fuera del DS; textos en `loc/`; no se quitan CECO guardados ni se edita su nombre; el aprobado cargado no se modifica; sin crear ni modificar listas, columnas ni permisos; sin rutas nuevas; sin dependencias nuevas. Toda consulta filtra por `Tarea`, columna indexada.

**Scale/Scope**: 0 rutas; 0 componentes nuevos; 1 método nuevo en el servicio; 1 columna nueva en SharePoint (usuaria); 2 reglas de tope y 2 de ejecución nuevas.

## Hallazgos del repo

| # | Hallazgo | Estado | Consecuencia |
|---|---|---|---|
| H1 | `EjecucionPresupuesto` se refiere solo a la tarea (`CAMPO_TAREA`); no hay referencia al CECO. | **Confirmado** (`EjecucionPresupuesto.ts`, `EjecucionPresupuestoDataSource.ts`) | Propiedad `Ceco` y constante `CAMPO_CECO` nuevas; el datasource la pide y la envía (D1). |
| H2 | La 012 dejó escrito que la columna `PresupuestoTarea` de `Historial presupuesto` "deja de usarse"; el pedido dice que el historial "vuelve a referirse al CECO". | **A verificar con la usuaria (P1)** | Se propone reutilizar esa columna con el nombre interno `PresupuestoTarea`; si no existe o tiene otro nombre, se crea o se cambia solo `CAMPO_CECO`. Sin la columna la lectura del historial falla (R4). |
| H3 | `repartirEjecutado` y `mulDiv` solo se usan en `calcularPresupuesto`, `crearCecos` y `sincronizarReparto`. | **Confirmado** (`presupuestoReglas.ts`, `PresupuestoService.ts`) | Se eliminan con el reparto (FR-014); nada más las referencia. |
| H4 | `crearCecos` ya valida filas nuevas contra los guardados, pero nunca compara con el aprobado; `cargarAprobado` tampoco compara con los aportes. | **Confirmado** | Se agregan los dos topes (D2). |
| H5 | En el formulario los CECO guardados son `Field` de solo lectura; `Input type="number"` ya se usa para el aporte de las filas nuevas. | **Confirmado** (`PresupuestoCecosBloque.tsx`) | El monto de los guardados pasa a `Input` editable; el nombre sigue en `Field` (D5). |
| H6 | `Dropdown` del DS (`label`, `options`, `value`, `required`, `errorMessage`, `onChange`) ya se usa en `TareaForm` dentro de un panel. | **Confirmado** (`catalog`, `TareaForm.tsx`) | El selector de CECO del panel de ejecución es un `Dropdown`; no hay elementos sin componente. |
| H7 | El permiso de presupuesto es `canManagePresupuesto` (único cálculo en `Permisos.ts`); el formulario ya lo usa para `editaPresupuesto` y `TareaFormPanel` lo verifica antes de guardar. | **Confirmado** | Basta con incluir la edición de montos en el mismo control (D7). |
| H8 | Los archivos de test de la 012 (T006, T009, T010, T026) no están en el repo: **la usuaria los eliminó a propósito** porque no los quiere dentro del proyecto. `config/` no tiene configuración de Jest. | **Aclarado por la usuaria** | No se agregan tests ni configuración de Jest, ni se intenta restaurar los de la 012. Validación: `npm run build` y el quickstart manual. |
| H9 | Los textos del "aporte" están en `loc/en-us.js` (único idioma) y `mystrings.d.ts`; los identificadores de dominio (`Aporte`, `CAMPO_APORTE`, `AporteObligatorio`) están en entidad, reglas y servicio. | **Confirmado** | Solo cambia lo visible (D6). Los identificadores se conservan (regla de no renombrar sin necesidad funcional). |
| H10 | El prototipo (`docs/Gestion-Objetivos-VP-RRII-prototipo_v5/index.html`) no tiene correspondencia textual con "Historial de presupuesto" ni con un selector de CECO en la ejecución. | **Confirmado** (búsqueda de texto) | El historial con CECO y el selector se resuelven con piezas del DS (A1 y A2). |
| H11 | Datos de la 012 pueden tener una suma de aportes mayor que el aprobado (no se validaba) y ejecuciones sin CECO. | **Confirmado por la spec** | Ver D2 (cuándo se valida) y R2. |

## Constitution Check

| Principio | Estado | Verificación |
|-----------|--------|--------------|
| I. Plataforma | ✅ Cumple | Mismo stack; sin dependencias nuevas. |
| II. La interfaz no se inventa | ✅ Cumple, con aproximaciones | Se mantienen las pantallas de la 012. Sin correspondencia en el prototipo: selector de CECO en la ejecución y CECO en el historial (A1, A2); se resuelven con `Dropdown` y `ActivityItems` ya usados. |
| II. `core/ui` de solo lectura | ✅ Cumple | No se modifica el DS. |
| II. Estructura de pantalla | ✅ Cumple | Se editan los componentes existentes de `Presupuesto/`; no se crean carpetas. |
| II. Textos en español (AR) | ✅ Cumple | Claves en `loc/` (D6). |
| III. Datos desacoplados | ⚠ Desvío aceptado por la usuaria | Sin mocks de los servicios ni tests automáticos, por decisión de la usuaria; se valida con `npm run build` y las pruebas manuales del quickstart. Las pantallas usan solo servicio y hooks. Registrado y aceptado tras `/speckit-analyze` (C1); no se proponen tests. |
| IV. Simplicidad | ✅ Cumple | Se **elimina** código (reparto). Un método nuevo (`editarMontos`) y dos reglas de tope. Ver Complexity Tracking. |
| V. Validación | ✅ Cumple | Cada tarea cierra con `npm run build`. |

## Interfaz y Design System

**Diseño de referencia**: lo implementado en la 012 (`TareaPresupuesto`, `PresupuestoCecosBloque`, `PresupuestoEjecucionPanel`, `PresupuestoHistorialPanel`, `IniciativaPresupuesto`) sobre `docs/Gestion-Objetivos-VP-RRII-prototipo_v5/index.html` (`t_bud`, `i_bud`, `tInv`), según la spec.

**Design System**: `src/core/ui`, según `docs/design-system-catalog.md`.

### Mapeo elemento → componente

| Elemento | Componente | Observaciones |
|---|---|---|
| Columna "Monto" de la tabla (tarea e iniciativa) | `Table` (sin cambios) | Solo cambia el rótulo de la columna 2 (`PresupuestoColumnAmount`). Columnas: CECO, Monto, Ejecutado. |
| Monto de un CECO guardado en el formulario | `Input type="number"` `step=0.01`, `required`, con `errorMessage` | Antes `Field` de solo lectura. El nombre del CECO sigue en `Field`. Sin botón de quitar. Solo lectura (`Field`) si el usuario no tiene `canManagePresupuesto`. |
| Monto de un CECO nuevo | `Input type="number"` | Igual que hoy; rótulo "Monto (USD)". |
| Error del tope | `errorMessage` del `Input` | De una línea. En el monto de las filas nuevas o editadas, o en el aprobado si se está cargando (D2). |
| Selector de CECO en "Registrar ejecución" | `Dropdown` `required`, con `errorMessage` | Opciones = CECO de la tarea (clave = Id de la fila). Primer campo del panel, sobre Monto y Comentario. Sin valor inicial. |
| CECO en el historial | `ActivityItems` (sin cambios) | El CECO va en `subject`: "· USD 1.000,00 · CECO 4100123"; sin CECO, solo "· USD 1.000,00" (A2). |
| Botón "Registrar ejecución" | `Button` (sin cambios) | Se oculta si la tarea no tiene CECO (FR-013); la tabla ya muestra «Esta tarea no tiene CECO cargados.». |

### Elementos sin componente en el Design System

Ninguno. **Íconos**: sin íconos nuevos.

### Aproximaciones

| # | Elemento | Aproximación |
|---|---|---|
| A1 | Selector de CECO de la ejecución | El prototipo no lo tiene (H10): `Dropdown`, como los demás campos de elección del formulario. |
| A2 | CECO en el historial | El prototipo no lo tiene (H10): se agrega al `subject` de `ActivityItems`, sin tocar el componente. |

## Decisiones

**D1. Datos (FR-026, FR-027, H1, H2).**

- **Ejecución** (`EjecucionPresupuesto`): suma `Ceco?: ILookupValue` mapeada con la constante `CAMPO_CECO = 'PresupuestoTarea'` (búsqueda a "Presupuesto tarea", un valor, **no obligatoria**: las ejecuciones de la 012 quedan vacías). `mapItem` la lee con `toLookupValue` (ausente = sin CECO); `toListItem` envía `PresupuestoTareaId` solo si hay CECO, para no pisar nada en una edición. `Tarea` sigue siendo obligatoria.
- **Datasource del historial**: el `select` suma `PresupuestoTarea/Id` y `PresupuestoTarea/Title` y el `expand` la columna. Las lecturas siguen filtrando por `Tarea`.
- **CECO de la tarea** (`PresupuestoTarea`): sin columnas nuevas. `PresupuestoEjecutado` pasa a significar la suma de las ejecuciones del CECO; `Aporte` (columna `PresupuestoAprobado` de esa lista, `CAMPO_APORTE`) es el Monto editable. `Saldo` sigue sin usarse.
- **Cálculo**: la pantalla calcula siempre desde el historial (como en la 012): ejecutado de un CECO = suma de las ejecuciones con `Ceco.Id` igual a su `Id`; ejecutado de la tarea = suma de **todo** el historial, con o sin CECO; saldo = aprobado − ejecutado (D1 de la 012). `PresupuestoEjecutado` guardado es un dato derivado que mantiene el servicio (D4).

**D2. Tope sobre los montos (FR-002 a FR-005, H4, H11).**

- Regla pura `montosSuperanAprobado(aprobado: number | undefined, montos: number[]): boolean`, en centavos: `false` si no hay aprobado; `true` si la suma supera el aprobado. Igual no supera.
- **Reglas nuevas**: `MontosSuperanAprobado` (tope al agregar o editar montos) y `AprobadoMenorQueMontos` (tope al cargar el aprobado).
- **Servicio**:
  - `crearCecos` valida, con el aprobado y los montos guardados releídos, la suma de guardados + nuevos; error en `campos.tope`.
  - `editarMontos` valida la suma de los guardados con los montos editados aplicados; error en `campos.tope` y en la fila editada.
  - `cargarAprobado` valida que el aprobado no sea menor que la suma de los montos guardados; error en `campos.aprobado = AprobadoMenorQueMontos`. El no-op de repetir el mismo valor (reintento) no cambia.
- **Cuándo se valida** (A1, aprobado): solo al agregar un CECO, editar un monto o cargar el aprobado. Un guardado que no cambia ningún monto ni carga el aprobado **no** valida el tope.
- **Excepción**: si la suma de los montos **guardados** ya supera el aprobado (datos de la 012, H11), se permite guardar una edición de montos cuya suma final **baje o mantenga** la suma guardada, aunque siga por encima del aprobado. Una edición que la suba (por ejemplo, un CECO nuevo o un monto mayor) se rechaza con el error del tope. Se aplica igual en el servicio (`editarMontos`, `crearCecos`) y en el formulario (en vivo). La comparación es en centavos.
- **Formulario**: valida en vivo, sobre el estado final (guardados con sus ediciones + filas nuevas): con aprobado guardado, si la suma lo supera y hay montos cambiados, el error de una línea aparece en cada monto nuevo o editado; con el aprobado todavía vacío y uno escrito en el formulario, si la suma lo supera, el error aparece en el campo del aprobado. Con el aprobado vacío y sin escribir, no se valida.
- **Orden de escritura en la edición** (para que el tope sea correcto en un mismo guardado): editar la tarea → `editarMontos` → `crearCecos` → `cargarAprobado` **al final**. Así el aprobado, que es irreversible, solo se escribe si ya cubre la suma final de los montos guardados. En el alta el aprobado viaja con la tarea y `crearCecos` lo valida; si falla, se deshace como hoy (D6 de la 012).

**D3. Edición del monto (FR-007 a FR-010, FR-011).**

- `editarMontos(tareaId, ediciones: IMontoEdicion[])` con `IMontoEdicion = { cecoId: number; aporte: number }`: lee la tarea y los CECO; valida habilitación (Sí y no Cancelada), que cada `cecoId` pertenezca a la tarea y el monto (`getAporteIssue`: obligatorio, > 0, 2 decimales) y el tope (D2); escribe con `edit` **solo `Aporte`** de las filas cuyo monto cambió (los iguales no se tocan, FR-010). Devuelve el presupuesto recalculado.
- Se permite bajar un monto por debajo de lo ejecutado en ese CECO (FR-008): no hay regla contra el ejecutado.
- El nombre del CECO no se edita ni se envía; los CECO guardados no se quitan (el `delete` sigue siendo solo para deshacer un alta).
- Un fallo ambiguo del `edit` no necesita conciliación: repetir la edición con el mismo valor es idempotente.

**D4. Ejecución sobre un CECO (FR-012 a FR-019, FR-026, FR-027).**

- `IEjecucionInput` suma `cecoId: number`. `registrarEjecucion` valida: habilitación; **que la tarea tenga CECO** (`TareaSinCecos`, FR-013); que `cecoId` sea de la tarea (`CecoNoElegido`); monto (`getMontoIssue`); comentario (`superaAprobado` a nivel tarea, sin cambios). No hay tope por CECO (FR-015).
- Escribe la ejecución con `Ceco: { Id: cecoId }` (y `Tarea`). La conciliación de un `add` ambiguo suma `Ceco.Id` a los criterios (Id mayor, mismo monto, comentario y CECO).
- **Sincronización del guardado**: tras escribir, relee el historial y, para cada CECO de la tarea, calcula la suma de sus ejecuciones (`ejecutadoPorCeco`) y escribe `PresupuestoEjecutado` solo donde difiere (recálculo, no incremento). Si falla una escritura, la ejecución queda registrada y devuelve `repartoGuardado: false`; el valor se corrige en la próxima ejecución. (La bandera conserva su nombre: la interfaz ya la usa; ver R5.)
- `crearCecos` ya no relee ejecuciones ni recalcula el guardado de los existentes: un CECO nuevo nace con `PresupuestoEjecutado = 0`.
- Se **eliminan** `repartirEjecutado`, `mulDiv` y la rama de reparto de `crearCecos` (FR-014).

**D5. Formulario (FR-007, FR-022).**

- `TareaFormBody` guarda las ediciones como `Record<number, string>` (clave = Id del CECO guardado, valor = texto del monto editado; ausente = sin cambio). `PresupuestoCecosBloque` recibe `guardados`, `montosEditados` y `onMontoChange`; muestra el nombre en `Field` y el monto en `Input` editable; `soloLectura` los deja como `Field`.
- Validación del monto editado con `getAporteIssue` (mensajes de "Monto"). `buildMontos(): IMontoEdicion[]` devuelve solo los montos que difieren del guardado, ya como número.
- `onSave(tarea, cecosNuevos, montosEditados)`. `TareaFormPanel.saveEdicion` llama a `editarMontos` si hay ediciones y exige `canManagePresupuesto` también en ese caso (D7); el alta pasa `[]` en ediciones.
- Cambios sin guardar de una fila editada se descartan al cerrar el panel, como las filas nuevas.

**D6. Textos (FR-001, FR-030).**

- Solo cambia lo visible; los identificadores de dominio (`Aporte`, `CAMPO_APORTE`, `AporteObligatorio`, `AporteInvalido`) se conservan. Glosario: en el código, `Aporte` = "Monto" del CECO en pantalla.
- Se eliminan `PresupuestoColumnContribution`, `PresupuestoFieldContribution`, `PresupuestoRuleContributionRequired` y `PresupuestoRuleContributionInvalid`. La columna usa `PresupuestoColumnAmount` ("Monto", nueva); el campo de las filas reutiliza `PresupuestoFieldAmount` ("Monto (USD)") y las reglas `AporteObligatorio` y `AporteInvalido` se muestran con `PresupuestoRuleAmountRequired` y `PresupuestoRuleAmountInvalid`. El selector de CECO reutiliza `PresupuestoColumnCeco`; `TareaSinCecos` reutiliza `PresupuestoSectionEmpty`.
- Claves nuevas: `PresupuestoRuleMontosExceedApproved` («La suma de los montos no puede superar el presupuesto aprobado.»), `PresupuestoRuleApprovedBelowMontos` («El presupuesto aprobado no puede ser menor que la suma de los montos.»), `PresupuestoRuleCecoNotChosen` («Elegí el CECO.») y `PresupuestoHistorySubjectCeco` («· {0} · CECO {1}»). Un solo archivo de idioma (`en-us.js`); se actualiza junto con `mystrings.d.ts`. Detalle en [contracts/ui-contracts.md](./contracts/ui-contracts.md).

**D7. Permisos (FR-011).** Decisión de la usuaria (convergencia): la verificación de permisos queda solo en los paneles (`TareaFormPanel` y `PresupuestoEjecucionPanel`), antes de llamar al servicio. Los servicios no cambian de firma ni verifican permisos (no conocen al usuario); `editarMontos`, como los demás métodos, valida solo la habilitación de la tarea. Sin cambios en `Permisos.ts`. El formulario ya deja el bloque en solo lectura sin `canManagePresupuesto` (los montos incluidos) y `TareaFormPanel.saveEdicion` verifica el permiso antes de escribir: la condición actual (`RequiereInversion`, aprobado o CECO nuevos) suma "hay montos editados". El panel de ejecución ya verifica con `verificar()`.

**D8. Importes (FR-020, FR-030).** `formatMonto`, los centavos enteros y `toCentavos` no cambian. La suma contra el tope se hace en centavos (por ejemplo, 33,33 + 33,33 + 33,34 contra 100,00 es igual y se acepta).

**D9. Pruebas (H8).** Sin tests automáticos ni mocks de pantalla, por decisión de la usuaria; se valida con `npm run build` y las pruebas manuales del [quickstart](./quickstart.md), que cubre las reglas límite como casos manuales. No se agregan archivos de test ni configuración de Jest.

**D10. Documentos.** `docs/plantilla-cambios.md` registra cada cambio de `src/core`. La actualización de `docs/especificacion-funcional.md` (RF-15 y C-06, v1.13) se propone en `specs/015-ajustes-presupuesto/cambios-especificacion-funcional.md` (como la 013) y se aplica a `docs/` solo con aprobación de la usuaria.

## Estructura de carpetas

```text
src/core/
├── api/
│   ├── EjecucionPresupuesto/EjecucionPresupuestoDataSource.ts        (modifica: select y expand de la columna del CECO)
│   └── PresupuestoTarea/
│       ├── IPresupuestoService.ts                                    (modifica: cecoId, editarMontos, campos tope y ceco)
│       ├── PresupuestoService.ts                                     (modifica: topes, editarMontos, ejecución por CECO, sin reparto)
│       └── presupuestoReglas.ts                                      (modifica: reglas nuevas, ejecutadoPorCeco, sin reparto)
├── entities/EjecucionPresupuesto.ts                                  (modifica: Ceco, CAMPO_CECO)
└── utils/Constants.ts                                                (sin cambios)

src/webparts/objetivosVp/
├── loc/en-us.js, loc/mystrings.d.ts                                  (modifican: textos de "Monto", reglas nuevas)
└── components/
    ├── Presupuesto/
    │   ├── presupuestoUtils.ts                                       (modifica: mensajes de reglas nuevas, columna Monto)
    │   ├── PresupuestoTable/PresupuestoTable.tsx                     (modifica: rótulo de la columna)
    │   ├── PresupuestoCecosBloque/PresupuestoCecosBloque.tsx         (modifica: monto editable de los guardados)
    │   ├── PresupuestoEjecucionPanel/PresupuestoEjecucionPanel.tsx   (modifica: selector de CECO)
    │   └── PresupuestoHistorialPanel/PresupuestoHistorialPanel.tsx   (modifica: CECO de cada ejecución)
    ├── Tarea/TareaDetalle/TareaPresupuesto/TareaPresupuesto.tsx      (modifica: oculta "Registrar ejecución" sin CECO)
    ├── Tarea/TareaDetalle/TareaDetalle.tsx                           (modifica: pasa los CECO al historial)
    └── Tarea/TareaForm/TareaForm.tsx, TareaFormPanel.tsx             (modifican: montos editables, tope, orden de guardado)
```

`IniciativaPresupuesto.tsx` no cambia: su tabla usa `PresupuestoTable`. Sin rutas nuevas.

## Orden de implementación

Ver `tasks.md` (se genera con `/speckit-tasks`). Cada paso cierra con `npm run build` (principio V). Orden propuesto: columna del CECO en la entidad y el datasource → reglas puras → servicio → textos → pantallas (formulario, panel, detalle, historial, tabla) → documentos.

## Riesgos

| # | Riesgo | Mitigación |
|---|---|---|
| R1 | Dos personas editan montos o cargan CECO a la vez y superan el aprobado entre las dos. | El servicio relee antes de escribir (D2); no es atómico y se acepta ("el último guardado gana", como R1 de la 012). |
| R2 | Una tarea de la 012 ya supera el aprobado (sin validación previa) y el usuario edita montos. | Solo se valida al agregar o editar un monto o cargar el aprobado. Se permite guardar una edición que baje o mantenga la suma aunque siga por encima del tope; una que la suba se rechaza (A1). Los guardados que no tocan montos no se bloquean. |
| R3 | `PresupuestoEjecutado` guardado quedó con el reparto de la 012 y no coincide con la suma real por CECO (las ejecuciones de prueba no tienen CECO). | La pantalla calcula desde el historial; el valor guardado se corrige en la próxima ejecución de la tarea (D4). Nadie más lo lee. |
| R4 | La columna del CECO no existe en `Historial presupuesto` o tiene otro nombre: la lectura del historial falla. | P1 y V1 antes de la primera prueba; constante `CAMPO_CECO` única. |
| R5 | `repartoGuardado` mantiene un nombre de la 012. | Se conserva por compatibilidad con la interfaz y los llamadores; renombrarlo no tiene necesidad funcional. |
| R6 | Imprecisión de punto flotante en el tope. | Centavos enteros (D8). |
| R7 | Editar monto de un CECO con ejecuciones y bajarlo por debajo de lo ejecutado deja un "monto menor que el ejecutado" visible. | Es lo pedido (FR-008); no hay saldo por CECO. |
| R8 | Se pide una ejecución sobre un CECO que otra persona acaba de dejar sin permisos o de borrar por deshacer un alta. | El servicio valida que el CECO exista en la tarea al guardar (D4). |

## Decisiones confirmadas por la usuaria

| # | Punto | Decisión |
|---|---|---|
| A1 | Tope con datos de la 012 cuya suma ya supera el aprobado. | **Aprobado**: se valida solo al cambiar un monto o cargar el aprobado. Excepción: si la suma ya supera el aprobado, se permite guardar una edición que baje o mantenga la suma, aunque siga por encima del tope (D2, R2). |
| A2 | Formato del CECO en el historial. | **Aprobado**: "· USD 30,00 · CECO 4100123". Las ejecuciones sin CECO no muestran esa parte (D6). |
| A3 | Columna del CECO en `Historial presupuesto`. | **Aprobado**: `PresupuestoTarea`, búsqueda a "Presupuesto tarea", no obligatoria. **La crea la usuaria; antes de usarla en una prueba o en un sitio, el plan y la implementación deben avisarle** (P1). |
| A4 | Tarea sin CECO. | **Aprobado**: el botón "Registrar ejecución" se oculta; la tabla indica «Esta tarea no tiene CECO cargados.» (FR-013). |
| A5 | Título visible de la columna del aporte en SharePoint. | Pasa a **"Monto"** (lo cambia la usuaria). El nombre interno y el código no cambian (`CAMPO_APORTE`). |

## Verificaciones y preparación a cargo de la usuaria

El código no crea ni modifica listas, columnas ni permisos (FR-028). Antes de la primera prueba en el sitio de desarrollo, y en cada sitio antes de desplegar (detalle en [data-model.md](./data-model.md)):

| # | Qué |
|---|---|
| P1 | **Columna de búsqueda en `Historial presupuesto`** al CECO: nombre interno `PresupuestoTarea`, búsqueda a la lista **Presupuesto tarea** (columna `Title`), un valor, **no obligatoria**. Si ya existe con ese nombre, verificar que apunte a "Presupuesto tarea" (A3). |
| P1b | **Título visible de la columna del aporte** en `Presupuesto tarea`: cambiarlo a **"Monto"**. El nombre interno no cambia (A5). |
| P2 | **Permisos**: sin cambios. `Presupuesto tarea` ya permite editar (Colaborar) para Usuario, CargadorObjetivo y Administrador: alcanza para editar `Aporte` y `PresupuestoEjecutado`. `Historial presupuesto` solo recibe altas. |
| P3 | **Índices**: sin cambios (`Historial presupuesto.Tarea`, `Presupuesto tarea.Tarea`). La columna del CECO no se usa como filtro. |
| V1 | Nombres internos: `Historial presupuesto`: `Tarea`, `Monto`, `Comentario`, **`PresupuestoTarea`**; `Presupuesto tarea`: `Tarea`, `CECO`, `PresupuestoAprobado` (aporte, o `Aporte`) y `PresupuestoEjecutado`. |
| V2 | Las ejecuciones de la 012 se dejan como están, **sin** completar el CECO (FR-026). |

## Complexity Tracking

| Violación | Por qué es necesaria | Alternativa más simple descartada porque |
|-----------|----------------------|-------------------------------------------|
| Método nuevo `editarMontos` en el servicio (principio IV) | FR-007 a FR-010: validar el tope sobre datos releídos y escribir solo los montos que cambiaron. | Validar y escribir desde la pantalla: las reglas dependerían de ella (como se descartó en la 012). |
| `EjecucionPresupuesto.ts` y su datasource modificados | FR-026: la ejecución se refiere al CECO. | Dejar la entidad: no hay forma de saber a qué CECO pertenece una ejecución. |
| El servicio escribe `Aporte` con `edit` (antes solo `PresupuestoEjecutado` y el aprobado de la tarea) | FR-007: el monto es editable. | Sin esa escritura no se cumple la spec. |
| Conservar identificadores `Aporte` con la UI en "Monto" | Regla de no renombrar sin necesidad funcional; FR-001 se refiere a lo visible. | Renombrar en el código: toca entidad, reglas, servicio y pantallas sin beneficio funcional. |

## Registro en `docs/plantilla-cambios.md`

Cada cambio de `src/core` (fuera de `src/core/ui`) se registra con fecha, archivo, cambio, motivo y feature `015-ajustes-presupuesto`.
