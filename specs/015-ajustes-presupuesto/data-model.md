# Data Model: Ajustes al presupuesto de la tarea

Fecha: 2026-12-01. Parte del modelo de la [012](../012-presupuesto-tarea/data-model.md); acá solo lo que cambia. Esta feature **no crea ni modifica listas, columnas ni permisos de SharePoint** (FR-028): lo marcado "Prepara la usuaria" lo crea ella antes de la primera prueba.

## Modelo

Una tarea con `RequiereInversion = Sí` tiene un aprobado (propio, opcional, fijo), un ejecutado (suma de todo el historial) y un saldo. Los CECO tienen un **monto** editable cuya suma no supera el aprobado cuando este está cargado. Cada ejecución pertenece a la tarea y, desde esta feature, a un CECO.

## Entidades que cambian

### `EjecucionPresupuesto` — lista "Historial presupuesto"

| Atributo del dominio | Columna de SharePoint | Tipo | Cambio |
|---|---|---|---|
| `Tarea` | `Tarea` (`TareaId` al escribir) | búsqueda a "Tarea", indexada, obligatoria | Sin cambios. |
| **`Ceco`** | **`PresupuestoTarea`** (constante **`CAMPO_CECO`**; `PresupuestoTareaId` al escribir) | **búsqueda a "Presupuesto tarea" (`Title`), un valor, no obligatoria** | **Nueva propiedad. La columna la prepara la usuaria (P1; A3 del plan).** Es el CECO sobre el que se registró la ejecución. Vacía en las ejecuciones anteriores a esta feature. |
| `Monto`, `Comentario`, `Created`, `Author` | sin cambios | | |

Solo se agregan elementos. El servicio exige `Ceco` al registrar una ejecución nueva; la lista no lo exige para conservar las anteriores.

### `PresupuestoTarea` — CECO de la tarea (lista "Presupuesto tarea")

| Atributo del dominio | Columna de SharePoint | Cambio |
|---|---|---|
| `Aporte` (en pantalla, **"Monto"**) | `PresupuestoAprobado` de **Presupuesto tarea** (`CAMPO_APORTE`) | **Pasa a ser editable** desde el formulario (`edit`). Sigue siendo > 0 y con 2 decimales. |
| `PresupuestoEjecutado` | `PresupuestoEjecutado` | **Pasa a ser la suma de las ejecuciones de ese CECO** (antes, un reparto). Lo mantiene el servicio; la pantalla calcula desde el historial. |
| `CECO` (nombre) | `CECO` | No se edita. |
| `Saldo` | — | Sigue sin usarse. |

Los CECO guardados no se quitan; el `delete` sigue limitado al deshacer de un alta fallida.

### `Tarea`

Sin cambios. `PresupuestoAprobado` sigue siendo fijo una vez cargado, para todos los roles.

## Valores calculados

| Valor | Fórmula | Dónde |
|---|---|---|
| Ejecutado de un CECO | Suma de `Monto` de las ejecuciones con `Ceco.Id` = Id del CECO (centavos). | `calcularPresupuesto` / `ejecutadoPorCeco` |
| Ejecutado de la tarea | Suma de `Monto` de **todas** las ejecuciones de la tarea, con o sin CECO (centavos). | `calcularPresupuesto` |
| Saldo de la tarea | Aprobado (vacío = 0) − ejecutado. Uno por tarea; puede ser negativo. | `calcularPresupuesto` |
| Supera el aprobado | `ejecutado + monto > aprobado` (con aprobado vacío, siempre). Define el comentario obligatorio. A nivel tarea. | `superaAprobado` |
| Montos superan el aprobado | `suma(montos) > aprobado`, solo con aprobado cargado, en centavos. Igual no supera. Excepción: si la suma guardada ya supera el aprobado, una edición cuya suma final es menor o igual a la guardada no se considera superación. | `montosSuperanAprobado` |
| Total y desglose de la iniciativa | Totales: suma del aprobado, ejecutado y saldo de las tareas no canceladas. Desglose: por CECO normalizado, suma de monto y de ejecutado. | `calcularTotales`, `agruparPorCeco` |

**Eliminado**: el reparto proporcional (`repartirEjecutado`).

La suma de la columna "Ejecutado" de la tabla puede ser menor que el ejecutado de la tarea cuando existen ejecuciones sin CECO (las de la 012).

## Reglas de validación (cambios sobre la 012)

| Regla | Fuente | Dónde se aplica |
|---|---|---|
| Con aprobado cargado, la suma de los montos (guardados con sus ediciones + nuevos) no supera el aprobado; igual se acepta | FR-002 | Formulario (en vivo) y servicio: `crearCecos`, `editarMontos`. |
| Sin aprobado cargado no se valida el tope | FR-003 | — |
| El aprobado que se carga no es menor que la suma de los montos ya cargados (guardados y, en el formulario, también los nuevos y editados) | FR-004 | Formulario y servicio: `cargarAprobado`. |
| Monto de un CECO guardado editado: obligatorio, > 0, a lo sumo 2 decimales | FR-007 | Formulario y servicio: `editarMontos`. |
| Se puede bajar un monto por debajo de lo ejecutado | FR-008 | No hay regla contra el ejecutado. |
| Los CECO guardados no se quitan y su nombre no se edita | FR-009 | Formulario (sin botón, sin campo editable) y servicio (`editarMontos` no recibe nombre). |
| La tarea tiene al menos un CECO para registrar una ejecución | FR-013 | Servicio (`TareaSinCecos`) y panel (el botón no se muestra). |
| La ejecución se imputa a un CECO que pertenece a la tarea | FR-012 | Panel (selector obligatorio) y servicio (`CecoNoElegido`). |
| Sin tope por CECO sobre la ejecución | FR-015 | — |
| Comentario obligatorio si la ejecución supera el aprobado de la tarea (siempre con aprobado vacío) | FR-016 | Sin cambios. |
| Permiso `canManagePresupuesto` para editar montos | FR-011 | Formulario (solo lectura sin permiso) y `TareaFormPanel` antes de escribir. |

## Relaciones

```text
Iniciativa 1 ── N Tarea (aprobado propio, opcional) 1 ── 0..N PresupuestoTarea (CECO: monto editable, ejecutado = suma de sus ejecuciones)
                                                      │                                   1 ── 0..N EjecucionPresupuesto
                                                      └── 0..N EjecucionPresupuesto (historial de la tarea; Ceco vacío en las anteriores a esta feature)
```

- Una ejecución pertenece a una tarea y, si es posterior a esta feature, a un CECO de esa tarea.
- Las ejecuciones sin CECO cuentan en el ejecutado y el saldo de la tarea, aparecen en el historial sin CECO y no suman a ningún CECO ni al desglose de la iniciativa.
- Una tarea Cancelada conserva su presupuesto, deja de sumar en la iniciativa y no recibe ediciones ni ejecuciones.

## Lo que debe preparar la usuaria

1. **Columna `PresupuestoTarea` en `Historial presupuesto`**: búsqueda a la lista **Presupuesto tarea** (columna `Title`), un valor, **no obligatoria**. Si ya existe, verificar el destino y el nombre interno. (P1)
2. **Título visible de la columna del aporte** en `Presupuesto tarea`: cambiarlo a **"Monto"**; el nombre interno no cambia. (P1b)
3. **Nada más**: no hay listas, índices ni permisos nuevos (P2, P3).
4. **No completar** el CECO de las ejecuciones existentes (V2).
