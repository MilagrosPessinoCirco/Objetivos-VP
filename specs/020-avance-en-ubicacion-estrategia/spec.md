# Feature Specification: Avance del objetivo en "Ubicación en la estrategia"

**Feature Branch**: `020-avance-en-ubicacion-estrategia`

**Created**: 2026-12-30

**Status**: Draft

**Input**: User description: "Mostrar el % de avance del objetivo en 'Ubicación en la estrategia'. Pedido de una usuaria para la segunda etapa: 'sumar el % de avance del objetivo de manera que se pueda ver cada vez que despliego la ubicación estratégica'. El avance debe ser el mismo que en el resto de las pantallas, reutilizando el cálculo existente; no se guarda nada nuevo; no cambian permisos ni el resto del recorrido; si no se puede calcular, se muestra un guion en lugar de 0 %."

**Diseño de referencia**: `docs/Gestion-Objetivos-VP-RRII-prototipo_v5/index.html`, drawer `aside.drawer.side` (líneas 1188–1206) y estilos `.ubi*` (503–512). El prototipo no muestra el avance en el panel: es un agregado pedido sobre la maqueta.

**Modifica**: `specs/009-ubicacion-en-la-estrategia/spec.md`:

- FR-007: el ítem del nivel Objetivo suma el avance del objetivo.
- FR-013: el avance no se conserva entre aperturas del panel; se calcula cada vez que se despliega.

No cambia las reglas de cálculo de `specs/006-resultados-clave/spec.md`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ver el avance del objetivo al desplegar la ubicación (Priority: P1)

Desde el detalle de una palanca, objetivo, iniciativa o tarea, la persona abre "Ubicación en la estrategia" y ve, en el nivel Objetivo, cuánto avanzó cada objetivo del recorrido, sin tener que ir al detalle del objetivo.

**Why this priority**: Es la feature completa.

**Independent Test**: Abrir el panel en las cuatro vistas de detalle y comparar el porcentaje de cada objetivo con el de la grilla de objetivos.

**Acceptance Scenarios**:

1. **Given** un objetivo de la VP RRII con tres iniciativas no canceladas de avance 70 %, 90 % y 60 %, **When** se abre el panel desde el objetivo, una de sus iniciativas o una de sus tareas, **Then** el nivel Objetivo muestra el objetivo con un avance de 73 % en amarillo.
2. **Given** el detalle de una palanca con varios objetivos, **When** se abre el panel, **Then** cada objetivo del nivel muestra su propio avance, también los que aparecen al usar "y N más".
3. **Given** un objetivo con una iniciativa cancelada, **When** se abre el panel, **Then** esa iniciativa no cuenta en el avance, aunque siga apareciendo en el nivel Iniciativas.
4. **Given** el detalle de una iniciativa con el panel ya abierto y cerrado una vez, **When** se actualiza el valor actual de un resultado clave desde su seguimiento y se vuelve a desplegar el panel, **Then** el objetivo muestra el avance actualizado, sin salir de la vista.
5. **Given** un objetivo de otra VP, **When** se abre el panel, **Then** el objetivo muestra "—" en lugar de un porcentaje, como en la grilla de objetivos.
6. **Given** un objetivo de la VP RRII sin iniciativas no canceladas, o sin resultados clave con valor actual, **When** se abre el panel, **Then** muestra "0 %" en rojo, igual que las demás pantallas.
7. **Given** una falla al obtener los datos del avance, **When** se abre el panel, **Then** el objetivo muestra "—" y el resto del recorrido se ve completo.

### Edge Cases

- **Objetivo de la VP RRII sin iniciativas no canceladas, o sin ningún resultado clave con valor actual**: muestra "0 %" en rojo, como las demás pantallas.
- **Avance todavía cargando**: el recorrido se muestra sin la línea de avance (ni "0 %" ni "—"); la línea aparece cuando terminan de cargar sus datos.
- **Falla la carga de los datos del avance**: el objetivo muestra "—"; el resto del recorrido se muestra igual.
- **Falla la carga del recorrido**: sigue el mensaje de error con "Reintentar" que ya tiene el panel (009 FR-012).
- **Avance calculado que da 0 %** porque los resultados clave tienen valor actual por debajo del mínimo: es un avance calculado y se muestra "0 %" en rojo.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El panel "Ubicación en la estrategia" DEBE mostrar, en el nivel Objetivo, el porcentaje de avance de cada objetivo listado, en las cuatro vistas desde las que se abre.
- **FR-002**: El porcentaje DEBE ser el mismo que muestran para ese objetivo las demás pantallas: mismo cálculo, mismo redondeo y mismos colores. No se define una fórmula propia del panel.
- **FR-003**: El avance DEBE calcularse cada vez que se despliega el panel, con los datos vigentes en ese momento. No se guarda ningún dato nuevo.
- **FR-004**: DEBE mostrarse "—" solo cuando el avance no aplica (objetivo de otra VP) o cuando falla la carga de sus datos. En los demás casos se muestra el porcentaje del cálculo existente, incluido "0 %".
- **FR-005**: Obtener el avance de varios objetivos NO DEBE requerir una consulta por cada objetivo, iniciativa o resultado clave.
- **FR-006**: El avance DEBE verse con los mismos permisos que el panel (todos los roles). Los permisos no cambian.
- **FR-007**: Los niveles Palanca, Iniciativas y Tareas, los títulos, los links, "y N más" y el nodo de la entidad actual NO DEBEN cambiar.
- **FR-008**: El avance DEBE estar asociado de forma legible a su objetivo, también para lectores de pantalla, sin formar parte de la acción del link.
- **FR-009**: La sección 3.9 del manual de usuario DEBE mencionar que el nivel Objetivo muestra el avance.

### Key Entities

Sin cambios en el modelo de datos. Se leen Objetivo, Iniciativa y Resultado clave con sus relaciones existentes.

## Clarifications

### Session 2026-12-30

- Q: ¿Qué muestra el panel para un objetivo de la VP RRII sin iniciativas vigentes o sin resultados clave con valor actual? → A: 0 %, igual que las demás pantallas. El guion queda solo para falla de carga u otra VP. No se tocan otras pantallas ni la spec 006.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: La persona conoce el avance del objetivo con un solo clic desde cualquiera de las cuatro vistas de detalle.
- **SC-002**: En el 100 % de los objetivos con avance calculado, el valor del panel coincide con el de la grilla de objetivos.
- **SC-003**: El panel sigue mostrando su contenido en menos de 3 s.

## Assumptions

- El avance se muestra junto a cada objetivo como "Avance: X %", igual que en los encabezados de detalle.
- El avance que se muestra es el actual, no el proyectado.
- **Documentación**: se actualizan `manualContent.ts` y `manual/src/manual.html`, y se regenera el manual con `node manual/build.mjs`. `docs/plantilla-cambios.md` no se toca porque la feature no cambia `src/core`.
- **Pendiente de la usuaria**: rehacer la captura del panel (`capturas/administrador/ubicacion-estrategia.png`); hasta entonces se ve sin el porcentaje.
- **Sin tests automatizados**: el repo no tiene configuración de pruebas.
- **Fuera de alcance**: avance de palanca, iniciativas o tareas dentro del panel.
