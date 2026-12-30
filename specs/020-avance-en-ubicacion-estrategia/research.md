# Research: avance del objetivo en el panel

## Cálculo

- **Decisión**: `getAvanceObjetivo` (`Iniciativa/resultadoClaveUtils.ts`) y `AvanceText`.
- **Motivo**: es lo que usan la grilla y el detalle de objetivo (FR-002).

## Datos

- **Decisión**: `getItems` de Iniciativa, Resultado clave y Vicepresidencia, con los hooks existentes.
- **Motivo**: son las mismas lecturas de `ObjetivoDetalle` y `PalancaDetalle`; tres consultas fijas (FR-005) y sin cambios en `src/core`.
- **Descartado**: filtrar resultados clave por iniciativa (método nuevo en `core/api`); reutilizar las iniciativas del recorrido (en tarea e iniciativa solo trae una, y quedan en caché).

## Cuándo se lee

- **Decisión**: el hook se llama en `UbicacionEstrategiaPanel`, que se monta en cada apertura.
- **Motivo**: cada apertura recalcula (FR-003) sin tocar la caché del recorrido (009 FR-013).
- **Descartado**: recargar todo el recorrido en cada apertura.

## Cuándo aplica

- **Decisión**: `isVpRrii` sobre el nombre de la VP tomado del maestro de Vicepresidencias (con `Title` del lookup como respaldo), igual que `useObjetivoNames`. Una sola regla para las cuatro vistas.
- **Motivo**: el recorrido trae el `Title` del lookup, que puede no coincidir con `Nombre`.
- **Descartado**: `useObjetivoNames`, que además lee Departamentos y Gerencias.

## Mientras carga y si falla

- **Decisión**: el recorrido se muestra apenas está; la línea de avance aparece cuando terminan sus lecturas. Si cualquiera de las tres falla, "—". "Reintentar" sigue siendo solo del recorrido; reabrir el panel vuelve a leer el avance.
- **Motivo**: no mostrar "0 %" ni "—" antes de saber el valor, y que el avance no bloquee el recorrido (FR-007).
