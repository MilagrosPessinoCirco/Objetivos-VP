# Feature Specification: Mejoras de tareas y cumplimiento

**Feature Branch**: `018-mejoras-tareas-cumplimiento`

**Created**: 2026-12-23

**Status**: Draft

**Input**: User description: "Mejoras pedidas por mail por los usuarios sobre el cumplimiento escalonado de resultados clave (feature 017): columnas 'Resultado actual' y 'Proyectado' en las tablas de objetivos de la galería de palancas y en la tabla de iniciativas del detalle del objetivo; tope de tareas por iniciativa de 10 a 20; quitar el campo '¿Qué habilita?' de las tareas; eliminar los mocks de entidades una vez terminada la etapa de pruebas."

**Fuente vigente**: el pedido de los usuarios (mail con los puntos 2 y 3 sobre cumplimiento) y las decisiones de este documento. Donde difiera de features anteriores o de la especificación funcional, manda este documento.

**Diseño de referencia**: el prototipo (`docs/Gestion-Objetivos-VP-RRII-prototipo_v5/index.html`) y lo ya implementado en las features 003, 004, 007 y 017. El prototipo no tiene las columnas nuevas: se agregan con el mismo aspecto que las columnas de estado existentes (chip) y con los textos y colores de los estados de resultados clave de la 017.

**Modifica**: la 003 (tablas de objetivos), la sección "Información del objetivo" de su detalle, la 004 (tabla de iniciativas del detalle del objetivo y filtros de la bandeja de iniciativas), la 006 y la 008 (texto "—" en lugar de "No aplica" para otras VP), la 007 (tope de tareas, campo "¿Qué habilita?" y filtros de la bandeja de tareas), la 008 (filtro VP en el panel "Filtros" de palancas y objetivos; amplía sus FR-002 y FR-005) y el principio III de la constitución, ya enmendado a v0.5.0 (mocks). Todo lo que esta spec no cambia sigue rigiendo como lo definen esas features.

## Clarifications

### Session 2026-12-23

- Q: En las columnas "Resultado actual" y "Proyectado", ¿el segundo nivel dice "Mínimo" o "Cumple Mínimo" (como en el mail)? → A: "Mínimo", igual que los resultados clave; no se cambia ningún texto existente.

### Session 2026-12-28

- Q: ¿Qué muestran Avance, "Resultado actual" y "Proyectado" para un objetivo de otra VP? → A: "—" en lugar de "No aplica", igual que Palanca y Peso. Reemplaza en ese punto a la 006 y la 008, también en la bandeja de iniciativas.
- Q: ¿Se puede filtrar por VP en la vista de palancas y objetivos? → A: Sí, se agrega el filtro VP al panel "Filtros" (US6).

### Session 2026-12-29

- Q: ¿El detalle del objetivo muestra su propio nivel de cumplimiento? → A: Sí, en "Información del objetivo", con el mismo dato que las tablas de objetivos. Las etiquetas son "Resultado actual" y "Resultado proyectado"; la columna de las tablas sigue siendo "Proyectado".
- Q: ¿El filtro VP está solo en palancas y objetivos? → A: No, también en las bandejas de iniciativas y de tareas. La VP es la del objetivo al que pertenecen.
- Q: "Mínimo" y "Meta" se ven del mismo color. ¿Se corrige el chip del Design System? → A: Sí. "Meta" es amarillo, como ya lo definía la 006 (FR-027); se autoriza el cambio en `src/core/ui`.

## Qué cambia

| # | Antes | Ahora (018) |
|---|-------|-------------|
| 1 | Las tablas de objetivos muestran solo el Avance en porcentaje. | También muestran "Resultado actual" y "Proyectado" con el nivel de cumplimiento (No cumple, Mínimo, Meta, Máximo o Sin Resultado Clave). |
| 2 | La tabla de iniciativas del detalle del objetivo muestra solo el Avance en porcentaje. | También muestra "Resultado actual" y "Proyectado", al lado de Avance. |
| 3 | Una iniciativa admite hasta 10 tareas no canceladas. | Admite hasta 20. |
| 4 | La tarea tiene el campo obligatorio "¿Qué habilita?". | El campo no existe en la aplicación. |
| 5 | Cada entidad tiene una implementación de prueba (mock) que se usa fuera de SharePoint. | Las implementaciones de prueba de las entidades se eliminan; la aplicación siempre usa las listas reales. |
| 6 | El panel "Filtros" de palancas y objetivos tiene Palanca, Departamento, Gerencia, Estado y Año. | Suma VP, como primer campo. |
| 7 | Para otras VP, la columna Avance muestra "No aplica". | Muestra "—". |
| 8 | "Información del objetivo" no muestra el nivel de cumplimiento. | Muestra "Resultado actual" y "Resultado proyectado". |
| 9 | Los paneles "Filtros" de las bandejas de iniciativas y de tareas no tienen VP. | Suman VP, como primer campo. |
| 10 | El chip "Meta" se ve naranja, igual que "Mínimo". | Se ve amarillo. |

## Modelo del nivel de cumplimiento

- El **nivel** se obtiene a partir de un porcentaje de avance, con estos umbrales:
  - menos de 60 → **No cumple**
  - 60 a menos de 80 → **Mínimo**
  - 80 a menos de 100 → **Meta**
  - 100 → **Máximo**
- **Resultado actual** usa el Avance actual (el que ya muestra la columna Avance, calculado con los valores actuales de los resultados clave).
- **Proyectado** usa el avance proyectado, calculado de la misma forma pero con los valores proyectados de los resultados clave.
- **Sin Resultado Clave**: se muestra en lugar del nivel cuando no hay ningún resultado clave con valor cargado para esa columna (valor actual para "Resultado actual", valor proyectado para "Proyectado"). Para un objetivo, también cuando no tiene iniciativas vigentes (no canceladas).
- Los textos y colores de chip de No cumple, Mínimo, Meta y Máximo son los mismos que ya usan los estados de los resultados clave (017).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver el cumplimiento en las tablas de objetivos (Priority: P1)

Quien recorre la galería de palancas ve, en cada tabla de objetivos que muestra Avance, dos columnas nuevas: "Resultado actual" y "Proyectado". Así sabe de un vistazo si cada objetivo está en No cumple, Mínimo, Meta o Máximo hoy y cómo se proyecta, no solo si está en curso.

Aplica a: las pestañas "Todos los objetivos" y "Objetivos de la VP RRII", la tabla de objetivos que se despliega dentro de cada palanca y la tabla de objetivos del detalle de la palanca. No aplica a "Objetivos de otras VP".

**Why this priority**: Es el punto 2 del mail de los usuarios. Da la información de cumplimiento en la vista donde se recorren todos los objetivos.

**Independent Test**: Con un objetivo de la VP RRII cuyo Avance actual es 70 % y su proyectado 85 %, abrir "Todos los objetivos" y comprobar que "Resultado actual" muestra "Mínimo" y "Proyectado" muestra "Meta".

**Acceptance Scenarios**:

1. **Given** la pestaña "Todos los objetivos", "Objetivos de la VP RRII", la tabla desplegada dentro de una palanca o el detalle de una palanca, **When** se observa la tabla, **Then** aparecen las columnas "Resultado actual" y "Proyectado".
2. **Given** la pestaña "Objetivos de otras VP", **When** se observa la tabla, **Then** no aparecen las columnas nuevas.
3. **Given** un objetivo con Avance actual de 59 %, **When** se observa su fila, **Then** "Resultado actual" muestra "No cumple".
4. **Given** un objetivo con Avance actual de exactamente 60 %, 80 % o 100 %, **When** se observa su fila, **Then** "Resultado actual" muestra "Mínimo", "Meta" o "Máximo" respectivamente.
5. **Given** un objetivo con avance proyectado de 85 %, **When** se observa su fila, **Then** "Proyectado" muestra "Meta".
6. **Given** un objetivo sin iniciativas vigentes, **When** se observa su fila, **Then** las dos columnas muestran "Sin Resultado Clave".
7. **Given** un objetivo cuyos resultados clave no tienen ningún valor actual cargado, pero sí valores proyectados, **When** se observa su fila, **Then** "Resultado actual" muestra "Sin Resultado Clave" y "Proyectado" muestra el nivel que corresponde al avance proyectado.
8. **Given** "Todos los objetivos" con un objetivo de otra VP, **When** se observa su fila, **Then** las dos columnas muestran "—", igual que Avance.
9. **Given** cualquier nivel mostrado, **When** se compara con el estado de un resultado clave del mismo nivel, **Then** el texto y el color del chip son los mismos.

---

### User Story 2 - Ver el cumplimiento de las iniciativas en el detalle del objetivo (Priority: P1)

Quien abre el detalle de un objetivo ve, en la tabla de iniciativas, las columnas "Resultado actual" y "Proyectado" al lado de Avance, con el nivel de cumplimiento de cada iniciativa. En "Información del objetivo" ve además el nivel del propio objetivo, actual y proyectado.

**Why this priority**: Es el punto 3 del mail. Completa la información del objetivo con el cumplimiento de cada iniciativa.

**Independent Test**: Con una iniciativa de avance actual 100 % y proyectado 50 %, abrir el detalle de su objetivo y comprobar que "Resultado actual" muestra "Máximo" y "Proyectado" muestra "No cumple".

**Acceptance Scenarios**:

1. **Given** el detalle de un objetivo de la VP RRII con iniciativas, **When** se observa la tabla de iniciativas, **Then** aparecen las columnas "Resultado actual" y "Proyectado" a continuación de Avance.
2. **Given** una iniciativa con avance actual de 80 % y proyectado de 79 %, **When** se observa su fila, **Then** "Resultado actual" muestra "Meta" y "Proyectado" muestra "Mínimo".
3. **Given** una iniciativa sin resultados clave, o con resultados clave sin ningún valor cargado, **When** se observa su fila, **Then** las dos columnas muestran "Sin Resultado Clave".
4. **Given** una iniciativa con valores actuales pero sin ningún valor proyectado, **When** se observa su fila, **Then** "Resultado actual" muestra su nivel y "Proyectado" muestra "Sin Resultado Clave".
5. **Given** el detalle de un objetivo de otra VP, **When** se observa la tabla de iniciativas, **Then** las dos columnas muestran "—", igual que Avance.
6. **Given** la bandeja de iniciativas, **When** se observa la tabla, **Then** no aparecen las columnas nuevas.
7. **Given** el detalle de un objetivo de la VP RRII, **When** se observa "Información del objetivo", **Then** aparecen "Resultado actual" y "Resultado proyectado" a continuación de "Palanca estratégica", con los mismos niveles que su fila en "Todos los objetivos".
8. **Given** el detalle de un objetivo de otra VP, **When** se observa "Información del objetivo", **Then** no aparecen esos dos datos.

---

### User Story 3 - Cargar hasta 20 tareas por iniciativa (Priority: P2)

Quien carga tareas puede tener hasta 20 tareas no canceladas en una iniciativa, en lugar de 10.

**Why this priority**: Tarjeta del tablero pedida por los usuarios; destraba iniciativas que ya llegan al tope actual.

**Independent Test**: En una iniciativa con 10 tareas no canceladas, cargar la tarea 11 (se acepta); con 20 tareas no canceladas, el botón "Cargar tarea" queda deshabilitado.

**Acceptance Scenarios**:

1. **Given** una iniciativa con 10 a 19 tareas no canceladas, **When** se carga una tarea nueva, **Then** se guarda.
2. **Given** una iniciativa con 20 tareas no canceladas, **When** se observa el detalle, **Then** el botón "Cargar tarea" está deshabilitado, y el mensaje existente indica el tope de 20.
3. **Given** una iniciativa que llega a 20 tareas mientras otra persona tiene abierto el formulario, **When** esa persona intenta guardar una tarea nueva, **Then** no se guarda y se muestra el mensaje existente con el tope de 20.
4. **Given** una iniciativa con 20 tareas no canceladas de las cuales se cancela una, **When** se observa el detalle, **Then** el botón "Cargar tarea" vuelve a habilitarse.
5. **Given** la lista de tareas de una iniciativa con más de 10 tareas, **When** se observa, **Then** sigue paginada de a 10.
6. **Given** el manual de usuario, **When** se busca el tope de tareas, **Then** indica 20.

---

### User Story 4 - Cargar y ver tareas sin "¿Qué habilita?" (Priority: P2)

Quien carga o consulta una tarea ya no ve el campo "¿Qué habilita?": no aparece en el formulario de alta ni de edición, ni en el detalle. La aplicación deja de leer y escribir ese dato.

**Why this priority**: Tarjeta del tablero pedida por los usuarios. Es requisito previo para que se pueda borrar la columna de las listas en cada ambiente.

**Independent Test**: Dar de alta una tarea sin ver ni completar "¿Qué habilita?" y guardarla; abrir su detalle y comprobar que el campo no aparece; abrir una tarea antigua que tenía el dato cargado y comprobar que tampoco aparece.

**Acceptance Scenarios**:

1. **Given** el formulario de alta de una tarea, **When** se observa, **Then** no aparece "¿Qué habilita?" y la tarea se guarda sin ese dato.
2. **Given** el formulario de edición de una tarea antigua con "¿Qué habilita?" cargado, **When** se observa y se guarda, **Then** el campo no aparece y el guardado no lo exige ni lo modifica.
3. **Given** el detalle de cualquier tarea, **When** se observa, **Then** no aparece "¿Qué habilita?".
4. **Given** el manual de usuario, **When** se busca "¿Qué habilita?", **Then** no aparece.
5. **Given** la versión nueva desplegada en un ambiente, **When** se borra la columna de la lista Tarea de ese ambiente, **Then** alta, edición, detalle y listados de tareas siguen funcionando.

---

### User Story 5 - Usar siempre las listas reales (Priority: P3)

Terminada la etapa de pruebas, la aplicación deja de tener implementaciones de prueba (mocks) por entidad: todas las lecturas y escrituras van contra las listas reales de SharePoint.

**Why this priority**: Pedido del responsable del proyecto. No cambia lo que ve el usuario en SharePoint; quita código que ya no se usa y ocupa espacio, según el principio III enmendado.

**Independent Test**: Recorrer en el sitio de desarrollo la home, la galería de palancas, el detalle de palanca, objetivo, iniciativa y tarea, y la administración de usuarios, y comprobar que todo carga y guarda igual que antes; comprobar que el proyecto ya no contiene implementaciones de prueba de entidades.

**Acceptance Scenarios**:

1. **Given** la aplicación en SharePoint, **When** se recorren todas las pantallas, **Then** cargan y guardan los datos igual que antes del cambio.
2. **Given** el proyecto, **When** se buscan implementaciones de prueba de entidades, **Then** no queda ninguna, salvo la base genérica que trae la plantilla.
3. **Given** la aplicación abierta fuera de SharePoint (workbench local), **When** se abre una pantalla, **Then** no muestra datos de prueba (consecuencia aceptada).

---

### User Story 6 - Filtrar por VP (Priority: P2)

Quien recorre la vista de palancas y objetivos puede acotar lo que ve a los objetivos de una VP desde el panel "Filtros". En las bandejas de iniciativas y de tareas puede hacer lo mismo con las iniciativas y las tareas de los objetivos de esa VP.

**Why this priority**: "Todos los objetivos" y "Objetivos de otras VP" reúnen objetivos de varias VP y no había forma de ver los de una sola.

**Independent Test**: Con objetivos de la VP RRII y de otras VP cargados, elegir una VP en el panel, aplicar y comprobar en cada solapa que solo quedan los objetivos de esa VP.

**Acceptance Scenarios**:

1. **Given** la vista de palancas y objetivos, **When** se abre "Filtros", **Then** el primer campo es VP, antes de Palanca, con "Todas" y las VP del maestro.
2. **Given** "Todos los objetivos" u "Objetivos de otras VP" y una VP elegida, **When** se aplica, **Then** la grilla muestra solo los objetivos de esa VP.
3. **Given** "Todas las palancas" y la VP RRII elegida, **When** se aplica, **Then** cada palanca muestra solo sus objetivos de esa VP y las que quedan sin objetivos se ocultan.
4. **Given** una VP aplicada, **When** se cambia de solapa o se busca, **Then** el filtro se mantiene y se combina con la búsqueda y los demás filtros.
5. **Given** una VP aplicada, **When** se usa "Limpiar", **Then** se quita junto con los demás filtros.
6. **Given** la bandeja de iniciativas o la de tareas, **When** se abre "Filtros", **Then** el primer campo es VP, antes de Departamento, con "Todas" y las VP del maestro.
7. **Given** la bandeja de iniciativas y una VP elegida, **When** se aplica, **Then** quedan solo las iniciativas de objetivos de esa VP.
8. **Given** la bandeja de tareas y una VP elegida, **When** se aplica, **Then** quedan solo las tareas de iniciativas de objetivos de esa VP, y las cantidades de las subsolapas de estado se ajustan.

---

### Edge Cases

- Filtro por otra VP en "Todas las palancas" u "Objetivos de la VP RRII": no queda ninguna fila y se lee "No hay palancas ni objetivos con estos filtros.".
- VP inactiva: figura en el filtro, para poder encontrar sus objetivos.
- VP elegida en las bandejas de iniciativas o de tareas: no limita las opciones de los demás filtros, igual que Departamento.
- Detalle del objetivo mientras cargan las iniciativas y los resultados clave, o si esa carga falla: "Resultado actual" y "Resultado proyectado" no se muestran, igual que el Avance del encabezado, para no mostrar un "Sin Resultado Clave" falso.
- Avance exactamente en un umbral (60, 80, 100): corresponde al nivel superior (Mínimo, Meta, Máximo).
- Un objetivo con iniciativas que tienen valores y otras sin ningún resultado clave: se calcula el nivel con el avance (como hoy, las iniciativas sin valores aportan 0); "Sin Resultado Clave" solo cuando no hay ningún valor en todo el objetivo.
- Iniciativas canceladas: no cuentan para el objetivo, igual que en el Avance actual.
- Avance actual en 0 % con valores cargados que no llegan al mínimo: muestra "No cumple", no "Sin Resultado Clave".
- Iniciativa que ya tenía más de 10 tareas: sigue funcionando y puede crecer hasta 20.
- Tarea con "¿Qué habilita?" cargado antes de esta feature: el dato queda en la lista hasta que se borre la columna, pero la aplicación no lo muestra ni lo modifica.
- Columna `QueHabilita` borrada antes de desplegar la versión nueva en ese ambiente: la versión anterior fallaría al leer tareas. Por eso el borrado se hace solo después del despliegue (fuera de esta feature).

## Requirements *(mandatory)*

### Functional Requirements

**Cumplimiento en tablas de objetivos (US1)**

- **FR-001**: Las tablas de objetivos de "Todos los objetivos", "Objetivos de la VP RRII", la tabla desplegada dentro de cada palanca y la del detalle de la palanca DEBEN mostrar las columnas "Resultado actual" y "Proyectado".
- **FR-002**: La tabla de "Objetivos de otras VP" NO DEBE mostrar las columnas nuevas.
- **FR-003**: "Resultado actual" DEBE mostrar el nivel que corresponde al Avance actual del objetivo, y "Proyectado" el que corresponde a su avance proyectado, según los umbrales del Modelo.
- **FR-004**: DEBE mostrarse "Sin Resultado Clave" cuando el objetivo no tiene iniciativas vigentes o ninguno de sus resultados clave tiene valor cargado para esa columna.
- **FR-005**: Las filas de objetivos de otras VP en "Todos los objetivos" DEBEN mostrar "—" en las dos columnas.

**Cumplimiento en el detalle del objetivo (US2)**

- **FR-006**: La tabla de iniciativas del detalle del objetivo DEBE mostrar "Resultado actual" y "Proyectado" a continuación de Avance, con el nivel de cada iniciativa según los mismos umbrales.
- **FR-007**: DEBE mostrarse "Sin Resultado Clave" cuando la iniciativa no tiene ningún resultado clave con valor cargado para esa columna.
- **FR-008**: En el detalle de un objetivo de otra VP, las dos columnas DEBEN mostrar "—", igual que Avance.
- **FR-009**: La bandeja de iniciativas NO DEBE mostrar las columnas nuevas.
- **FR-028**: "Información del objetivo" DEBE mostrar, en los objetivos de la VP RRII, "Resultado actual" y "Resultado proyectado" a continuación de "Palanca estratégica", con el mismo nivel y las mismas reglas que las tablas de objetivos (FR-003 y FR-004). En los objetivos de otra VP NO DEBE mostrarlos.
- **FR-029**: El manual de usuario DEBE mencionar esos dos datos en el detalle del objetivo.

**Comunes a US1 y US2**

- **FR-010**: Los niveles DEBEN mostrarse con los mismos textos y colores de chip que los estados de los resultados clave: "No cumple", "Mínimo" (no "Cumple Mínimo"), "Meta" y "Máximo". Los textos de los resultados clave no cambian.
- **FR-030**: Los cuatro niveles DEBEN distinguirse por color en todas las pantallas que los muestran, incluida la tabla de resultados clave: No cumple (rojo), Mínimo (naranja), Meta (amarillo) y Máximo (verde).
- **FR-011**: "Sin Resultado Clave" DEBE mostrarse como un chip neutro, distinto de los cuatro niveles.
- **FR-012**: El cálculo y la presentación de la columna Avance existente NO DEBEN cambiar, salvo el texto para otras VP (FR-027).

**Tope de tareas (US3)**

- **FR-013**: Una iniciativa DEBE admitir hasta 20 tareas no canceladas. Con 20, el botón "Cargar tarea" se deshabilita y el guardado de una tarea nueva se rechaza con el mensaje existente, que indica el tope de 20.
- **FR-014**: La paginación de la lista de tareas (10 por página) NO DEBE cambiar.
- **FR-015**: El manual de usuario DEBE indicar el tope de 20.

**"¿Qué habilita?" (US4)**

- **FR-016**: El formulario de alta y edición de la tarea y el detalle de la tarea NO DEBEN mostrar "¿Qué habilita?" ni exigirlo.
- **FR-017**: La aplicación NO DEBE leer ni escribir la columna `QueHabilita` de la lista Tarea.
- **FR-018**: NO DEBE quedar rastro del campo en el código de la aplicación (entidad, lectura de la lista, formularios, detalle, textos de interfaz y su texto de ayuda), en el manual de usuario ni en los scripts de `tools/playwright`.
- **FR-019**: Los datos históricos de la columna NO se migran ni se muestran.
- **FR-020**: La especificación funcional de `docs/` NO se edita: DEBE dejarse una propuesta de cambio en `specs/018-mejoras-tareas-cumplimiento/cambios-especificacion-funcional.md`.

**Mocks (US5)**

- **FR-021**: DEBEN eliminarse todas las implementaciones de prueba (mock) de las entidades y su uso. Todas las lecturas y escrituras DEBEN ir siempre contra las listas reales.
- **FR-022**: DEBE conservarse la base genérica de la plantilla (implementación de prueba genérica y opción de pasar un mock al datasource), según el principio III enmendado.
- **FR-023**: El comportamiento de la aplicación en SharePoint NO DEBE cambiar por la eliminación de los mocks.

**Filtro VP (US6)**

- **FR-024**: El panel "Filtros" de la vista de palancas y objetivos DEBE incluir VP como primer campo, antes de Palanca: un desplegable de un solo valor con "Todas" más todas las VP del maestro, activas e inactivas, en orden alfabético.
- **FR-025**: VP DEBE comportarse como los demás filtros de objetivo de la 008 (Departamento, Gerencia, Estado y Año): limita las filas de las grillas y los objetivos de cada palanca, oculta las palancas que quedan sin objetivos, se combina con la búsqueda y los demás filtros, y se mantiene al cambiar de solapa.
- **FR-026**: El manual de usuario DEBE mencionar VP entre los filtros de la vista.
- **FR-031**: Los paneles "Filtros" de las bandejas de iniciativas y de tareas DEBEN incluir VP como primer campo, antes de Departamento, con las mismas opciones que en FR-024.
- **FR-032**: En esas bandejas, VP DEBE limitar las filas según la VP del objetivo de la iniciativa, o del objetivo de la iniciativa de la tarea. DEBE combinarse con la búsqueda y los demás filtros, mantenerse al cambiar de solapa y quitarse con "Limpiar".
- **FR-033**: El manual de usuario DEBE mencionar VP entre los filtros de las dos bandejas.

**Otras VP**

- **FR-027**: La columna Avance DEBE mostrar "—" para los objetivos de otras VP y sus iniciativas, en todas las tablas donde mostraba "No aplica", incluida la bandeja de iniciativas.

### Key Entities

- **Objetivo**: muestra dos niveles de cumplimiento derivados (actual y proyectado) a partir del avance de sus iniciativas vigentes. No se agrega ningún dato guardado.
- **Iniciativa**: muestra dos niveles de cumplimiento derivados a partir de sus resultados clave. Admite hasta 20 tareas no canceladas.
- **Resultado clave**: aporta su valor actual y su valor proyectado al avance; sin cambios en sus datos.
- **Tarea**: pierde el dato "¿Qué habilita?" en la aplicación. La columna sigue existiendo en las listas hasta que se borre a mano.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: En el 100 % de las filas de las tablas incluidas, el nivel mostrado coincide con el que se obtiene al aplicar los umbrales al avance de esa fila, incluidos los valores en el límite (59, 60, 79, 80, 99, 100).
- **SC-002**: Un usuario identifica si un objetivo o una iniciativa está en No cumple, Mínimo, Meta o Máximo, hoy y proyectado, sin abrir su detalle ni sus resultados clave.
- **SC-003**: Se pueden cargar 20 tareas no canceladas en una iniciativa y la tarea 21 se rechaza.
- **SC-004**: Una búsqueda de "¿Qué habilita?" y de su nombre interno en el código de la aplicación, el manual y los scripts de prueba devuelve cero resultados.
- **SC-005**: Con la versión nueva desplegada, borrar la columna `QueHabilita` de un ambiente no produce ningún error en las pantallas de tareas.
- **SC-006**: El proyecto no contiene ninguna implementación de prueba de entidades y todas las pantallas cargan y guardan en el sitio de desarrollo igual que antes.
- **SC-007**: Con una VP aplicada en el filtro, el 100 % de los objetivos, iniciativas y tareas que se muestran son de esa VP.
- **SC-008**: Los niveles de "Información del objetivo" coinciden con los de la fila de ese objetivo en "Todos los objetivos" en el 100 % de los casos.

## Assumptions

- Las columnas nuevas se ven con los mismos permisos que la columna Avance; no hay reglas de rol nuevas.
- El chip de "Sin Resultado Clave" usa el estilo neutro que ya tiene "Sin dato" en los resultados clave; el texto es exactamente "Sin Resultado Clave".
- El orden de las columnas en las tablas de objetivos es: ... Avance, Resultado actual, Proyectado, Estado ...; en la tabla de iniciativas del detalle del objetivo, también a continuación de Avance.
- El avance proyectado de objetivos e iniciativas se calcula como el Avance actual pero con los valores proyectados de los resultados clave, como ya está definido desde la 017.
- El borrado de la columna `QueHabilita` en dev, test y prod lo hace el responsable a mano, después de desplegar la versión nueva en cada ambiente. Queda fuera de esta feature, igual que cualquier despliegue.
- Las specs históricas (001 a 015) no se modifican aunque mencionen "¿Qué habilita?" o los mocks.
- Fuera de alcance: las columnas nuevas en la bandeja de iniciativas y en "Objetivos de otras VP"; paginación de tareas, la base genérica de mocks de la plantilla, borrado de columnas en SharePoint y despliegues.
