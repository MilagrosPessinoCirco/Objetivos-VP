# Feature Specification: Botón visible para cargar una iniciativa desde el detalle del objetivo

**Feature Branch**: `021-cargar-iniciativa-detalle`

**Created**: 2026-12-30

**Status**: Draft

**Input**: User description: "Botón visible para agregar una iniciativa desde el detalle del objetivo. Una usuaria escribió (15/12/2026) que el '+' de agregar iniciativa está muy escondido y pidió un botón más grande al mismo nivel que 'Cancelar' y 'Editar'. Debe hacer lo mismo que el '+', mostrarse solo a quienes hoy pueden agregar iniciativas, mantener el '+' y no cambiar el resto."

**Diseño de referencia**: `docs/Gestion-Objetivos-VP-RRII-prototipo_v5/index.html`, detalle del objetivo (línea 751 en adelante), pie `.fFoot` (líneas 803–806) y "+" de la banda Iniciativas (línea 784). El pie del prototipo tiene solo "Cancelar" y "Editar" (línea 2201): este botón es un agregado pedido sobre la maqueta.

**Modifica**: `specs/003-objetivos/spec.md` y `specs/004-iniciativas/spec.md` (FR-035): el pie del detalle del objetivo suma un segundo acceso al alta de iniciativa. No cambia `specs/010-permisos-roles/spec.md`: se aplica su regla FR-011.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cargar una iniciativa desde el pie del detalle del objetivo (Priority: P1)

Al entrar al detalle de un objetivo, la persona que puede cargar iniciativas ve en la barra de acciones, junto a "Cancelar" y "Editar", el botón "Cargar iniciativa", y lo usa sin buscar el "+" de la sección Iniciativas.

**Why this priority**: Es el pedido completo.

**Independent Test**: Entrar al detalle de un objetivo con un rol que pueda cargar iniciativas, usar el botón del pie, completar el alta y verificar que la iniciativa queda en ese objetivo.

**Acceptance Scenarios**:

1. **Given** el detalle de un objetivo y una persona que puede cargar iniciativas, **When** la pantalla termina de cargar el objetivo, **Then** la barra de acciones muestra el botón de texto "Cargar iniciativa" junto a "Cancelar" y, si le corresponde, "Editar".
2. **Given** ese botón, **When** la persona lo usa, **Then** se abre el mismo panel de alta que abre el "+", con ese objetivo ya elegido.
3. **Given** el panel abierto desde el botón, **When** la persona guarda una iniciativa válida, **Then** sigue en el detalle del objetivo, ve el mismo aviso de éxito que con el "+" y la sección Iniciativas la incluye.
4. **Given** el panel abierto desde el botón, **When** la persona cancela, **Then** se cierra sin guardar y queda en el detalle.
5. **Given** un Visualizador, **When** abre el detalle de un objetivo, **Then** no ve el botón ni un botón deshabilitado en su lugar.
6. **Given** un Usuario o un CargadorObjetivo, que no pueden editar objetivos, **When** abre el detalle, **Then** ve "Cancelar" y "Cargar iniciativa", sin "Editar".
7. **Given** una persona que puede cargar iniciativas, **When** observa la sección Iniciativas, **Then** el "+" sigue estando y funciona como antes.

### Edge Cases

- **Objetivo cargando, inexistente o con error de carga**: el botón no se muestra: aparece solo cuando también aparece el "+".
- **Objetivo de otra VP**: el botón se muestra igual que el "+"; el alta se comporta como hoy para otra VP.
- **Sección Iniciativas colapsada**: el botón del pie sigue disponible.
- **La lista de iniciativas todavía carga o falló**: el botón se comporta como el "+", que no depende de esa lista.
- **Pantalla angosta**: los botones del pie pasan a otra línea sin superponerse ni cortarse.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: La barra de acciones del detalle del objetivo DEBE incluir un botón con el texto "Cargar iniciativa", en el orden "Cancelar", "Editar", "Cargar iniciativa".
- **FR-002**: El botón DEBE abrir el mismo panel de alta que el "+", con el objetivo ya elegido, y al guardar o cancelar DEBE comportarse igual.
- **FR-003**: El botón DEBE mostrarse solo a quienes ven hoy el "+". Sin permiso no se muestra, tampoco deshabilitado. No cambia ningún permiso.
- **FR-004**: El botón DEBE respetar el estilo y la jerarquía de los botones de las barras de acciones existentes.
- **FR-005**: El "+" de la sección Iniciativas, el resto del detalle, el cálculo de avance y las demás pantallas NO DEBEN cambiar.
- **FR-006**: El manual de usuario DEBE mencionar el botón donde hoy describe el "+" del detalle del objetivo.

### Key Entities

Sin cambios en el modelo de datos.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Con un solo clic y sin desplazar la pantalla, la persona abre el alta de iniciativa desde el detalle del objetivo.
- **SC-002**: El 100 % de las iniciativas cargadas desde el botón quedan asociadas al objetivo desde el que se abrió.
- **SC-003**: Ningún rol gana ni pierde la posibilidad de cargar iniciativas.

## Assumptions

- El texto es "Cargar iniciativa", el mismo que usan la bandeja y el panel de alta, y en línea con "Cargar tarea" del detalle de la iniciativa.
- "Barra de acciones del panel" es el pie fijo del detalle, donde están "Cancelar" y "Editar".
- **Documentación**: se actualizan `manualContent.ts` y `manual/src/manual.html`, y se regenera el manual con `node manual/build.mjs`.
- **Pendiente de la usuaria**: rehacer las capturas del detalle del objetivo (`capturas/*/objetivo-detalle.png`).
- **Sin tests automatizados**: el repo no tiene configuración de pruebas.
- **Fuera de alcance**: botones equivalentes en otras pantallas.
