# Implementation Plan: Presupuesto de la tarea por CECO

**Branch**: `012-presupuesto-tarea` | **Date**: 2026-11-26 (corregido el 2026-11-27) | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/012-presupuesto-tarea/spec.md`. Continúa la [007-tareas](../007-tareas/plan.md) (formulario y detalle de la tarea), la [006-resultados-clave](../006-resultados-clave/spec.md) (detalle de la iniciativa y el patrón de filas "Resultados clave" con alta atómica) y la [011-riesgos-decisiones](../011-riesgos-decisiones/plan.md) (capa de servicio con reglas puras y hooks). Usa los permisos de la [010-permisos-roles](../010-permisos-roles/plan.md) sin cambiarlos.

## Summary

Un presupuesto aprobado, uno ejecutado y un saldo por tarea. El **aprobado es un dato propio de la tarea** (campo manual, opcional, fijo una vez cargado); los **CECO** son filas independientes con su aporte que reparten el ejecutado. Se suma al formulario de la tarea el bloque Presupuesto (aprobado y filas de CECO); al detalle de la tarea, la sección Presupuesto (tarjetas y tabla de tres columnas, con "Registrar ejecución" e "Historial de presupuesto"); y al detalle de la iniciativa, el total (suma del aprobado de cada tarea) y el desglose por CECO.

Enfoque técnico:

- **Datos**: columna nueva `PresupuestoAprobado` en `Tarea` (a cargo de la usuaria; constante `CAMPO_APROBADO_TAREA`); "Presupuesto tarea" guarda una fila por tarea y CECO con el **aporte** (`CAMPO_APORTE`) y el **ejecutado repartido**; "Historial presupuesto" (nueva) guarda las ejecuciones referidas a la **tarea** (`CAMPO_TAREA`). El ejecutado y el saldo se calculan siempre desde el historial (D1).
- **Reparto del ejecutado**: una sola función aislada, `repartirEjecutado`, en centavos, proporcional al aporte (D5).
- **Capa de servicio** (`PresupuestoService`): valida antes de escribir; `cargarAprobado` (una vez), `crearCecos` (solo nuevos, en cualquier momento), `registrarEjecucion` (con recálculo del reparto guardado) y `tienePresupuesto` (D2 a D4).
- **Alta de la tarea con presupuesto**: guardado conjunto con el criterio de la 006: referencias de lo creado, deshacer en orden inverso e informar si no se puede, reintento sin duplicar (D6).
- **Pantallas**: ninguna ruta nueva; todo con piezas del Design System, sin tocar `src/core/ui`.
- **Permisos**: `canManagePresupuesto` nuevo en `Permisos.ts` (Administrador, o responsable/Accountable con rol de escritura) y verificación antes de guardar (D8).
- **Fuera de este plan**: vista por CECO, presupuesto de objetivo, ampliaciones, SAP, tablero, cumplimiento homologado.

## Technical Context

**Language/Version**: TypeScript `~5.8.0`, target ES5 (sin `BigInt`), con la configuración de `@microsoft/spfx-web-build-rig`.

**Primary Dependencies**: SPFx `1.22.2`, React `17.0.1`, Fluent UI v8, PnPjs `@pnp/sp 4.18.0`, `react-router-dom 6.30.6`. Sin dependencias nuevas.

**Storage**: listas `Tarea` (columna nueva `PresupuestoAprobado`, a cargo de la usuaria), `Presupuesto tarea` (existe) e `Historial presupuesto` (`Lista.HistorialPresupuesto`, nueva, a cargo de la usuaria).

**Testing**: tests unitarios del reparto, las reglas, el servicio, las entidades y los permisos con datasources falsos inyectados (`npx heft test --clean`; sin dependencias nuevas). Validación: `npm run build` (principio V), escenarios de [quickstart.md](./quickstart.md) en el sitio de desarrollo y comparación con el prototipo. Se escribe solo en las listas de desarrollo y con autorización.

**Target Platform**: SharePoint Online, navegador de escritorio.

**Project Type**: webpart SPFx (Heft).

**Performance Goals**: sección de presupuesto en menos de 3 s (RNF-04, RNF-05, SC-008). Tarea: 3 lecturas en paralelo (tarea, CECO y ejecuciones). Iniciativa: 1 lectura de CECO de hasta 10 tareas y ejecuciones en tandas de 40 (el aprobado ya viene con las tareas). Cálculos en memoria. Guardar CECO: 3 lecturas y 1 escritura por CECO nuevo (más las de reparto de los existentes si hay ejecuciones). Cargar aprobado: 1 lectura y 1 escritura. Registrar ejecución: 3 lecturas, 1 escritura, 1 relectura del historial y hasta N escrituras de reparto.

**Constraints**: `src/core/ui` de solo lectura; sin colores ni tipografías fuera del DS; textos en `loc/`; sin editar ni borrar CECO, aprobado cargado ni ejecuciones desde la app (salvo el deshacer del alta, D3); sin crear ni modificar listas ni columnas; sin rutas nuevas; sin dependencias nuevas. Toda consulta filtra por una columna indexada.

**Scale/Scope**: 0 rutas; 2 paneles laterales (ejecución e historial); 1 bloque nuevo en el formulario; 1 sección en cada detalle; 1 lista nueva y 1 columna nueva (usuaria).

## Hallazgos del repo

| # | Hallazgo | Estado | Consecuencia |
|---|---|---|---|
| H1 | Entidad y datasource de `PresupuestoTarea` existen con `CECO`, `PresupuestoAprobado`, `PresupuestoEjecutado` y `Saldo`. | **Confirmado** | La fila es "CECO de la tarea": aporte y ejecutado repartido; `Saldo` no se usa (D1). |
| H2 | No existía el historial. | **Confirmado** | Entidad y datasource nuevos; lista a cargo de la usuaria. |
| H3 | `Tarea.RequiereInversion` se lee y se envía; el formulario ya tiene el desplegable. **La lista Tarea no tiene columna de presupuesto aprobado.** | **Confirmado** (`Tarea.ts`, `TareaDataSource.ts`) | Columna nueva `PresupuestoAprobado` en Tarea (P1); se avisa antes de usarla (D1). |
| H4 | Permisos: `canUpdateTarea` cubría a CargadorObjetivo; la usuaria pidió solo responsable, Accountable y Administrador. | **Cambiado (2026-11-30)** | Se agrega `canManagePresupuesto` (D8); `canUpdateTarea` no cambia. |
| H5 | El detalle de la tarea ya trae el estado, y la iniciativa trae el Accountable y las tareas con todas sus columnas. | **Confirmado** | El aprobado de cada tarea llega sin lecturas extra a la iniciativa. |
| H6 | `toLocaleString('es-AR')` no agrupa miles de 4 dígitos en varios navegadores. | **Confirmado** | `formatMonto` manual (D7). |
| H7 | `Table` del DS: `columns`, `rows`, `emptyText`, `toolbar`; sin pie. | **Confirmado** | Tabla de tres columnas sin fila de total. |
| H8 | El bloque "Resultados clave" (006) resuelve filas con quitar y agregar, y el guardado conjunto con deshacer (`IniciativaFormPanel`). | **Confirmado** | Patrón del bloque y del alta (D6). |
| H9 | El prototipo muestra en la tarea tarjetas (incluida "CECO" de un solo valor) y, en el formulario, un solo CECO. | **Confirmado** (`t_bud`, `tInv`) | Se toma estilo y ubicación; la tarjeta CECO se quita y el formulario carga varias filas (spec). |
| H10 | Las tareas no canceladas de una iniciativa son como máximo 10. | **Confirmado** | La consulta de CECO de la iniciativa usa hasta 10 condiciones. |

## Constitution Check

| Principio | Estado | Verificación |
|-----------|--------|--------------|
| I. Plataforma | ✅ Cumple | Mismo stack; sin dependencias nuevas. |
| II. La interfaz no se inventa | ✅ Cumple, con los desvíos que define la spec | Secciones `t_bud` e `i_bud`, bloque del formulario según `tInv` y patrón de filas de la 006. Desvíos: aprobado manual propio de la tarea, varias filas de CECO, tabla de tres columnas, sin tarjeta CECO. |
| II. `core/ui` de solo lectura | ✅ Cumple | No se modifica el DS. |
| II. Estructura de pantalla | ✅ Cumple | Carpeta `Presupuesto/` con subcarpetas por pieza. |
| II. Textos en español (AR) | ✅ Cumple | Claves `Presupuesto*` en `loc/`. |
| III. Datos desacoplados | ⚠ Desvío justificado y aceptado | Pantallas solo con servicio y hooks. Sin mocks; el servicio se prueba con datasources falsos inyectados (D9). |
| IV. Simplicidad | ✅ Cumple, con cambios justificados | Ver Complexity Tracking. |
| V. Validación | ✅ Cumple | Cada tarea cierra con `npm run build`. |

## Interfaz y Design System

**Diseño de referencia**: `docs/Gestion-Objetivos-VP-RRII-prototipo_v5/index.html`: `t_bud`, `i_bud`, `tInv` y el bloque "Resultados clave" del formulario de iniciativa.

**Design System**: `src/core/ui`, según `docs/design-system-catalog.md`.

### Mapeo elemento → componente

**Sección de la tarea (`TareaPresupuesto`)** — siempre visible; el contenido completo solo con `RequiereInversion = true`

| Elemento | Componente | Observaciones |
|---|---|---|
| Sección "Presupuesto" | `SectionBand` `collapsible` | Entre "Comentario ejecutivo" y "Riesgos" (`t_bud`). Lápiz (`action`, ícono `editPrimary`, `Tooltip` "Editar") siempre que "Requiere inversión" sea "Sí", la tarea no esté Cancelada y el usuario pueda editarla; abre el panel de edición de la tarea. |
| Tarjetas | `Field` en grilla | "Requiere inversión" (Sí/No) siempre; con "Sí", "Presupuesto aprobado" (el de la tarea), "Presupuesto ejecutado" y "Saldo" (`formatMonto`), saldo negativo con `valueColor` rojo. Sin aprobado ni CECO: USD 0,00. A1. |
| Tabla | `Table` | Columnas CECO, Aporte y Ejecutado (reparto). Una fila por CECO; sin fila de total ni saldo. `emptyText` «Esta tarea no tiene CECO cargados.». |
| Acciones | `Button` `secondary` con `iconLeft` en `Table.toolbar`, a la derecha | "Registrar ejecución" (`addPrimary`; solo con permiso, "Sí" y no Cancelada) e "Historial de presupuesto" (`history`; todos). |
| Carga y error | `Spinner` y `MessageBar` con "Reintentar" | La sección falla sola. |

**Formulario de la tarea (`TareaFormBody`)**: después de las fechas (inicio y compromiso), el bloque `PresupuestoCecosBloque`, siempre visible: encabezado "Presupuesto" (con "Agregar CECO" a la derecha solo con "Sí"), el campo "Requiere inversión" (`Dropdown`) debajo y, con "Sí", aprobado y filas de CECO. Los campos anteriores a las fechas no cambian de posición; con "No" quedan solo el encabezado y el campo. Rige también para la edición.

| Elemento | Componente | Observaciones |
|---|---|---|
| Bloque | `SectionBand` "Presupuesto" con `action` "Agregar CECO" | Patrón de `ResultadosClaveBloque`. |
| Presupuesto aprobado | `Input type="number"` (editable mientras esté vacío) o `Input` `disabled` con el valor cargado | Primer campo del bloque. Opcional; > 0; error de una línea. No es una suma de aportes. |
| Fila de CECO | `Input` CECO y `Input type="number"` Aporte (USD) en grilla de dos columnas | Botón de quitar (`deletePrimary`, `Tooltip`) en cada fila nueva. Errores de una línea. Los CECO guardados se muestran antes, en solo lectura (`Field`), sin botón de quitar; "Agregar CECO" siempre disponible. |

**Panel "Registrar ejecución"**: `Panel` 480 px con subtítulo "TAR-nn · nombre"; `Input type="number"` Monto (USD) y `Multiline` Comentario (`required` cuando el monto hace superar el aprobado); Cancelar · Guardar; errores de una línea; `MessageBar` para error de guardado o de permiso.

**Panel "Historial de presupuesto"**: como `TareaHistorialPanel`: `ActivityItems`, autor, «registró una ejecución», «· USD monto», comentario y fecha. Sin CECO. Vacío de una línea.

**Sección de la iniciativa (`IniciativaPresupuesto`)**: `SectionBand` `defaultCollapsed`; tarjetas `Field` (aprobado, ejecutado, saldo en rojo si es negativo); `Table` de tres columnas CECO, Aporte, Ejecutado; vacío «Las tareas de esta iniciativa no tienen presupuesto cargado.»; error con "Reintentar". Entre los indicadores y las tareas.

### Elementos sin componente en el Design System

Ninguno. **Íconos**: `addPrimary`, `deletePrimary`, `editPrimary`, `history`.

### Aproximaciones

| # | Elemento | Aproximación |
|---|---|---|
| A1 | Tarjetas | El prototipo usa `stats`; el DS no tiene tarjeta de indicador: `Field` en grilla (A2 de 007 y 011). |
| A2 | "Requiere inversión" Sí/No | `Dropdown` (el prototipo usa `select`). |
| A3 | Botón "Agregar CECO" del bloque | `Button` secundario con ícono en el `action` de `SectionBand`. |

## Decisiones

**D1. Qué se guarda y qué se calcula (FR-005, FR-015, FR-018, FR-025, H1, H3).**

- **Aprobado de la tarea**: columna **`PresupuestoAprobado` en la lista `Tarea`** (Número, 2 decimales, no obligatoria), **a cargo de la usuaria: se avisa antes de usarla (P1)**. Entidad `Tarea.PresupuestoAprobado` mapeada con la constante `CAMPO_APROBADO_TAREA`; el `select` de `TareaDataSource` la pide; `toListItem` la envía solo si está definida. La lista Tarea no tenía una columna equivalente (H3); si existiera, se reutiliza cambiando la constante.
- **CECO** (`PresupuestoTarea`): `Titulo` (= CECO recortado), `Tarea`, `CECO`, `Aporte` (columna `PresupuestoAprobado` **de Presupuesto tarea**, constante `CAMPO_APORTE`) y `PresupuestoEjecutado` (reparto guardado). `Saldo` no se usa.
- **Sin ambigüedad de nombres**: `PresupuestoAprobado` en Tarea (`CAMPO_APROBADO_TAREA`) y `PresupuestoAprobado` en Presupuesto tarea (`CAMPO_APORTE`) son columnas distintas de listas distintas. La usuaria puede renombrar la segunda a `Aporte`: se cambia solo `CAMPO_APORTE`.
- **Ejecución** (`EjecucionPresupuesto`): `Titulo` (nombre de la tarea recortado), `Tarea` (columna `Tarea`, `CAMPO_TAREA`, `TareaId` al escribir), `Monto` y `Comentario`; fecha y autor de `Created` y `Author`.
- **Cálculo**: aprobado = el de la tarea (vacío = 0; **no** la suma de aportes); ejecutado = suma del historial; saldo = aprobado − ejecutado. La pantalla calcula siempre así, también el reparto (`repartirEjecutado` en memoria). `PresupuestoEjecutado` guardado es un dato derivado que mantiene el servicio (D4).

**D2. Capa de servicio (`core/api/PresupuestoTarea`) y reglas.**

- `PresupuestoService` recibe `IPresupuestoTareaDataSource`, `IEjecucionPresupuestoDataSource` e `ITareaDataSource` por constructor; `getPresupuestoService()` (archivo aparte, para que los tests no carguen PnPjs) arma los reales.
- Valida antes de escribir y relee lo que necesita; lanza `PresupuestoValidationError` (campos, filas, reglas) sin escribir, o `PresupuestoGuardadoError` (causa, `revertido`).
- `cargarAprobado(tareaId, aprobado)`: lee la tarea; valida habilitación y aprobado > 0 (2 decimales); si ya hay aprobado: igual = no-op (reintento), distinto = `AprobadoYaCargado`; escribe solo `PresupuestoAprobado` de la tarea.
- `crearCecos(tareaId, nuevos)`: lee tarea, CECO guardados y ejecuciones; valida habilitación y los **nuevos** (CECO obligatorio, hasta 100 caracteres, no repetido entre ellos ni con uno guardado, sin distinguir mayúsculas ni espacios; aporte obligatorio, > 0, 2 decimales); escribe **solo los nuevos** con `PresupuestoEjecutado` repartido desde el historial entre todos; si ya había CECO guardados, recalcula y guarda el reparto de los existentes (D4). No valida la suma de aportes contra el aprobado.
- `registrarEjecucion`: lee tarea, CECO y ejecuciones; valida habilitación, monto y comentario (obligatorio si `superaAprobado` contra el aprobado de la tarea, siempre con el aprobado vacío); escribe la ejecución y sincroniza el reparto (D4).
- `tienePresupuesto(tareaId)`: aprobado cargado, CECO o ejecuciones (bloquea el cambio a "No").
- `getByTarea` y `getByTareas`: calculan con `calcularPresupuesto(tareaId, aprobadoTarea, cecos, ejecuciones)`; `getByTareas` descarta las Canceladas y usa el aprobado que ya traen las tareas.
- Reglas puras en `presupuestoReglas.ts`; el servicio no depende de `webparts`.

**D3. Escrituras permitidas.** El servicio usa `add` del historial; de "Presupuesto tarea", `add` (CECO), `edit` (solo `PresupuestoEjecutado`, D4) y `delete` únicamente para deshacer los CECO creados en un alta fallida; de `Tarea`, `edit` parcial solo de `PresupuestoAprobado`. Ninguna pantalla edita ni borra CECO o ejecuciones.

**D4. Sincronizar el reparto guardado y reintento sin duplicar.**

- Tras guardar la ejecución, el servicio relee el historial de la tarea, calcula el ejecutado total y `repartirEjecutado` sobre los aportes, y escribe el valor nuevo en cada CECO cuyo `PresupuestoEjecutado` difiera (recálculo, no incremento). Si falla una escritura, la ejecución ya está registrada: devuelve `repartoGuardado: false` y el valor se corrige en la próxima ejecución; la pantalla no depende de él.
- Si el `add` de la ejecución falla, concilia: relee el historial buscando un elemento propio con `Id` mayor que el último leído, mismo monto y comentario; si lo encuentra, lo devuelve como éxito. No compara autor (límite conocido).
- `crearCecos` no duplica: concilia un `add` ambiguo (CECO normalizado y aporte iguales, `Id` mayor); si no hay rastro, deshace los CECO creados en esa llamada. Un nuevo intento con el mismo CECO se rechaza como repetido.

**D5. Reparto del ejecutado (FR-016).** `repartirEjecutado(aportes, ejecutado): number[]`, una sola función, en centavos: `base_i = floor(E · a_i / T)` con `T = Σ a_i`, y el resto de a un centavo al mayor resto `(E · a_i) mod T` (empate: orden de alta). División larga exacta (sin `BigInt`). Sin CECO o con `T = 0`, sin reparto. Siempre desde el ejecutado total acumulado. No depende del aprobado.

**D6. Formulario y alta conjunta (FR-003 a FR-010, H8).**

- `TareaFormBody`: con "Sí", `PresupuestoCecosBloque`: primero "Presupuesto aprobado (USD)" (editable si la tarea no lo tiene; en solo lectura si ya está cargado), luego los CECO guardados en solo lectura, las filas nuevas (borradores con clave local, CECO y aporte como texto) y "Agregar CECO". Validaciones: aprobado (si se carga, > 0), filas con `getFilasIssues` (también contra los guardados). No se valida la suma de aportes. `onSave(tarea, cecosNuevos)`; la tarea lleva `PresupuestoAprobado` solo si se está cargando.
- `TareaFormPanel` carga el presupuesto de la tarea en edición (`usePresupuestoTarea`).
- **Alta**: crea la tarea (con el aprobado en el mismo `add`), la primera entrada de avance y luego los CECO (`crearCecos`), con una sola confirmación. Mantiene referencias a lo creado. Si falla un paso, **deshace en orden inverso** (`eliminarCecos`, entrada, tarea); si el deshacer falla, informa; las referencias se limpian solo al borrar con éxito. Reintentar limpia primero los CECO del intento y los vuelve a crear: no duplica.
- **Edición**: edita la tarea (sin enviar el aprobado) y luego, si corresponde, `cargarAprobado` (idempotente) y `crearCecos` con los nuevos; los existentes no se envían. Si falla, informa y el reintento no duplica. Cambio de Sí a No: rechazo si `tienePresupuesto` (FR-003a).

**D7. Importes (FR-029).** `formatMonto(valor)`: "USD " + miles con punto + "," + 2 decimales, manual; negativo con guion ASCII. Los campos numéricos siguen el patrón de `TareaAvancePanel`.

**D8. Permisos (FR-020 a FR-024).** Permiso nuevo `canManagePresupuesto(responsable, accountable)` en `Permisos.ts` (Administrador, o responsable/Accountable con rol Usuario o CargadorObjetivo); `canUpdateTarea` no se modifica. Prop `canManagePresupuesto` de `TareaDetalle` (`permisos.canManagePresupuesto`). En el formulario sin ese permiso, el bloque queda en solo lectura (`soloLectura`), "Requiere inversión" deshabilitado y no se envían cambios de presupuesto; `TareaFormPanel` verifica `canManagePresupuesto` si cambia "Requiere inversión", el aprobado o los CECO (en el alta, con el responsable elegido y el Accountable de la iniciativa). Lápiz y "Registrar ejecución": `canManagePresupuesto(...) && canCargarPresupuesto(tarea)`. El formulario y el panel de ejecución usan `verificar()` y `assertPermiso` antes de llamar a los servicios. "Historial" y la tabla se ven siempre.

**D9. Pruebas.** Datasources falsos inyectados en `PresupuestoService.test.ts`; además `presupuestoReglas.test.ts` (reglas y reparto), `Tarea.test.ts`, `EjecucionPresupuesto.test.ts`, `PresupuestoTarea.test.ts` y `PermisosPresupuesto.test.ts` (matriz de permisos por rol). Casos: ver [tasks.md](./tasks.md).

**D10. Consultas (FR-025, R12).** Tarea: lee la tarea, CECO por `Tarea` y ejecuciones por `Tarea`. Iniciativa: `getFilteredItemsByTareas` en ambas listas, tandas de 40, por columnas `Tarea` indexadas (P3); el aprobado viene con las tareas. Ninguna lee la lista entera. Detalle en [research.md R12](./research.md#r12-historial-de-una-iniciativa-y-umbral-de-vista-de-lista).

**D11. Localización.** Un solo archivo de idioma. Claves en [contracts/ui-contracts.md](./contracts/ui-contracts.md#textos-de-localización).

## Estructura de carpetas

```text
src/core/
├── api/
│   ├── Tarea/TareaDataSource.ts                    (modifica: select con CAMPO_APROBADO_TAREA)
│   ├── PresupuestoTarea/
│   │   ├── IPresupuestoTareaDataSource.ts, PresupuestoTareaDataSource.ts   (modifican)
│   │   ├── IPresupuestoService.ts, PresupuestoService.ts, getPresupuestoService.ts   (nuevos)
│   │   ├── presupuestoReglas.ts                    (nuevo: reglas, reparto y cálculos)
│   │   ├── usePresupuestoTarea.ts, usePresupuestoIniciativa.ts   (nuevos)
│   │   └── *.test.ts                               (nuevos)
│   └── EjecucionPresupuesto/                       (nuevo: datasource por tarea)
├── entities/
│   ├── Tarea.ts                                    (modifica: PresupuestoAprobado, CAMPO_APROBADO_TAREA)
│   ├── PresupuestoTarea.ts                         (modifica: Aporte, PresupuestoEjecutado; sin Saldo)
│   ├── EjecucionPresupuesto.ts                     (nuevo: columna Tarea)
│   └── *.test.ts                                   (nuevos)
└── utils/Constants.ts, utils/PermisosPresupuesto.test.ts

src/webparts/objetivosVp/components/
├── Presupuesto/
│   ├── presupuestoUtils.ts
│   ├── PresupuestoTable/, PresupuestoCecosBloque/, PresupuestoEjecucionPanel/, PresupuestoHistorialPanel/
├── Tarea/TareaDetalle/TareaPresupuesto/            (sección de la tarea)
├── Tarea/TareaDetalle/TareaDetalle.tsx             (modifica)
├── Tarea/TareaForm/TareaForm.tsx, TareaFormPanel.tsx   (modifican: bloque, aprobado, CECO, alta conjunta)
└── Iniciativa/IniciativaDetalle/IniciativaPresupuesto/
```

Sin rutas nuevas.

## Orden de implementación

Ver [tasks.md](./tasks.md). Cada paso cierra con `npm run build` (principio V) y `npx heft test --clean` cuando toca tests.

## Riesgos

| # | Riesgo | Mitigación |
|---|---|---|
| R1 | Una ejecución sin comentario porque otra acaba de dejar el ejecutado en el límite. | El servicio relee antes de escribir (D2). Dos personas a la vez: "el último guardado gana"; no atómico y se acepta. |
| R2 | Fallo ambiguo del `add` que duplique al reintentar. | Conciliación (D4); un nuevo intento con el mismo CECO se rechaza como repetido; `cargarAprobado` con el mismo valor es un no-op. |
| R3 | Imprecisión de punto flotante. | Centavos enteros (D5). |
| R4 | Columnas con nombres o tipos distintos de los propuestos (en particular, `PresupuestoAprobado` en dos listas). | V1 a V5; constantes con nombres distintos (D1). |
| R5 | Tarea que pasa a "No" por otra vía con presupuesto cargado. | Fuera del control de la app; documentado en el quickstart. |
| R6 | `PresupuestoEjecutado` guardado desactualizado tras una falla parcial. | La pantalla calcula desde el historial; se corrige en la próxima ejecución (D4). |
| R7 | Quien registra ejecuciones o carga el alta no tiene Colaborar en "Presupuesto tarea". | P2 y V4. El servicio informa `repartoGuardado: false`. |
| R8 | Cambiar la regla de reparto. | Aislada en `repartirEjecutado` (D5). |
| R9 | Agregar un CECO con ejecuciones previas cambia el ejecutado repartido de los CECO existentes. | Efecto esperado y documentado (FR-008): el reparto se calcula siempre desde el total acumulado entre todos los CECO; el aporte de los existentes no cambia. |
| R10 | Se usa la columna `PresupuestoAprobado` de Tarea antes de que exista. | P1; se avisa antes de usarla; sin la columna, la lectura de tareas fallaría. |

## A confirmar

| # | Punto | Propuesta |
|---|---|---|
| A1 | Nombre interno de la columna del aporte en Presupuesto tarea (`PresupuestoAprobado` o `Aporte`). | Trabajar con `PresupuestoAprobado` hasta que la usuaria avise; cambia una constante. |
| A2 | `Title` de las ejecuciones. | Nombre de la tarea recortado a 255 caracteres. |
| A3 | Creación de la columna `PresupuestoAprobado` en `Tarea` (la lista no tiene una equivalente). | La crea la usuaria (P1) antes de usarla; ver R10. |

## Verificaciones y preparación a cargo de la usuaria

El código no crea ni modifica listas, columnas ni permisos (FR-026). Antes de la primera prueba en el sitio de desarrollo, y en cada sitio antes de desplegar (detalle en [data-model.md](./data-model.md)):

| # | Qué |
|---|---|
| P1 | **Columna `PresupuestoAprobado` en `Tarea`** (Número, 2 decimales, no obligatoria) y **lista `Historial presupuesto`** con `Tarea` (búsqueda a la lista **Tarea**, un valor, indexada, obligatoria), `Monto` (tipo **Número** con 2 decimales, no Moneda), `Comentario` (texto de varias líneas, sin formato) y `Title`. La columna `PresupuestoTarea` deja de usarse. |
| P2 | Permisos de `Presupuesto tarea` e `Historial presupuesto`: **Colaborar** para Usuario, CargadorObjetivo y Administrador (el permiso de lista no distingue responsable ni Accountable; eso lo restringe la aplicación); **Lectura** para Visualizador. Cortar la herencia como en el quickstart de la 010. |
| P3 | Índices: `Historial presupuesto.Tarea`, `Presupuesto tarea.Tarea`. |
| P4 | `Tarea.RequiereInversion` sí/no con valor por defecto "No"; tareas existentes en "No" (un valor vacío se interpreta como "No"). |
| V1 | Nombres internos: `Tarea`: `PresupuestoAprobado`; `Presupuesto tarea`: `Tarea`, `CECO`, `PresupuestoAprobado` (aporte; o `Aporte`), `PresupuestoEjecutado`; `Historial presupuesto`: `Tarea`, `Monto`, `Comentario`. |
| V2 | `PresupuestoEjecutado` y `Saldo` no obligatorias; `Title` puede serlo (lo escribe siempre el servicio). |
| V3 | Las columnas de importe son Número con 2 decimales (no Moneda); `Comentario` es texto sin formato. |
| V4 | Con Colaborar, el servicio puede crear y editar `PresupuestoEjecutado` y eliminar (solo para deshacer un alta); el Visualizador no escribe. |
| V5 | Volumen de ejecuciones por tarea y por año; índice de `Historial presupuesto.Tarea` creado **antes** de que la lista crezca ([R12](./research.md#r12-historial-de-una-iniciativa-y-umbral-de-vista-de-lista)). |

## Complexity Tracking

| Violación | Por qué es necesaria | Alternativa más simple descartada porque |
|-----------|----------------------|-------------------------------------------|
| Capa de servicio nueva y reglas puras (principio IV) | Validar y rechazar antes de escribir, con datos releídos; guardado conjunto y reparto. | Validar en la pantalla: las reglas dependerían de ella. |
| `PresupuestoTarea.ts`, su datasource y su interfaz modificados | Aporte y ejecutado repartido; leer por varias tareas sin N+1. | Dejar la entidad: no refleja el modelo. |
| `Tarea.ts` y `TareaDataSource.ts`: `RequiereInversion` y `PresupuestoAprobado` | FR-003 y FR-005. | Sin leer y escribir la columna no hay aprobado propio de la tarea. |
| El servicio usa `edit` (solo `PresupuestoEjecutado` y `PresupuestoAprobado` de la tarea) y `delete` (solo deshacer un alta) | FR-016 y FR-019: reparto guardado; FR-006: aprobado en edición; FR-010: deshacer el alta. | Sin ellos no se cumple la spec o el alta quedaría a medias. |
| Sin mocks de pantalla (principio III) | Aceptado: el servicio se prueba con datasources falsos inyectados. | Mock en memoria: más código y no prueba las listas reales. |
| `Field` con `valueColor` (componente compartido del webpart) | Saldo negativo en rojo en tarjetas. | Piezas propias: viola el principio II. |
| Panel lateral para un flujo que el prototipo resuelve con modal | FR-046 de la 007. | — |

## Registro en `docs/plantilla-cambios.md`

Cada cambio de `src/core` (fuera de `src/core/ui`) se registra con fecha, archivo, cambio, motivo y feature `012-presupuesto-tarea`.
