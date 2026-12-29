# Cambios respecto del Design System de YPF

Modificaciones hechas en `src/core/ui` que no vienen del Design System original.
Reaplicarlas al actualizar el DS.

| Fecha | Archivo | Cambio | Motivo | Feature |
|---|---|---|---|---|
| 2026-11-12 | patterns/HomeCards (types, tsx, scss) | Tipo `simple`: props `backgroundColor` y `textColor`, y clic/teclado cuando hay `onAction` | Accesos de la home con color por escala del DS | 001-home-portfolio-vp |
| 2026-11-25 | foundations/icons (iconRegistry.ts, assets/general/chevron-double-down.svg) | Ícono `chevronDoubleDown` en `generalIcons` | Botón "Ubicación en la estrategia" con doble chevron, como la maqueta | 009-ubicacion-en-la-estrategia |
| 2026-12-29 | patterns/Panel (types, tsx) | Prop opcional `dismissDisabled`: anula el cierre por la cruz, Esc y el clic afuera | No cerrar el panel mientras se elimina un resultado clave | 019-eliminar-resultado-clave |
