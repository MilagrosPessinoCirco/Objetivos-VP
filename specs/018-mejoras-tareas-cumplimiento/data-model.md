# Data Model: Mejoras de tareas y cumplimiento

Sin listas ni columnas nuevas. Los niveles de cumplimiento son datos derivados en memoria.

## EstadoResultadoClave (enum, `resultadoClaveUtils.ts`)

| Miembro | Texto | Chip | Uso |
|---|---|---|---|
| `SinDato` | "Sin dato" | neutral | Resultado clave sin valor actual (017, sin cambios). |
| `NoCumple` | "No cumple" | danger | Resultado clave, iniciativa u objetivo. |
| `Minimo` | "Mínimo" | warning | Ídem. |
| `Meta` | "Meta" | warning con fondo Yellow 100 y texto Yellow 800 | Ídem. |
| `Maximo` | "Máximo" | success | Ídem. |
| `SinResultadoClave` (**nuevo**, al final) | "Sin Resultado Clave" | neutral | Solo iniciativa u objetivo. `getEstadoResultadoClave` nunca lo devuelve. |

## Nivel de cumplimiento (derivado)

**Nivel por avance** (avance normalizado):

| Avance | Nivel |
|---|---|
| < 60 | `NoCumple` |
| 60 ≤ avance < 80 | `Minimo` |
| 80 ≤ avance < 100 | `Meta` |
| ≥ 100 | `Maximo` |

**Iniciativa** (`resultados` = resultados clave de la iniciativa):

- Actual: si ningún resultado tiene `ValorActual` (≠ `undefined`/`null`) → `SinResultadoClave`; si no → nivel de `getAvanceIniciativa(resultados)`.
- Proyectado: ídem con `ValorProyectado` y `getAvanceIniciativaProyectado(resultados)`.

**Objetivo** (iniciativas vigentes = del objetivo y con `Estado !== Cancelada`):

- Actual: si ningún resultado clave de las iniciativas vigentes tiene `ValorActual` (incluye "sin iniciativas vigentes") → `SinResultadoClave`; si no → nivel de `getAvanceObjetivo(...)`.
- Proyectado: ídem con `ValorProyectado` y `getAvanceObjetivoProyectado(...)`.

**Objetivo de otra VP** (`!isVpRrii`): no se calcula; la celda muestra "No aplica".

## Tarea (`src/core/entities/Tarea.ts`)

- Se quita la propiedad `QueHabilita` (y su lectura en `mapItem` y escritura en `toListItem`).
- `TareaDataSource` deja de pedir `QueHabilita` en el `select`.
- La columna `QueHabilita` de la lista Tarea queda sin uso hasta que el usuario la borre (V1 del plan).

## Iniciativa

- Tope de tareas no canceladas: `TAREAS_MAX_NO_CANCELADAS` = **20** (antes 10).
