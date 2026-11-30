# Data Model: Presupuesto de la tarea por CECO

Fecha: 2026-11-27 (modelo corregido). Esta feature **no crea ni modifica listas, columnas ni permisos de SharePoint** (FR-026): lo marcado "Prepara la usuaria" lo crea ella antes de la primera prueba.

## Modelo

Una tarea con `RequiereInversion = Sí` tiene un aprobado (dato propio, opcional, fijo), un ejecutado (suma del historial) y un saldo. Los CECO son filas independientes con su **aporte**; reparten el ejecutado y no determinan el aprobado.

## Entidades

### `Tarea` (existe)

| Atributo del dominio | Columna de SharePoint | Tipo | Cambio |
|---|---|---|---|
| `RequiereInversion` | `Tarea.RequiereInversion` | sí/no | Ya se lee y se envía. Por defecto "No" en el alta; un valor vacío en tareas existentes se interpreta como "No". Solo `true` habilita el presupuesto. |
| `PresupuestoAprobado` | **`PresupuestoAprobado`** de `Tarea` (constante **`CAMPO_APROBADO_TAREA`**) | **Número**, 2 decimales, **no obligatoria** | **Nueva. La prepara la usuaria (P1).** Aprobado propio de la tarea; opcional; si se carga, > 0; una vez cargado no se modifica. Se escribe al crear la tarea o con `cargarAprobado`. La lista Tarea no tenía una columna equivalente (verificado en el código); si existiera una, se reutiliza cambiando la constante. |

### `PresupuestoTarea` — CECO de la tarea (lista "Presupuesto tarea", existe)

Una fila por tarea y CECO.

| Atributo del dominio | Columna de SharePoint | Tipo | Uso |
|---|---|---|---|
| `Id` | `Id` | número | |
| `Titulo` | `Title` | texto | Lo escribe siempre el servicio con el CECO recortado. |
| `Tarea` | `Tarea` (`TareaId` al escribir) | búsqueda a "Tarea", un valor, **indexada** | Tarea del CECO. |
| `CECO` | `CECO` | texto | Centro de costo recortado. Se compara y agrupa con `normalizarCeco`. |
| `Aporte` | `PresupuestoAprobado` de **Presupuesto tarea** (constante **`CAMPO_APORTE`**; nombre visible "Aporte") | **Número**, 2 decimales | Aporte del CECO, > 0. Se guarda una vez y no se modifica. **No es el aprobado de la tarea.** La usuaria puede renombrar el nombre interno a `Aporte`; se cambia solo `CAMPO_APORTE`. |
| `PresupuestoEjecutado` | `PresupuestoEjecutado` | Número, 2 decimales | Parte del ejecutado que corresponde al CECO (reparto). Lo recalcula y guarda el servicio; la pantalla no lo usa: calcula desde el historial. |
| `Created`, `Author` | sistema | fecha, persona | Fecha y autor de la carga (FR-027). |
| ~~`Saldo`~~ | — | — | **No se usa.** |

> Atención: `PresupuestoAprobado` en **Tarea** (`CAMPO_APROBADO_TAREA`) y `PresupuestoAprobado` en **Presupuesto tarea** (`CAMPO_APORTE`) son columnas distintas de listas distintas. El código usa los dos nombres de constante para no confundirlas.

### `EjecucionPresupuesto` — ejecución (lista "Historial presupuesto", **nueva, la prepara la usuaria**)

| Atributo del dominio | Columna de SharePoint | Tipo | Uso |
|---|---|---|---|
| `Id` | `Id` | número | |
| `Titulo` | `Title` | texto | Lo escribe la app (nombre de la tarea recortado a 255 caracteres). Obligatoria o no: la app nunca la deja vacía. |
| `Tarea` | **`Tarea`** (constante `CAMPO_TAREA`; `TareaId` al escribir) | búsqueda a la lista **Tarea**, un valor, **indexada, obligatoria** | Tarea sobre la que se registra. La columna `PresupuestoTarea` deja de usarse. |
| `Monto` | `Monto` | **Número**, 2 decimales (no Moneda) | Monto ejecutado, > 0. |
| `Comentario` | `Comentario` | texto de varias líneas, **sin formato** | Obligatorio si hace superar el aprobado (o si el aprobado está vacío). Hasta 500 caracteres. |
| `Created`, `Author` | sistema | fecha, persona | Fecha y autor (FR-013, FR-027). |

Solo se agregan elementos.

## Valores calculados

| Valor | Fórmula | Dónde |
|---|---|---|
| Aprobado de la tarea | `Tarea.PresupuestoAprobado` (vacío = 0). No es la suma de aportes. | `calcularPresupuesto` |
| Ejecutado de la tarea | Suma de `Monto` del historial de la tarea (centavos). | `calcularPresupuesto` |
| Saldo de la tarea | Aprobado − ejecutado. Puede ser negativo. Uno solo por tarea. | `calcularPresupuesto` |
| Reparto por CECO | `repartirEjecutado(aportes, ejecutadoTotal)`: centavos, proporcional al aporte, resto al mayor resto (empate: orden de alta); suma exacta. Sin CECO o con aportes que suman 0 no hay reparto. | `repartirEjecutado` (una sola función) |
| Supera el aprobado | `ejecutado + monto > aprobado`, en centavos (con aprobado vacío, siempre). | `superaAprobado` |
| Total de la iniciativa | Suma, de las tareas **no canceladas**, del aprobado de cada tarea, del ejecutado y del saldo. | `calcularTotales` |
| Desglose de la iniciativa | Por `normalizarCeco`: suma de aportes y de ejecutados (reparto). | `agruparPorCeco` |

La pantalla calcula siempre desde el aprobado de la tarea, los aportes y el historial; `PresupuestoEjecutado` guardado es un dato derivado que mantiene el servicio.

## Reglas de validación

| Regla | Fuente | Dónde se aplica |
|---|---|---|
| La tarea tiene `RequiereInversion = true` y no está Cancelada | FR-001, FR-023 | Servicio (aprobado, CECO y ejecución). |
| Aprobado opcional; si se carga, > 0 y a lo sumo 2 decimales | FR-005 | Formulario y servicio. |
| Aprobado ya cargado no se modifica (mismo valor: sin efecto, para el reintento) | FR-006 | Formulario (solo lectura) y servicio (`AprobadoYaCargado`). |
| Sin validación entre la suma de aportes y el aprobado | FR-007 | — |
| CECO obligatorio, hasta 100 caracteres | FR-009 | Formulario y servicio. |
| CECO nuevo no repite uno guardado ni otro nuevo (sin distinguir mayúsculas ni espacios) | FR-009 | Formulario y servicio (con lectura nueva). |
| Aporte obligatorio, > 0, a lo sumo 2 decimales | FR-009 | Formulario y servicio. |
| Monto > 0, a lo sumo 2 decimales | FR-011 | Panel y servicio. |
| Comentario obligatorio si `superaAprobado` | FR-012 | Panel (con lo ya cargado) y servicio (con lectura nueva). |
| Una tarea con aprobado cargado, CECO o ejecuciones no pasa a `RequiereInversion = false` | FR-003a | `TareaFormPanel`, con `tienePresupuesto`. |
| Permiso de actualizar la tarea | FR-020, FR-021 | Formulario y panel (`verificar()`), antes de llamar al servicio. |

## Relaciones

```text
Iniciativa 1 ── N Tarea (con PresupuestoAprobado propio, opcional) 1 ── 0..N PresupuestoTarea (CECO con aporte y ejecutado repartido)
                                                              └──── 0..N EjecucionPresupuesto (historial de la tarea)
```

- Una tarea no se elimina; una tarea Cancelada conserva su presupuesto, deja de sumar en la iniciativa y no recibe cargas nuevas.
- Un mismo CECO puede estar en varias tareas; en una tarea, una sola vez. Los CECO se pueden agregar en cualquier momento; no se quitan ni se modifican.
- **Agregar un CECO después de ejecuciones** recalcula el reparto: el ejecutado total acumulado se reparte de nuevo entre todos los CECO (incluido el nuevo) y se guarda en cada `PresupuestoEjecutado`. La parte de los CECO existentes puede cambiar; es un efecto esperado. Su aporte no cambia y el aprobado de la tarea tampoco.

## Lo que debe preparar la usuaria

1. **Columna `PresupuestoAprobado` en la lista `Tarea`**: Número con 2 decimales, **no obligatoria**. (P1)
2. **Lista `Historial presupuesto`** con `Tarea` (búsqueda a la lista **Tarea**, un valor, **indexada y obligatoria**), `Monto` (tipo **Número** con 2 decimales, no Moneda), `Comentario` (texto de varias líneas, sin formato) y `Title`. La columna `PresupuestoTarea` deja de usarse. (P1, P3)
3. **Permisos**: `Presupuesto tarea` e `Historial presupuesto` con **Colaborar** para Usuario, CargadorObjetivo y Administrador, y **Lectura** para Visualizador (cortar la herencia como en el quickstart de la 010). (P2, V4)
4. **Índices** en `Historial presupuesto.Tarea` y `Presupuesto tarea.Tarea`. (P3)
5. **`Tarea.RequiereInversion`** sí/no, por defecto "No"; las tareas existentes quedan en "No" (el valor vacío se interpreta como "No"). (P4)
6. **`Presupuesto tarea`**: `PresupuestoAprobado` (aporte; nombre visible "Aporte") y `PresupuestoEjecutado` de tipo Número con 2 decimales; `Saldo` no obligatoria. (V2, V3)
