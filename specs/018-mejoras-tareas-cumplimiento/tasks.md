---

description: "Tareas de implementación de la 018: cumplimiento en tablas de objetivos e iniciativas, tope de 20 tareas, quitar '¿Qué habilita?' y eliminar los mocks de entidades"
---

# Tasks: Mejoras de tareas y cumplimiento

**Input**: `specs/018-mejoras-tareas-cumplimiento/` (`spec.md`, `plan.md`, `research.md`, `data-model.md`, `contracts/ui-contracts.md`, `quickstart.md`)

**Prerequisites**: rama `018-mejoras-tareas-cumplimiento` (incluye la 017) compilando; constitución v0.5.0 (principio III enmendado).

**Tests**: no se piden ni se agregan. El repo no tiene `*.test.ts` (decisión de la usuaria, H8 de la 015). Se valida con `npm run build`, `npx heft test --clean` al final y los escenarios del [quickstart](./quickstart.md).

**Organization**: una fase por historia, en orden US1 → US2 → US3 → US4 → US5; cada fase termina compilando. [P] solo donde los archivos son distintos y no hay dependencias pendientes.

## Format: `[ID] [P?] [Story] Descripción con ruta de archivo`

- **[Story]**: historia de `spec.md`:
  - US1: cumplimiento en las tablas de objetivos (P1);
  - US2: cumplimiento en el detalle del objetivo (P1);
  - US3: tope de 20 tareas (P2);
  - US4: quitar "¿Qué habilita?" (P2);
  - US5: eliminar los mocks de entidades (P3).

## Reglas que aplican a TODAS las tareas

- No modificar `src/core/ui`. No reexportar `ui` desde `core/index.ts`. Si un elemento no tiene componente en `docs/design-system-catalog.md`, detenerse y consultar.
- No modificar `spec.md` ni `plan.md`. Si una tarea no puede cumplirse como está escrita, detenerse y explicar el motivo.
- No tocar `src/core/api/ItemMock.ts`, `src/core/api/useItemDatasource.ts`, `src/core/api/useDatasource.ts`, `TAREAS_PAGE_SIZE` (`tareaPaginado.ts`) ni `validarHabilitacion` de `PresupuestoService.ts`.
- No crear, modificar ni eliminar listas, columnas, permisos ni datos reales de SharePoint. No desplegar. No agregar dependencias ni rutas.
- **Toda tarea termina con `npm run build` sin errores** (principio V). Las tareas están ordenadas para que el proyecto compile después de cada una; las tareas de cierre de cada historia agregan los escenarios del quickstart.
- Sin `any`, sin comentarios que expliquen código confuso, sin literales mágicos, sin textos hardcodeados (todo en `loc/`).
- El nivel de cumplimiento se calcula con el avance exacto normalizado (pendiente P1 del plan; si el usuario decide usar el valor redondeado, se ajusta solo `getNivelPorAvance` en T004).
- Diseño de referencia: el prototipo `docs/Gestion-Objetivos-VP-RRII-prototipo_v5/index.html` no tiene las columnas nuevas (A1 del plan); se dibujan como la columna Estado existente y los chips de estado de resultados clave de la 017 (`IniciativaResultadosClave.tsx`).

---

## Phase 1: Setup

**Purpose**: confirmar el punto de partida.

- [X] T001 Correr `npm run build` en la rama sin cambios y anotar el resultado. Si falla por una causa previa, detenerse e informar el comando, el error y el archivo antes de seguir.

---

## Phase 2: Foundational

Sin tareas: lo compartido entre US1 y US2 (estado, funciones de nivel, chip y textos) se crea en US1 y US2 lo reutiliza.

---

## Phase 3: User Story 1 - Cumplimiento en las tablas de objetivos (Priority: P1) 🎯 MVP

**Goal**: columnas "Resultado actual" y "Proyectado" en las tablas de objetivos que muestran Avance (variantes `palanca`, `delVp`, `todos`).

**Independent Test**: quickstart Q1, Q2, Q3, Q5 y Q6.

### Implementation for User Story 1

- [X] T002 [US1] Agregar en `src/webparts/objetivosVp/loc/en-us.js` y en el contrato `src/webparts/objetivosVp/loc/mystrings.d.ts` las claves `ResultadoClaveStatusNoKeyResult` = "Sin Resultado Clave" (junto a las demás `ResultadoClaveStatus*`), `ObjetivoColumnCurrentResult` = "Resultado actual" y `ObjetivoColumnProjected` = "Proyectado" (junto a las demás `ObjetivoColumn*`). No modificar "No cumple", "Mínimo", "Meta" ni "Máximo" (clarificación 2026-12-23). No reutilizar `ResultadoClaveColumnProjected` (otro concepto, D4).
- [X] T003 [US1] En `src/webparts/objetivosVp/components/Iniciativa/resultadoClaveUtils.ts`, agregar `SinResultadoClave` **al final** del enum `EstadoResultadoClave` (los valores numéricos de los demás no cambian) y el caso correspondiente en `getEstadoResultadoClaveLabel` que devuelve `strings.ResultadoClaveStatusNoKeyResult`. No tocar `getEstadoResultadoClaveChip`: su `default` ya devuelve `{ color: 'neutral' }` (D1). `getEstadoResultadoClave` no cambia y nunca devuelve el estado nuevo.
- [X] T004 [US1] En el mismo `resultadoClaveUtils.ts` (D2, D3, data-model.md):
  - Helper interno `getIniciativasVigentes(objetivoId, iniciativas)` con la regla actual "del objetivo y `Estado !== EstadoIniciativa.Cancelada`"; usarlo en `getAvanceObjetivoPorValor` sin cambiar su resultado.
  - Helper interno `tieneValor(resultado, getValor)`: el valor que devuelve `getValor` (`getValorActual` / `getValorProyectado`) no es `undefined` ni `null`.
  - Función interna `getNivelPorAvance(avance)`: compara `normalizeAvance(avance)` con `AVANCE_UMBRAL_AMARILLO`, `AVANCE_UMBRAL_VERDE` y `FULL_PERCENT`: "< 60 → `NoCumple`; < 80 → `Minimo`; < 100 → `Meta`; si no → `Maximo`". Sin constantes nuevas; no usar `APORTE_BASE_*` (otro concepto, R-02).
  - Exportar `getNivelIniciativa(resultados)`, `getNivelIniciativaProyectado(resultados)`, `getNivelObjetivo(objetivoId, iniciativas, resultados)` y `getNivelObjetivoProyectado(objetivoId, iniciativas, resultados)`, con las mismas firmas que `getAvance*` y tipo de retorno `EstadoResultadoClave`. Iniciativa: si ningún resultado `tieneValor` → `SinResultadoClave`; si no → `getNivelPorAvance(getAvanceIniciativa…)`. Objetivo: resultados clave de las iniciativas vigentes; si ninguno `tieneValor` (incluye "sin iniciativas vigentes") → `SinResultadoClave`; si no → `getNivelPorAvance(getAvanceObjetivo…)`. El cálculo de `getAvance*` no cambia (FR-012).
- [X] T005 [US1] Crear `src/webparts/objetivosVp/components/shared/NivelCumplimientoChip/NivelCumplimientoChip.tsx` (componente por defecto, props `{ estado: EstadoResultadoClave }`) que dibuja `Chip` de `core/ui/patterns` con `size="small"`, `clickable={false}`, `color` y `style` de `getEstadoResultadoClaveChip(estado)` y `label` de `getEstadoResultadoClaveLabel(estado)`, igual que `renderEstado` de `IniciativaResultadosClave.tsx`. Sin `.module.scss` (contracts/ui-contracts.md).
- [X] T006 [US1] En `src/webparts/objetivosVp/components/Objetivo/ObjetivosTable/ObjetivosTable.tsx` (componente `Table` del DS, `ITableColumn` con `render`):
  - Constante local `NIVEL_WIDTH = 128`.
  - Columnas `resultadoActual` (encabezado `strings.ObjetivoColumnCurrentResult`) y `proyectado` (encabezado `strings.ObjetivoColumnProjected`), ancho `NIVEL_WIDTH`. `render`: si `isVpRrii(row.objetivo.VP?.Title)`, `<NivelCumplimientoChip estado={getNivelObjetivo(row.objetivo.Id, iniciativas, resultados)} />` (o `getNivelObjetivoProyectado`); si no, `strings.AvanceNotApplicable`, como `renderAvance`.
  - Insertarlas inmediatamente después de `progressColumn` en las variantes `palanca`, `delVp` y `todos`. La variante `otrasVp` no cambia (FR-002).
- [X] T007 [US1] Correr `npm run build` sin errores. Escenarios Q1, Q2, Q3, Q5 y Q6 del quickstart a cargo del usuario en el sitio de desarrollo; si Q6 muestra desborde, detenerse y consultar antes de cambiar anchos de otras columnas (R1).

**Checkpoint**: las tablas de objetivos muestran los niveles; el resto de la aplicación no cambia.

---

## Phase 4: User Story 2 - Cumplimiento en el detalle del objetivo (Priority: P1)

**Goal**: las mismas columnas en la tabla de iniciativas del detalle del objetivo, después de Avance.

**Independent Test**: quickstart Q4 y Q5.

### Implementation for User Story 2

- [X] T008 [US2] En `src/webparts/objetivosVp/components/Iniciativa/IniciativasTable/IniciativasTable.tsx` (componente `Table` del DS):
  - Constante local `NIVEL_WIDTH = 128`.
  - Columnas `resultadoActual` y `proyectado` (encabezados `strings.ObjetivoColumnCurrentResult` y `strings.ObjetivoColumnProjected`). `render`: si `isRrii(row.iniciativa)`, `<NivelCumplimientoChip estado={getNivelIniciativa(…)} />` / `getNivelIniciativaProyectado(…)` con los resultados filtrados por `resultado.Iniciativa?.Id === row.iniciativa.Id` (mismo filtro que `renderAvance`); si no, `strings.AvanceNotApplicable`.
  - Insertarlas inmediatamente después de `progressColumn` solo en las dos ramas de `variant === 'objetivo'` (con peso: `…, progressColumn, resultadoActual, proyectado, weightColumn, statusColumn, actionsColumn`; sin peso: `…, progressColumn, resultadoActual, proyectado, statusColumn, actionsColumn`). La rama `bandeja` no cambia (FR-009).
- [X] T009 [US2] Correr `npm run build` sin errores. Escenarios Q4 y Q5 del quickstart a cargo del usuario.

**Checkpoint**: US1 y US2 funcionan.

---

## Phase 5: User Story 3 - Tope de 20 tareas (Priority: P2)

**Goal**: hasta 20 tareas no canceladas por iniciativa.

**Independent Test**: quickstart Q7.

### Implementation for User Story 3

- [X] T010 [US3] En `src/webparts/objetivosVp/components/Tarea/tareaUtils.ts`, cambiar `TAREAS_MAX_NO_CANCELADAS` de `10` a `20`. No tocar `TAREAS_PAGE_SIZE` de `tareaPaginado.ts` (FR-014). Los mensajes (`TareaLimitReached`, el de `IniciativaTareas.tsx`) ya toman el valor de la constante: no se modifican.
- [X] T011 [P] [US3] En `src/webparts/objetivosVp/components/ManualUsuario/manualContent.ts`, cambiar el callout "Importante — Tope de 10 tareas" (título y texto "10 tareas no canceladas") y la respuesta de la FAQ "¿Por qué el botón “Cargar tarea” está deshabilitado?" ("ya tiene 10 tareas") a 20.
- [X] T012 [P] [US3] En `manual/src/manual.html`, los mismos dos textos (callout "Tope de 10 tareas" y FAQ del botón deshabilitado) a 20. Regenerar `manual/Manual_de_Usuario_Objetivos_VP.html` con `node manual/build.mjs`.
- [X] T013 [US3] Correr `npm run build` sin errores. Escenario Q7 del quickstart a cargo del usuario.

**Checkpoint**: tope en 20; paginación sin cambios.

---

## Phase 6: User Story 4 - Quitar "¿Qué habilita?" (Priority: P2)

**Goal**: el campo no existe en la aplicación, el manual ni los scripts de Playwright.

**Independent Test**: quickstart Q8 y la búsqueda de T032.

### Implementation for User Story 4

Orden para que compile después de cada tarea: primero se quitan los usos (T014 a T016), después la propiedad de la entidad y el `select` (T017, T018) y al final los textos (T019).

- [X] T014 [US4] En `src/webparts/objetivosVp/components/Tarea/TareaForm/TareaForm.tsx`, quitar el estado `queHabilita`/`setQueHabilita`, la validación obligatoria `queHabilita` de `issues` (y la clave del tipo de issues si está declarada), la asignación `toSave.QueHabilita` al guardar y el `Multiline` del campo (label `strings.TareaEnables`, placeholder `strings.TareaEnablesPlaceholder`). El resto del formulario y su orden no cambian. Termina con `npm run build`.
- [X] T015 [P] [US4] En `src/webparts/objetivosVp/components/Tarea/TareaForm/TareaFormPanel.tsx`, quitar `QueHabilita: toSave.QueHabilita` del objeto que se guarda. Termina con `npm run build`.
- [X] T016 [P] [US4] En `src/webparts/objetivosVp/components/Tarea/TareaDetalle/TareaInfo/TareaInfo.tsx`, quitar el `Field` con `strings.TareaEnables`. Termina con `npm run build`.
- [X] T017 [US4] En `src/core/entities/Tarea.ts`, quitar `QueHabilita`: la lectura en `mapItem`, la escritura en `toListItem` y la propiedad pública. Depende de T014 a T016 (ya no quedan usos). Termina con `npm run build`.
- [X] T018 [US4] En `src/core/api/Tarea/TareaDataSource.ts`, quitar `'QueHabilita'` del `select`. Termina con `npm run build`.
- [X] T019 [US4] Quitar las claves `TareaEnables` y `TareaEnablesPlaceholder` de `src/webparts/objetivosVp/loc/en-us.js` y de `src/webparts/objetivosVp/loc/mystrings.d.ts`. Depende de T014 y T016 (ya no las usan). Termina con `npm run build`.
- [X] T020 [P] [US4] En `src/webparts/objetivosVp/components/ManualUsuario/manualContent.ts`, quitar "¿Qué habilita?" de la lista de "Información de la tarea" (… descripción y “¿Qué habilita?” → … y descripción) y de los pasos de carga de la tarea (… **Descripción** y **¿Qué habilita?** → … y **Descripción**), dejando la puntuación correcta.
- [X] T021 [P] [US4] En `manual/src/manual.html`, los mismos dos textos de T020. Regenerar `manual/Manual_de_Usuario_Objetivos_VP.html` con `node manual/build.mjs`.
- [X] T022 [P] [US4] En `tools/playwright/edit-data.mjs`, quitar `['¿Qué habilita?', c.habilita]` de `campos` de la tarea; en `tools/playwright/edit-data.json`, quitar la propiedad `"habilita"` de las filas de tarea con `id` 1, 8 y 9. No ejecutar los scripts.
- [X] T023 [US4] Crear `specs/018-mejoras-tareas-cumplimiento/cambios-especificacion-funcional.md` con el formato de `specs/015-ajustes-presupuesto/cambios-especificacion-funcional.md` ("Propuesta, sin aplicar"; v1.13 → v1.14): RF-12 (criterio "como máximo 10" → 20; campo "Descripción / qué habilita" → "Descripción"), tabla de entidades (Iniciativa: "hasta 10 tareas" → 20) y la descripción de las tablas de objetivos y de iniciativas del objetivo (columnas "Resultado actual" y "Proyectado", umbrales, "Sin Resultado Clave" y "No aplica"). No modificar `docs/especificacion-funcional.md`.
- [X] T024 [US4] Correr `npm run build` sin errores. Escenario Q8 del quickstart a cargo del usuario.

**Checkpoint**: la aplicación no lee ni escribe `QueHabilita`.

---

## Phase 7: User Story 5 - Eliminar los mocks de entidades (Priority: P3)

**Goal**: la aplicación usa siempre las listas reales; se conserva la base de la plantilla.

**Independent Test**: quickstart Q9 y la búsqueda de T033.

### Implementation for User Story 5

- [X] T025 [US5] Ajustar los hooks a `useDatasource<X>(new XDataSource())` y quitar el import del mock en: `src/core/api/Area/useAreaDataSource.ts`, `ComentarioIniciativa/useComentarioIniciativaDataSource.ts`, `ComentarioResultadoClave/useComentarioResultadoClaveDataSource.ts`, `ComentarioResultadoClave/useItemComentarioResultadoClaveDataSource.ts`, `Departamento/useDepartamentoDataSource.ts`, `Gerencia/useGerenciaDataSource.ts`, `Iniciativa/useIniciativaDataSource.ts`, `Objetivo/useObjetivoDataSource.ts`, `Palanca/usePalancaDataSource.ts`, `ResultadoClave/useResultadoClaveDataSource.ts`, `ResultadoClave/useItemResultadoClaveDataSource.ts`, `Usuario/useUsuarioDataSource.ts` y `Vicepresidencia/useVicepresidenciaDataSource.ts` (todos bajo `src/core/api/`).
- [X] T026 [P] [US5] En `src/core/api/ComentarioIniciativa/useComentariosIniciativa.ts` y `src/core/api/ComentarioResultadoClave/useComentariosResultadoClave.ts`, usar siempre el datasource real (quitar la elección con `Environment.type` y el mock); quitar los imports que queden sin uso (`Environment`, `EnvironmentType`, `stringIsNullOrEmpty`).
- [X] T027 [P] [US5] Ídem T026 en `src/core/api/Usuario/useCurrentRol.ts` y `src/core/api/Usuario/useCurrentUser.ts`.
- [X] T028 [P] [US5] En `src/core/api/UbicacionEstrategia/useUbicacionEstrategia.ts`, eliminar `selectDatasource` e instanciar directamente `new IniciativaDataSource()`, `new ObjetivoDataSource()` y `new PalancaDataSource()` en cada llamada; quitar los imports de los mocks y los que queden sin uso.
- [X] T029 [US5] Eliminar los 13 archivos: `src/core/api/Area/AreaMock.ts`, `ComentarioIniciativa/ComentarioIniciativaMock.ts`, `ComentarioResultadoClave/ComentarioResultadoClaveMock.ts`, `Departamento/DepartamentoMock.ts`, `Gerencia/GerenciaMock.ts`, `Iniciativa/IniciativaMock.ts`, `Objetivo/ObjetivoMock.ts`, `Palanca/PalancaMock.ts`, `ResultadoClave/ResultadoClaveMock.ts`, `Usuario/UsuarioMock.ts`, `Usuario/GrupoRolMock.ts`, `Usuario/UsuarioRolServiceMock.ts` y `Vicepresidencia/VicepresidenciaMock.ts`. No eliminar `src/core/api/ItemMock.ts`.
- [X] T030 [US5] Correr `npm run build` sin errores. Escenario Q9 del quickstart a cargo del usuario.

**Checkpoint**: sin mocks de entidades; todo compila.

---

## Phase 8: Verificación final

**Purpose**: confirmar que no quedan rastros y que la documentación está completa.

- [X] T031 Agregar en `docs/plantilla-cambios.md` las filas de la 018 (fecha 2026-12-23 o la de implementación, feature `018-mejoras-tareas-cumplimiento`): `src/core/entities/Tarea.ts` y `src/core/api/Tarea/TareaDataSource.ts` quitan `QueHabilita` (reemplaza lo agregado en la 007); los 13 `*Mock.ts` eliminados y los hooks de T025 a T028 que usan siempre el datasource real (reemplaza las filas de mocks de la 007 y aplica la constitución v0.5.0).
- [X] T032 Buscar `QueHabilita`, `TareaEnables` y `Qué habilita` en `src`, `tools` (sin `node_modules`) y `manual`: cero resultados. Las specs históricas y `docs/plantilla-cambios.md` pueden seguir mencionándolo.
- [X] T033 Confirmar que en `src/core/api` el único `*Mock.ts` es `ItemMock.ts` y que no hay imports a los mocks eliminados en `src`.
- [X] T034 Correr `npm run build` y `npx heft test --clean` sin errores; informar comando y resultado de cada uno.
- [X] T035 Revisar que `docs/plantilla-cambios.md` tenga las filas de T031 y que `specs/018-mejoras-tareas-cumplimiento/cambios-especificacion-funcional.md` cubra RF-12, la tabla de entidades y las columnas nuevas (T023).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (T001)**: primero.
- **US1 (T002–T007)**: después de T001. T002 → T003 → T004 → T005 → T006 → T007.
- **US2 (T008–T009)**: depende de US1 (usa `getNivelIniciativa*`, `NivelCumplimientoChip` y los textos).
- **US3 (T010–T013)**: independiente de US1/US2; se hace después por orden de prioridad.
- **US4 (T014–T024)**: independiente; T014–T016 (usos) antes de T017–T018 (entidad y `select`); T019 después de T014 y T016 (dejan de usar las claves).
- **US5 (T025–T030)**: independiente; T025–T028 antes de T029 (borrar los mocks con consumidores rompe la compilación).
- **Verificación (T031–T035)**: al final.

### Parallel Opportunities

- US3: T011 y T012.
- US4: T015 y T016 (en paralelo con T014); T020, T021 y T022 (archivos distintos, en cualquier momento de la fase).
- US5: T026, T027 y T028.

---

## Parallel Example: User Story 4

```bash
Task: "Quitar QueHabilita del objeto guardado en TareaFormPanel.tsx"      # T015
Task: "Quitar el Field de TareaInfo.tsx"                                  # T016
Task: "Quitar ¿Qué habilita? de manualContent.ts"                          # T020
Task: "Quitar ¿Qué habilita? de manual/src/manual.html y regenerar"        # T021
Task: "Quitar habilita de tools/playwright/edit-data.mjs y edit-data.json" # T022
```

---

## Implementation Strategy

### MVP First

1. T001.
2. US1 (T002–T007): niveles en las tablas de objetivos.
3. Validar con el quickstart antes de seguir.

### Incremental Delivery

US1 → US2 → US3 → US4 → US5, cada una cerrando con `npm run build`. Al final, Phase 8.

---

## Notes

- No hay tareas de borrado de la columna `QueHabilita` en SharePoint ni de despliegue: las hace el usuario (V1 del plan), en cada ambiente después de desplegar la versión nueva.
- La recaptura de imágenes del manual que muestren "¿Qué habilita?" queda a cargo del usuario (V2 del plan).
