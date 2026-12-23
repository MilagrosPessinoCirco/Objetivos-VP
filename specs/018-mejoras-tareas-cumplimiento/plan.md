# Implementation Plan: Mejoras de tareas y cumplimiento

**Branch**: `018-mejoras-tareas-cumplimiento` | **Date**: 2026-12-23 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/018-mejoras-tareas-cumplimiento/spec.md`. Modifica la 003 (tablas de objetivos), la 004 (tabla de iniciativas del detalle del objetivo), la 007 (tope de tareas y "¿Qué habilita?") y la 017 (cumplimiento escalonado). Aplica la constitución v0.5.0 (principio III enmendado).

## Summary

Cinco cambios: (1) columnas **Resultado actual** y **Proyectado** en las tablas de objetivos que muestran Avance; (2) las mismas columnas en la tabla de iniciativas del detalle del objetivo; (3) tope de **20** tareas no canceladas por iniciativa; (4) eliminar **"¿Qué habilita?"** de la aplicación sin dejar rastro; (5) eliminar los **mocks de entidades** de `src/core/api`.

Enfoque técnico:

- **Cumplimiento**: todo el cálculo vive en `resultadoClaveUtils.ts`. Se agrega el estado `SinResultadoClave` al enum `EstadoResultadoClave`, una función que pasa un avance a nivel con los umbrales que ya existen y cuatro funciones públicas (iniciativa y objetivo, actual y proyectado). El Avance actual no cambia.
- **Pantallas**: un componente compartido nuevo, `NivelCumplimientoChip`, que dibuja el `Chip` del DS con el texto y color del nivel; lo usan `ObjetivosTable` (variantes `palanca`, `delVp`, `todos`) e `IniciativasTable` (variante `objetivo`).
- **Tope**: cambia una constante.
- **"¿Qué habilita?"**: se quita la propiedad de la entidad `Tarea`; el compilador marca cada uso. Se limpian textos, manual y scripts de Playwright.
- **Mocks**: se borran 13 archivos y los hooks pasan a usar siempre el datasource real. `ItemMock`, `useItemDatasource` y `useDatasource` no se tocan.
- **Fuera de este plan**: bandeja de iniciativas, "Objetivos de otras VP", paginación de tareas, borrado de columnas en SharePoint y despliegues.

## Technical Context

**Language/Version**: TypeScript `~5.8.0`, target ES5, con la configuración de `@microsoft/spfx-web-build-rig`.

**Primary Dependencies**: SPFx `1.22.2`, React `17.0.1`, Fluent UI v8, PnPjs `@pnp/sp 4.18.0`, `react-router-dom 6.30.6`. Sin dependencias nuevas.

**Storage**: lista `Tarea`: la aplicación deja de leer y escribir `QueHabilita` (la columna sigue existiendo hasta que el usuario la borre). Sin otros cambios de listas.

**Testing**: `npm run build` (lint + `heft build --clean`) al cerrar cada historia (principio V) y los escenarios de [quickstart.md](./quickstart.md) en el sitio de desarrollo. El repo no tiene archivos `*.test.ts` (la usuaria los quitó en la 012/015, H8 de la 015) y no se agregan. `npx heft test --clean` se corre igual al final para confirmar que no hay nada roto en esa etapa.

**Target Platform**: SharePoint Online, navegador de escritorio.

**Project Type**: webpart SPFx (Heft).

**Performance Goals**: sin lecturas nuevas: las tablas ya reciben iniciativas y resultados clave para calcular el Avance; las columnas nuevas reutilizan esos datos en memoria.

**Constraints**: `src/core/ui` de solo lectura; textos en `loc/`; sin crear ni modificar listas, columnas ni permisos; sin dependencias nuevas; no se tocan `ItemMock.ts`, `useItemDatasource.ts`, `useDatasource.ts`, `TAREAS_PAGE_SIZE` ni `validarHabilitacion` de `PresupuestoService`.

**Scale/Scope**: 0 rutas; 1 componente compartido nuevo; 2 tablas; 1 constante; 13 archivos eliminados; ~20 hooks simplificados.

## Hallazgos del repo

| # | Hallazgo | Estado | Consecuencia |
|---|---|---|---|
| H1 | `getAvanceIniciativa(Proyectado)` y `getAvanceObjetivo(Proyectado)` ya existen; las variantes proyectadas no se usan en ninguna pantalla. | **Confirmado** (`resultadoClaveUtils.ts:157-167`) | Se reutilizan tal cual para calcular el nivel. |
| H2 | Umbrales ya definidos: `AVANCE_UMBRAL_AMARILLO = 60`, `AVANCE_UMBRAL_VERDE = 80`, `FULL_PERCENT = 100` (y `APORTE_BASE_MINIMO/META`, con los mismos valores pero otro concepto: aporte de un resultado clave). | **Confirmado** | El nivel por avance usa `AVANCE_UMBRAL_*` y `FULL_PERCENT` (mismo concepto: avance) (D2). |
| H3 | `EstadoResultadoClave { SinDato, NoCumple, Minimo, Meta, Maximo }` con `getEstadoResultadoClaveLabel` y `getEstadoResultadoClaveChip`; el `default` del chip es `neutral`. | **Confirmado** | Se agrega `SinResultadoClave` al final del enum, con su texto; el chip neutro sale del `default` (D1). |
| H4 | Un avance de iniciativa sin resultados clave, o con resultados clave sin valor, da 0; igual que uno con valores por debajo del mínimo. | **Confirmado** (`getAvanceIniciativaPorValor`, `getAportePorValor`) | "Sin Resultado Clave" no puede salir del porcentaje: se detecta aparte, mirando si algún resultado clave tiene valor (D3). |
| H5 | `ValorProyectado` se inicializa con la Meta al crear el resultado clave (`IniciativaFormPanel.tsx:40`). | **Confirmado** | En la práctica "Proyectado" casi siempre tiene valor; "Sin Resultado Clave" en Proyectado aparece cuando no hay resultados clave o se vació el proyectado. |
| H6 | `ObjetivosTable` arma las columnas por variante; `renderAvance` usa `isVpRrii` y muestra `strings.AvanceNotApplicable`. `IniciativasTable` hace lo mismo con `isRrii`. | **Confirmado** | Las columnas nuevas siguen el mismo patrón (D4). |
| H7 | `AvanceText` muestra el avance redondeado a entero (`formatAvance`), mientras que el nivel se calcula con el valor exacto. | **Confirmado** | Caso raro: un avance de 79,6 se ve "80 %" con nivel "Mínimo". Ver P1. |
| H8 | `QueHabilita` está en `Tarea.ts` (mapItem, toListItem, propiedad), `TareaDataSource.ts` (select), `TareaForm.tsx` (estado, validación obligatoria, guardado, campo), `TareaFormPanel.tsx`, `TareaInfo.tsx`; claves `TareaEnables` y `TareaEnablesPlaceholder` en `en-us.js` y `mystrings.d.ts`; textos en `manualContent.ts` (2), `manual/src/manual.html` y el HTML generado; `tools/playwright/edit-data.mjs` (campo `habilita`) y `edit-data.json` (3 filas). | **Confirmado** (búsqueda) | Todos entran en US4 (D6). `validarHabilitacion` de `PresupuestoService` es otra cosa y no se toca. |
| H9 | Las capturas del manual (`manual/src/...`) pueden mostrar el formulario y el detalle de la tarea con "¿Qué habilita?". | **A verificar** | Recaptura a cargo del usuario con `tools/playwright` (V2): requiere sesión en el tenant. |
| H10 | La especificación funcional v1.13 nombra el tope en RF-12 (línea 369) y en la tabla de entidades (línea 721), y el campo "Descripción / qué habilita" en RF-12 (línea 383). | **Confirmado** | Propuesta en `cambios-especificacion-funcional.md` (D7). |
| H11 | Mocks de entidades: `Area`, `ComentarioIniciativa`, `ComentarioResultadoClave`, `Departamento`, `Gerencia`, `Iniciativa`, `Objetivo`, `Palanca`, `ResultadoClave`, `Vicepresidencia` y en `Usuario`: `UsuarioMock`, `GrupoRolMock`, `UsuarioRolServiceMock`. No existe `TareaMock` ni `AvanceTareaMock`. | **Confirmado** | 13 archivos a borrar (D8). |
| H12 | Consumidores de mocks: `use*DataSource.ts` de Area, ComentarioIniciativa, ComentarioResultadoClave, Departamento, Gerencia, Iniciativa, Objetivo, Palanca, ResultadoClave, Usuario y Vicepresidencia; `useItemComentarioResultadoClaveDataSource`, `useItemResultadoClaveDataSource`; `useComentariosIniciativa`, `useComentariosResultadoClave`, `useUbicacionEstrategia` (`selectDatasource`), `useCurrentRol`, `useCurrentUser` (eligen con `Environment.type`). `UsuarioRolServiceMock` y `GrupoRolMock` solo se usan entre sí. `src/core/api/index.ts` no exporta mocks. | **Confirmado** | Ver D8. |

## Constitution Check

| Principio | Estado | Verificación |
|-----------|--------|--------------|
| I. Plataforma | ✅ Cumple | Mismo stack; sin dependencias nuevas. |
| II. La interfaz no se inventa | ✅ Cumple, con aproximación | Las columnas nuevas no están en el prototipo; se resuelven con `Table` y `Chip` del DS, igual que la columna Estado (A1). |
| II. `core/ui` de solo lectura | ✅ Cumple | No se modifica el DS. |
| II. Estructura de pantalla | ✅ Cumple | Componente compartido en su carpeta (`shared/NivelCumplimientoChip/NivelCumplimientoChip.tsx`), como `AvanceText`. |
| II. Textos en español (AR) | ✅ Cumple | Claves nuevas en `loc/` (D5). |
| III. Datos desacoplados (v0.5.0) | ✅ Cumple | US5 aplica la enmienda: se eliminan los mocks de funcionalidades ya validadas y se conserva la base de la plantilla. Las pantallas siguen usando solo servicios y hooks. |
| IV. Simplicidad | ✅ Cumple | Se elimina código (mocks, campo). Lo nuevo: un estado del enum, 1 función interna de nivel, 4 funciones públicas y 1 componente compartido (justificado en Complexity Tracking). |
| V. Validación | ✅ Cumple | `npm run build` al cerrar cada historia. |

**Re-evaluación post-diseño**: sin cambios; ningún desvío.

## Interfaz y Design System

**Diseño de referencia**: lo implementado en las tablas de la 003/004 y los chips de estado de resultados clave de la 017 (`IniciativaResultadosClave.tsx`). El prototipo (`docs/Gestion-Objetivos-VP-RRII-prototipo_v5/index.html`) no tiene estas columnas.

**Design System**: `src/core/ui`, según `docs/design-system-catalog.md`.

### Mapeo elemento → componente

| Elemento | Componente | Observaciones |
|---|---|---|
| Columnas "Resultado actual" y "Proyectado" | `Table` (`ITableColumn` con `render`) | Ancho fijo `NIVEL_WIDTH = 128` en cada tabla (alcanza para "Sin Resultado Clave" en chip `small`); se verifica en el quickstart (Q6). |
| Nivel (No cumple, Mínimo, Meta, Máximo, Sin Resultado Clave) | `Chip` `size="small"` `clickable={false}`, vía `NivelCumplimientoChip` | `color` y `style` de `getEstadoResultadoClaveChip`; `label` de `getEstadoResultadoClaveLabel`. Meta conserva el amarillo de la 017. |
| "No aplica" | Texto plano | Igual que la columna Avance (`strings.AvanceNotApplicable`). |
| Formulario y detalle de la tarea sin "¿Qué habilita?" | Sin componentes nuevos | Se quita el `TextArea`/`Field` existente. |

### Elementos sin componente en el Design System

Ninguno. Sin íconos nuevos.

### Aproximaciones

| # | Elemento | Aproximación |
|---|---|---|
| A1 | Columnas de nivel en tablas | El prototipo no las tiene: se dibujan como la columna Estado (chip pequeño no clicable) con los colores de la 017. |

## Decisiones

**D1. Estado "Sin Resultado Clave" (FR-004, FR-007, FR-011, H3).** Se agrega `SinResultadoClave` al final de `EstadoResultadoClave` (los valores numéricos de los demás no cambian). `getEstadoResultadoClaveLabel` suma el caso con la clave nueva `ResultadoClaveStatusNoKeyResult` = "Sin Resultado Clave". `getEstadoResultadoClaveChip` no cambia: el `default` ya devuelve `neutral`. `getEstadoResultadoClave` (de un resultado clave) nunca devuelve el estado nuevo.

**D2. Nivel por avance (FR-003, FR-006, H2).** Función interna en `resultadoClaveUtils.ts`:

- `getNivelPorAvance(avance)`: normaliza con `normalizeAvance` (precisión IEEE 754, igual que `getAvanceColor`) y compara: `< AVANCE_UMBRAL_AMARILLO` → `NoCumple`; `< AVANCE_UMBRAL_VERDE` → `Minimo`; `< FULL_PERCENT` → `Meta`; si no, `Maximo`. Sin umbrales nuevos.

**D3. Detección de "ningún resultado clave con valor" (H4).** Sin cambiar el cálculo del Avance:

- Helper interno `tieneValor(resultado, getValor)`: el valor (`ValorActual` o `ValorProyectado`, según `getValorActual`/`getValorProyectado`) no es `undefined` ni `null`.
- **Iniciativa**: si ningún resultado clave de la iniciativa `tieneValor` → `SinResultadoClave`; si no → `getNivelPorAvance(getAvanceIniciativa…)`.
- **Objetivo**: se toman las iniciativas vigentes (misma regla que `getAvanceObjetivoPorValor`: del objetivo y no canceladas; se extrae a un helper interno `getIniciativasVigentes` que ambos usan) y sus resultados clave; si ninguno `tieneValor` (incluye "sin iniciativas vigentes") → `SinResultadoClave`; si no → `getNivelPorAvance(getAvanceObjetivo…)`.
- Funciones públicas nuevas: `getNivelIniciativa(resultados)`, `getNivelIniciativaProyectado(resultados)`, `getNivelObjetivo(objetivoId, iniciativas, resultados)`, `getNivelObjetivoProyectado(objetivoId, iniciativas, resultados)`; devuelven `EstadoResultadoClave`. Firmas iguales a las de `getAvance*` para usarlas lado a lado.

**D4. Tablas (FR-001, FR-002, FR-005, FR-006, FR-008, FR-009, H6).**

- `ObjetivosTable.tsx`: dos columnas nuevas (`resultadoActual`, `proyectado`) con `render` que, si `isVpRrii(row.objetivo.VP?.Title)`, devuelve `<NivelCumplimientoChip estado={getNivelObjetivo…} />`, y si no, `strings.AvanceNotApplicable`. Se insertan después de `progressColumn` en las variantes `palanca`, `delVp` y `todos`; `otrasVp` no cambia.
- `IniciativasTable.tsx`: las mismas dos columnas, después de `progressColumn`, solo cuando `variant === 'objetivo'` (en las dos ramas, con y sin peso). Usan `isRrii(row.iniciativa)` para "No aplica". `bandeja` no cambia.
- Encabezados: claves nuevas `ObjetivoColumnCurrentResult` = "Resultado actual" y `ObjetivoColumnProjected` = "Proyectado" (no se reutiliza `ResultadoClaveColumnProjected` = "Proyectado" de la tabla de resultados clave porque es otro concepto: el valor proyectado de un resultado clave, no un nivel).
- `NivelCumplimientoChip` (nuevo, `components/shared/NivelCumplimientoChip/NivelCumplimientoChip.tsx`): props `{ estado: EstadoResultadoClave }`; dibuja `Chip` con `getEstadoResultadoClaveChip` y `getEstadoResultadoClaveLabel`. Sin estilos propios (no lleva `.module.scss`).

**D5. Textos (FR-010).** En `loc/en-us.js` y `mystrings.d.ts`: `ResultadoClaveStatusNoKeyResult`, `ObjetivoColumnCurrentResult`, `ObjetivoColumnProjected`. Los textos de nivel existentes ("No cumple", "Mínimo", "Meta", "Máximo") no cambian (clarificación 2026-12-23).

**D6. "¿Qué habilita?" (FR-016 a FR-019, H8).** Primero se quita `QueHabilita` de `Tarea.ts` (propiedad, `mapItem`, `toListItem`) y del `select` de `TareaDataSource.ts`; el compilador señala los usos de `TareaForm.tsx`, `TareaFormPanel.tsx` y `TareaInfo.tsx`. En `TareaForm.tsx` se quitan el estado, la validación `queHabilita`, la asignación al guardar y el campo. Se borran `TareaEnables` y `TareaEnablesPlaceholder` de `en-us.js` y `mystrings.d.ts`. Manual: las dos menciones de `manualContent.ts` y las de `manual/src/manual.html`, y se regenera `manual/Manual_de_Usuario_Objetivos_VP.html` con `node manual/build.mjs`. Playwright: el par `['¿Qué habilita?', c.habilita]` de `edit-data.mjs` y la propiedad `habilita` de las 3 filas de `edit-data.json`. El guardado de una tarea antigua no envía `QueHabilita`: el dato queda como está en la lista hasta que se borre la columna.

**D7. Especificación funcional (FR-020, H10).** `specs/018-mejoras-tareas-cumplimiento/cambios-especificacion-funcional.md`, formato de la 015 (v1.13 → v1.14): RF-12 (tope 20; campo "Descripción / qué habilita" → "Descripción"), tabla de entidades (tope 20) y las secciones de objetivos e iniciativas donde se describen las columnas de las tablas (Resultado actual y Proyectado, con umbrales y "Sin Resultado Clave").

**D8. Mocks (FR-021 a FR-023, H11, H12).**

- Se borran los 13 archivos de H11.
- `use*DataSource` / `useItem*DataSource`: pasan solo el datasource real a `useDatasource(new XDataSource())` y quitan el import del mock.
- `useComentariosIniciativa`, `useComentariosResultadoClave`, `useCurrentRol`, `useCurrentUser`: devuelven siempre el datasource real; se quitan `Environment`, `EnvironmentType` y `stringIsNullOrEmpty` si quedan sin uso.
- `useUbicacionEstrategia`: se elimina `selectDatasource` y se instancia directamente cada datasource.
- No se tocan `ItemMock.ts`, `useItemDatasource.ts` ni `useDatasource.ts` (el parámetro `entityMock` sigue siendo opcional).
- Consecuencia aceptada: fuera de SharePoint `useDatasource` lanza "Datasource o mock no validos." y desaparece el modo `localStorage['rolMock']`.

**D9. Tope (FR-013 a FR-015).** `TAREAS_MAX_NO_CANCELADAS = 20` en `tareaUtils.ts`. Los mensajes ya toman el valor de la constante (`TareaLimitReached` y el de `IniciativaTareas`). Manual: callout "Tope de 10 tareas" y la FAQ del botón deshabilitado en `manualContent.ts` y `manual/src/manual.html`, y regeneración con `manual/build.mjs`. `TAREAS_PAGE_SIZE` no cambia.

## Estructura de carpetas

```text
src/
├── core/
│   ├── api/
│   │   ├── Area/AreaMock.ts                         (se elimina; ídem los otros 12 mocks)
│   │   ├── Area/useAreaDataSource.ts                (solo datasource real; ídem los demás hooks de H12)
│   │   ├── Tarea/TareaDataSource.ts                 (select sin QueHabilita)
│   │   └── UbicacionEstrategia/useUbicacionEstrategia.ts
│   └── entities/Tarea.ts                            (sin QueHabilita)
└── webparts/objetivosVp/
    ├── components/
    │   ├── Iniciativa/resultadoClaveUtils.ts        (SinResultadoClave, nivel por avance, getNivel*)
    │   ├── Iniciativa/IniciativasTable/IniciativasTable.tsx
    │   ├── Objetivo/ObjetivosTable/ObjetivosTable.tsx
    │   ├── shared/NivelCumplimientoChip/NivelCumplimientoChip.tsx   (nuevo)
    │   ├── Tarea/tareaUtils.ts                      (tope 20)
    │   ├── Tarea/TareaForm/TareaForm.tsx, TareaFormPanel.tsx
    │   ├── Tarea/TareaDetalle/TareaInfo/TareaInfo.tsx
    │   └── ManualUsuario/manualContent.ts
    └── loc/en-us.js, mystrings.d.ts
manual/src/manual.html, manual/Manual_de_Usuario_Objetivos_VP.html (regenerado)
tools/playwright/edit-data.mjs, edit-data.json
docs/plantilla-cambios.md
specs/018-mejoras-tareas-cumplimiento/cambios-especificacion-funcional.md
```

## Orden de implementación

US1 → US2 → US3 → US4 → US5, cada una cerrando con `npm run build`. US1 crea lo compartido (estado, funciones, chip, textos) que usa US2. US4 va antes de US5 para no mezclar en `src/core` dos cambios en los mismos archivos de `Tarea` y `plantilla-cambios.md` sin build intermedio.

## Riesgos

| # | Riesgo | Mitigación |
|---|---|---|
| R1 | La tabla de "Todos los objetivos" pasa de 10 a 12 columnas y puede desbordar en pantallas angostas. | Ancho fijo de 128 por columna nueva; se verifica en el quickstart (Q6). Si desborda, se consulta antes de cambiar anchos de otras columnas. |
| R2 | Avance redondeado en pantalla y nivel calculado con el valor exacto pueden no coincidir en el límite (H7). | Pendiente P1. |
| R3 | Borrar la columna `QueHabilita` antes de desplegar en un ambiente rompe la lectura de tareas de la versión anterior. | Fuera de la feature: checklist del usuario (V1). |
| R4 | Sin mocks, el workbench local ya no muestra datos. | Consecuencia aceptada en la spec; las pruebas se hacen en el sitio de desarrollo. |
| R5 | Las capturas del manual siguen mostrando "¿Qué habilita?" (H9). | V2. |

## Pendientes de confirmar con el usuario

- **P1**: ¿El nivel se calcula con el avance exacto (como dice el spec) o con el valor redondeado que muestra la columna Avance? Por defecto se usa el exacto; el desfasaje solo ocurre con promedios como 79,6 % (se ve "80 %", nivel "Mínimo").

## Verificaciones y preparación a cargo del usuario

- **V1**: borrar la columna `QueHabilita` de la lista Tarea en dev, test y prod, cada una después de desplegar la versión nueva en ese ambiente.
- **V2**: revisar si alguna captura del manual muestra "¿Qué habilita?" y, si es así, recapturarla con `tools/playwright` (requiere sesión en el tenant).
- **V3**: aprobar la propuesta de `cambios-especificacion-funcional.md` antes de tocar `docs/especificacion-funcional.md`.

## Complexity Tracking

| Elemento nuevo | Por qué es necesario | Alternativa descartada |
|---|---|---|
| `NivelCumplimientoChip` | El mismo chip (texto + color + estilo de Meta) se dibuja en 4 columnas de 2 tablas. | Repetir `getEstadoResultadoClaveChip` + `getEstadoResultadoClaveLabel` + `Chip` en cada tabla: 4 copias del mismo armado. |
| Estado `SinResultadoClave` | Es un resultado distinto de los cuatro niveles y de "Sin dato" (FR-004, FR-007). | Reutilizar `SinDato`: tiene otro texto y otro significado (resultado clave sin valor). |

## Registro en `docs/plantilla-cambios.md`

Una fila por cambio en `src/core` fuera de `ui`, con feature `018-mejoras-tareas-cumplimiento`:

- `src/core/entities/Tarea.ts`, `src/core/api/Tarea/TareaDataSource.ts`: quitan `QueHabilita` (reemplaza lo agregado en la 007).
- Los 13 `*Mock.ts` eliminados y los hooks de H12 que pasan a usar siempre el datasource real (reemplaza lo de la 007 sobre mocks y aplica la constitución v0.5.0).
