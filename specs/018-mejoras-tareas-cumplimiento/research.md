# Research: Mejoras de tareas y cumplimiento

No quedaron `NEEDS CLARIFICATION` en el Technical Context. Estas son las decisiones técnicas tomadas a partir del código.

## R-01 · Dónde vive el cálculo del nivel

- **Decision**: en `src/webparts/objetivosVp/components/Iniciativa/resultadoClaveUtils.ts`, junto a `getAvance*` y `EstadoResultadoClave`.
- **Rationale**: ahí están los avances actual y proyectado, los umbrales (`AVANCE_UMBRAL_AMARILLO`, `AVANCE_UMBRAL_VERDE`, `FULL_PERCENT`) y los textos y colores de los niveles. Un solo lugar para el concepto.
- **Alternatives considered**: `objetivoUtils.ts` / `iniciativaUtils.ts` (duplicaría imports de umbrales y repartiría el concepto en dos archivos).

## R-02 · Qué umbrales se reutilizan

- **Decision**: `AVANCE_UMBRAL_AMARILLO` (60), `AVANCE_UMBRAL_VERDE` (80) y `FULL_PERCENT` (100).
- **Rationale**: el nivel se calcula sobre un avance, el mismo concepto que el semáforo de `getAvanceColor`.
- **Alternatives considered**: `APORTE_BASE_MINIMO` / `APORTE_BASE_META`: mismo valor, pero representan el aporte de un resultado clave (regla de reutilizar constantes por concepto, no por valor).

## R-03 · Cómo se representa "Sin Resultado Clave"

- **Decision**: miembro nuevo `SinResultadoClave` al final de `EstadoResultadoClave`.
- **Rationale**: reutiliza `getEstadoResultadoClaveLabel` / `getEstadoResultadoClaveChip`; el chip neutro ya es el `default`. Agregarlo al final no cambia los valores numéricos existentes.
- **Alternatives considered**: tipo nuevo `NivelCumplimiento` (duplicaría el mapeo de textos y colores); reutilizar `SinDato` (otro texto y otro significado).

## R-04 · Cómo se detecta "ningún resultado clave con valor"

- **Decision**: chequeo aparte del porcentaje: si ningún resultado clave considerado (de la iniciativa, o de las iniciativas vigentes del objetivo) tiene el valor de esa columna, el estado es `SinResultadoClave`.
- **Rationale**: el avance da 0 tanto sin valores como con valores bajo el mínimo; no se puede distinguir desde el porcentaje. El cálculo del Avance no cambia.
- **Alternatives considered**: que `getAvance*` devuelva `undefined` sin valores (cambia el contrato y la columna Avance).

## R-05 · Precisión numérica

- **Decision**: el nivel compara el avance pasado por `normalizeAvance` (redondeo a 6 decimales), como `getAvanceColor`.
- **Rationale**: los promedios de aportes (0/60/80/100) pueden dar resultados como 79,99999999 por IEEE 754; la normalización evita comparaciones estrictas con error de punto flotante.
- **Alternatives considered**: comparar contra el valor redondeado a entero que muestra la columna Avance: queda pendiente P1 del plan.

## R-06 · Presentación del chip

- **Decision**: componente compartido `NivelCumplimientoChip` sobre `Chip` del DS.
- **Rationale**: 4 columnas en 2 tablas usan exactamente el mismo armado.
- **Alternatives considered**: función de render en cada tabla (4 copias).

## R-07 · Eliminación de mocks

- **Decision**: borrar los 13 `*Mock.ts` de entidades y simplificar sus consumidores; conservar `ItemMock.ts` y el parámetro `entityMock` de `useDatasource`.
- **Rationale**: constitución v0.5.0, principio III; decisión del usuario sobre la base de la plantilla.
- **Alternatives considered**: borrar también `ItemMock` y el parámetro (cambia código de la plantilla sin necesidad).

## R-08 · Tests

- **Decision**: no se agregan tests; se valida con `npm run build` y el quickstart.
- **Rationale**: el repo no tiene `*.test.ts` ni configuración de Jest (decisión de la usuaria, H8 de la 015).
- **Alternatives considered**: tests de `getNivel*` (contradice esa decisión).
