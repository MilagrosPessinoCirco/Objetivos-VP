# Prompts de Spec Kit · 018-mejoras-tareas-cumplimiento

Rama: `018-mejoras-tareas-cumplimiento`, creada desde `origin/ajustes-visuales`, que incluye la 017.
Directorio de la feature: `specs/018-mejoras-tareas-cumplimiento`.

Orden de ejecución:

| Paso | Comando | Obligatorio |
|---|---|---|
| 0 | `/speckit-constitution` | Sí, antes del specify: habilita el borrado de mocks. |
| 1 | `/speckit-specify` | Sí |
| 2 | `/speckit-clarify` | Opcional |
| 3 | `/speckit-plan` | Sí |
| 4 | `/speckit-tasks` | Sí |
| 5 | `/speckit-analyze` | Opcional |
| 6 | `/speckit-implement` | Sí |
| 7 | Checklist manual en SharePoint | Sí, la hacés vos, fuera de Spec Kit |

Pegá cada prompt después del comando. Antes de pasar al paso siguiente, revisá lo que indica cada nota.

---

## 0 · `/speckit-constitution`

```text
Enmendá el principio III "Datos desacoplados" de .specify/memory/constitution.md.

Hoy dice: "Cada servicio DEBE tener una implementación mock, para poder construir pantallas sin depender de las listas ni del tenant."

Reemplazalo por esta regla:
- Durante la etapa de pruebas de una funcionalidad, un servicio PUEDE tener una implementación mock para construir pantallas sin depender de las listas ni del tenant.
- Una vez que la funcionalidad está validada contra la lista real de SharePoint, su mock DEBE eliminarse (el archivo *Mock.ts y su uso en los hooks use*DataSource / useItem*DataSource y en los hooks de lectura que elijan entre mock y datasource real). Los mocks que ya no se usan ocupan espacio y no se conservan.
- La base de la plantilla (src/core/api/ItemMock.ts y el parámetro opcional entityMock de useDatasource) se mantiene, para que una feature nueva pueda usar mocks durante sus pruebas.

El resto de los principios no cambia. Hacé el bump de versión que corresponda (cambio de un principio existente), actualizá la fecha de enmienda y el Sync Impact Report, y revisá si alguna plantilla de .specify/templates o algún skill (por ejemplo .claude/skills/data-source) depende de la regla anterior. Informalo y no los modifiques sin consultarme.
```

> Revisá que la nueva redacción del principio III quede como querés y que el reporte no proponga cambios en otras plantillas sin preguntarte.

---

## 1 · `/speckit-specify`

```text
SPECIFY_FEATURE_DIRECTORY=specs/018-mejoras-tareas-cumplimiento
Ya estoy en la rama 018-mejoras-tareas-cumplimiento: no crees otra rama. Usá exactamente ese directorio (la numeración secuencial daría 016 y no corresponde).

Contexto: los usuarios pidieron por mail mejoras sobre el cumplimiento escalonado de resultados clave (feature 017, ya incluida en esta rama). Esta feature junta cinco cambios. La referencia visual es el prototipo de docs/; las reglas salen de este pedido.

US1 (P1) · Cumplimiento en las tablas de objetivos de la galería de palancas
- En las tablas de objetivos que muestran la columna Avance se agregan dos columnas: "Resultado actual" y "Proyectado". Son las pestañas "Todos los objetivos" y "Objetivos de la VP RRII", la tabla de objetivos que se despliega dentro de cada palanca y la del detalle de la palanca.
- No se agregan en "Objetivos de otras VP", que no muestra Avance.
- "Resultado actual" muestra el nivel de cumplimiento del objetivo calculado sobre su Avance actual. "Proyectado" muestra el mismo nivel, calculado sobre su avance proyectado (con los valores proyectados de los resultados clave).
- Niveles por umbral sobre el porcentaje: menos de 60 es "No cumple"; de 60 a menos de 80, "Mínimo"; de 80 a menos de 100, "Meta"; 100, "Máximo". Se usan los mismos textos y colores de chip que ya tienen los estados de los resultados clave.
- Si el objetivo no tiene iniciativas vigentes, o ninguno de sus resultados clave tiene valor cargado (actual o proyectado, según la columna), se muestra "Sin Resultado Clave" en lugar de "No cumple".
- En "Todos los objetivos", las filas de objetivos de otras VP muestran "No aplica" en las dos columnas, igual que en Avance.

US2 (P1) · Cumplimiento en el detalle del objetivo
- En la tabla de iniciativas del detalle del objetivo se agregan las columnas "Resultado actual" y "Proyectado", al lado de Avance.
- Siguen las mismas reglas de US1, aplicadas a la iniciativa: el nivel sale del avance actual y del proyectado de la iniciativa. Muestra "Sin Resultado Clave" si la iniciativa no tiene resultados clave con valor cargado.
- No se agregan en la bandeja de iniciativas.

US3 (P2) · Tope de tareas por iniciativa
- El máximo de tareas no canceladas por iniciativa pasa de 10 a 20. El botón "Cargar tarea" y la validación al guardar usan el nuevo tope, con el mensaje existente.
- La paginación de la lista de tareas (10 por página) no cambia.
- El manual de usuario se actualiza al nuevo tope.

US4 (P2) · Quitar el campo "¿Qué habilita?" de las tareas
- El campo desaparece del formulario de alta y edición (hoy es obligatorio) y del detalle de la tarea.
- La aplicación deja de leerlo y de escribirlo en la lista Tarea. No queda ningún rastro en el código: entidad, datasource, formularios, detalle, textos de localización (incluido el placeholder), manual de usuario y scripts de tools/playwright.
- Los datos históricos de la columna no se migran ni se muestran.
- El borrado de la columna QueHabilita en las listas de dev, test y prod queda fuera de esta feature: lo hago yo a mano, después de desplegar la versión nueva en cada ambiente.
- La especificación funcional de docs/ no se edita: se deja una propuesta de cambio en specs/018-mejoras-tareas-cumplimiento/cambios-especificacion-funcional.md, como en la 013 y la 015.

US5 (P3) · Eliminar los mocks de entidades
- La etapa de pruebas terminó: se eliminan todos los *Mock.ts de entidades de src/core/api y su uso. Los hooks use*DataSource / useItem*DataSource y los hooks de lectura usan siempre el datasource real.
- Se mantienen src/core/api/ItemMock.ts y el parámetro opcional entityMock de useDatasource (base de la plantilla), según la enmienda del principio III.
- Consecuencia aceptada: el workbench local sin SharePoint deja de tener datos y desaparece el modo de prueba de rol por localStorage.

Fuera de alcance: la bandeja de iniciativas, "Objetivos de otras VP", la paginación de tareas, ItemMock y useDatasource, las specs históricas (001 a 015), el borrado de columnas en SharePoint y cualquier despliegue.
```

> Revisá que el spec no haya inventado reglas. Por ejemplo, el nivel con avance exacto en 60, 80 o 100 tiene que respetar los "menos de" del prompt, y no se agregan columnas en otras vistas. Si quedó algún `[NEEDS CLARIFICATION]`, corré el paso 2.

---

## 2 · `/speckit-clarify` (opcional)

```text
Revisá solo los puntos marcados como [NEEDS CLARIFICATION] y las ambigüedades que cambien el comportamiento de las columnas "Resultado actual" y "Proyectado" o de la eliminación de "¿Qué habilita?". No vuelvas a preguntar lo que el spec ya define (umbrales, "Sin Resultado Clave", vistas incluidas, tope de 20, mocks que se mantienen).
```

---

## 3 · `/speckit-plan`

```text
Armá el plan respetando el código existente:

Cumplimiento (US1, US2)
- Reutilizá src/webparts/objetivosVp/components/Iniciativa/resultadoClaveUtils.ts: EstadoResultadoClave, getEstadoResultadoClaveLabel, getEstadoResultadoClaveChip, getAvanceIniciativa / getAvanceIniciativaProyectado y getAvanceObjetivo / getAvanceObjetivoProyectado. La función que pasa un porcentaje a nivel por umbral va en ese mismo archivo y reutiliza las constantes de 60 / 80 / 100 que ya existen; no dupliques umbrales.
- "Sin Resultado Clave" es un estado más, distinto de "Sin dato". Definí cómo se detecta "ningún resultado clave con valor" para la iniciativa y para el objetivo sin cambiar el cálculo del Avance actual.
- Tablas: src/webparts/objetivosVp/components/Objetivo/ObjetivosTable/ObjetivosTable.tsx (variantes palanca, delVp y todos; no otrasVp; respetá isVpRrii para "No aplica") y src/webparts/objetivosVp/components/Iniciativa/IniciativasTable/IniciativasTable.tsx (solo la variante objetivo). Verificá los anchos de columna con la tabla del DS.
- Usá Table y Chip del Design System según docs/design-system-catalog.md. Textos nuevos en src/webparts/objetivosVp/loc/en-us.js y mystrings.d.ts.

Tope de tareas (US3)
- TAREAS_MAX_NO_CANCELADAS en src/webparts/objetivosVp/components/Tarea/tareaUtils.ts. TAREAS_PAGE_SIZE de tareaPaginado.ts no se toca. Manual: src/webparts/objetivosVp/components/ManualUsuario/manualContent.ts y manual/src/manual.html (y el HTML generado en manual/, con manual/build.mjs si corresponde).

"¿Qué habilita?" (US4)
- Rastros conocidos de QueHabilita / TareaEnables / TareaEnablesPlaceholder: src/core/entities/Tarea.ts, src/core/api/Tarea/TareaDataSource.ts, TareaForm.tsx, TareaFormPanel.tsx, TareaInfo.tsx, loc/en-us.js, loc/mystrings.d.ts, manualContent.ts, manual/*.html, tools/playwright/edit-data.json y edit-data.mjs. Confirmalos con una búsqueda antes de planificar.
- validarHabilitacion de PresupuestoService NO tiene relación con este campo y no se toca.
- Propuesta de cambio de la especificación funcional en specs/018-mejoras-tareas-cumplimiento/cambios-especificacion-funcional.md (mismo formato que la 015).

Mocks (US5)
- Archivos a eliminar: Area, ComentarioIniciativa, ComentarioResultadoClave, Departamento, Gerencia, Iniciativa, Objetivo, Palanca, ResultadoClave y Vicepresidencia (*Mock.ts), y en Usuario: UsuarioMock, GrupoRolMock y UsuarioRolServiceMock.
- Consumidores a ajustar: los use*DataSource.ts y useItem*DataSource.ts, useComentariosIniciativa, useComentariosResultadoClave, useUbicacionEstrategia, useCurrentRol y useCurrentUser (hoy eligen entre mock y real con Environment.type). Revisá también los tests (*.test.ts) y el index de src/core/api.
- No toques ItemMock.ts, useItemDatasource ni useDatasource.

Transversal
- Registrá cada cambio en src/core fuera de src/core/ui como fila en docs/plantilla-cambios.md con feature 018-mejoras-tareas-cumplimiento.
- Validación con los scripts reales: npm run build (corre lint + heft build --clean) y npx heft test --clean.
```

> Revisá que el plan no proponga tocar `src/core/ui`, `ItemMock`, `useDatasource` ni la paginación, y que no aparezcan dependencias nuevas.

---

## 4 · `/speckit-tasks`

```text
Generá las tareas agrupadas por historia, en orden US1 → US2 → US3 → US4 → US5, de modo que cada historia quede compilando antes de la siguiente. Cada tarea debe citar el archivo, el componente del Design System y la sección del prototipo cuando aplique.

Agregá una fase final de verificación con estas tareas:
- Buscar QueHabilita, TareaEnables y "¿Qué habilita?" en src, tools y manual: cero resultados (las specs históricas y docs/plantilla-cambios.md pueden seguir mencionándolo).
- Confirmar que no queda ningún *Mock.ts de entidad en src/core/api (solo ItemMock.ts) ni imports a ellos.
- npm run build y npx heft test --clean sin errores.
- Filas nuevas en docs/plantilla-cambios.md y cambios-especificacion-funcional.md completos.

No incluyas tareas de borrado de columnas en SharePoint ni de despliegue.
```

---

## 5 · `/speckit-analyze` (opcional)

```text
Verificá la consistencia entre spec.md, plan.md y tasks.md de specs/018-mejoras-tareas-cumplimiento y contra la constitución enmendada. Prestá atención a: umbrales y casos borde (60, 80, 100, "Sin Resultado Clave", "No aplica"), vistas incluidas y excluidas, rastros de QueHabilita sin tarea asignada y consumidores de mocks sin ajustar.
```

---

## 6 · `/speckit-implement`

```text
Implementá specs/018-mejoras-tareas-cumplimiento/tasks.md en el orden indicado, una tarea por vez. Al cerrar cada historia corré npm run build; al final, también npx heft test --clean. No toques src/core/ui, ItemMock.ts ni useDatasource. No borres columnas ni datos de SharePoint ni despliegues nada. Si una tarea no puede cumplirse como está escrita, detenete y explicá por qué.
```

---

## 7 · Checklist manual posterior (sin Claude)

Borrado de la columna `QueHabilita` de la lista **Tarea**. Va por ambiente y en este orden:

1. Despliegue en **dev** de la versión con la 018 → probar alta, edición y detalle de tareas → borrar la columna en dev.
2. Despliegue en **test** → probar → borrar la columna en test.
3. Despliegue en **prod** → probar → borrar la columna en prod.

No borres la columna antes de desplegar en ese ambiente. La versión anterior pide `QueHabilita` en el `select` de `TareaDataSource`, y si la columna ya no existe, la lectura de tareas falla.
