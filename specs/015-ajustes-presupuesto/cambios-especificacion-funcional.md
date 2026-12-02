# Cambios propuestos a docs/especificacion-funcional.md (v1.12 → v1.13)

**Propuesta, sin aplicar.** No se modifica `docs/` hasta que la usuaria la apruebe. Refleja los ajustes de la feature 015 (`specs/015-ajustes-presupuesto/spec.md`) sobre el presupuesto de la tarea: "Monto" en lugar de "aporte", tope de la suma de montos, montos editables y ejecución sobre un CECO. La v1.12 todavía describe el modelo anterior a la 012 (presupuesto aprobado por línea); esta propuesta también lo alinea con el modelo vigente (aprobado propio de la tarea, CECO con monto).

## Encabezado

- Versión: `1.12 · 27/11/2026` → `1.13 · <fecha de aprobación>`.
- Archivo: `Especificacion_Funcional_Gestion_Portfolio_VP_v1.12.docx` → `..._v1.13.docx`.

## 1.x Glosario · CECO (línea 118)

- `Centro de costo al que se imputa una inversión. Una tarea puede imputar a varios CECO y un mismo CECO puede estar en varias tareas.` → sin cambios.

## RF-15 · Presupuesto de la tarea

**Descripción**: reemplazar los dos primeros párrafos por:

> El presupuesto nace en las tareas, donde se desglosa la acción (medios, imagen, proveedores, importación). Cada tarea con "Requiere inversión = Sí" tiene un presupuesto aprobado propio, opcional, y puede repartirse en uno o más CECO: por cada CECO se carga un monto. Durante el seguimiento se registran las ejecuciones, cada una sobre un CECO. Un mismo CECO puede aparecer en varias tareas.
>
> El presupuesto aprobado se carga una vez y no se modifica, tampoco por el Administrador. Con aprobado cargado, la suma de los montos de los CECO no puede superarlo (igual se acepta); sin aprobado no se valida. El monto de un CECO guardado se puede corregir, también por debajo de lo ya ejecutado en él; el nombre del CECO no se edita y los CECO guardados no se quitan. Cada ejecución se registra con el botón "Registrar ejecución" eligiendo el CECO, el monto y el comentario, y queda en el historial de presupuesto. Si se gasta más de lo aprobado, el desvío no cambia el aprobado: queda a la vista en el saldo negativo y se explica en el comentario. La iniciativa muestra el total sumado de sus tareas y el detalle por CECO (C-06).

**Criterios de aceptación**: reemplazar los de "línea" por:

- Los campos de presupuesto solo se habilitan con Requiere inversión = Sí. Con Sí, la tarea puede guardarse sin CECO y completarse después.
- Cada CECO lleva un nombre y un monto; ambos son obligatorios en cuanto se agrega el CECO. El monto es mayor que 0, con a lo sumo 2 decimales.
- Con presupuesto aprobado cargado, la suma de los montos no lo supera. Al cargar el aprobado después, no puede ser menor que la suma de los montos.
- El presupuesto aprobado no se edita una vez cargado.
- El monto de un CECO guardado se puede editar; el nombre no y los CECO guardados no se quitan.
- La ejecución se registra sobre un CECO. No hay tope por CECO. Puede superar el aprobado de la tarea: el saldo negativo muestra el desvío. Si la ejecución deja el ejecutado de la tarea por encima del aprobado (o no hay aprobado), el comentario es obligatorio y explica el motivo.
- Sin CECO cargados no se puede registrar una ejecución.
- El historial de presupuesto no se edita ni se borra. Las ejecuciones anteriores a esta versión se muestran sin CECO.
- Cargan y modifican el presupuesto (incluidos los montos) el responsable de la tarea, el accountable de su iniciativa y el Administrador (RF-19).

**Campos del CECO de la tarea** (antes "Campos de la imputación de presupuesto"):

| Campo | Oblig. | Tipo | Regla / observación |
|---|---|---|---|
| ID | Sí | Autonumérico |  |
| Tarea | Sí | Referencia |  |
| CECO | Sí | Texto | Centro de costo. Puede ser de otra VP. No se edita después de guardado. |
| Monto | Sí | Moneda | Se carga al agregar el CECO y se puede editar. Mayor que 0. La suma de los montos no supera el aprobado de la tarea cuando está cargado. |
| Ejecutado | — | Calculado | Suma de las ejecuciones imputadas a ese CECO (C-06). |

**Campos del historial de presupuesto**: la fila `Línea (CECO)` pasa a:

| Campo | Oblig. | Tipo | Regla / observación |
|---|---|---|---|
| CECO | Sí (desde v1.13) | Referencia | CECO de la tarea sobre el que se registra. Vacío en las ejecuciones anteriores. |

Y `Comentario`: `Obligatorio si la ejecución deja el ejecutado de la tarea por encima del presupuesto aprobado (o sin aprobado); opcional en el resto.`

## C-06 · Presupuesto

Reemplazar la celda por:

> Por cada tarea:<br>• Aprobado = el presupuesto aprobado propio de la tarea (vacío = 0 en los cálculos).<br>• Ejecutado = suma de todas las ejecuciones de su historial, con o sin CECO.<br>• Saldo = aprobado − ejecutado (uno por tarea; puede ser negativo si hay desvío).<br>Por cada CECO de la tarea:<br>• Monto = el cargado al agregar el CECO (editable). Con aprobado cargado, la suma de los montos no lo supera.<br>• Ejecutado = suma de las ejecuciones imputadas a ese CECO. No hay saldo por CECO.<br>Presupuesto de la iniciativa (aprobado, ejecutado y saldo) = suma de los de sus tareas no canceladas, también en iniciativas de otras VP. El desglose por CECO suma, por CECO (sin distinguir mayúsculas ni espacios sobrantes), monto y ejecutado de esas tareas.

## Modelo de datos (líneas 693 a 709)

- `TAREA ||--o{ PRESUPUESTO_TAREA : "0..N (una por CECO)"` → sin cambios.
- Entidad "Imputación de presupuesto" → "CECO de la tarea": `Pertenece a una tarea y corresponde a un CECO, con su monto. Tiene 0..N ejecuciones imputadas.`
- "Historial de presupuesto": `Pertenece a una tarea y, desde la v1.13, a un CECO de esa tarea. Cada registro es una ejecución. Solo se agregan registros.`

## Todo el documento

Reemplazar "aporte" por "Monto" cuando se refiera al monto de un CECO. No tocar "aporte" del resultado clave (C-03).
