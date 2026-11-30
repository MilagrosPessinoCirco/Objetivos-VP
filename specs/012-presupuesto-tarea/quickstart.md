# Quickstart: Presupuesto de la tarea por CECO

Guía para validar la feature de punta a punta (modelo corregido el 2026-11-27). Se prueba en el workbench hospedado del sitio de desarrollo (el código no tiene mocks de las listas). Los datos de las pruebas se escriben solo en las listas de desarrollo y con autorización explícita.

## Prerrequisitos (a cargo de la usuaria, FR-026)

1. Columna **`PresupuestoAprobado`** en la lista **`Tarea`** (Número, 2 decimales, **no obligatoria**). Sin ella la lectura de tareas falla. (P1)
2. Lista **`Historial presupuesto`** con `Tarea` (búsqueda a la lista **Tarea**, un valor, indexada y obligatoria), `Monto` (tipo **Número** con 2 decimales, no Moneda), `Comentario` (texto de varias líneas, sin formato) y `Title`. La columna `PresupuestoTarea` ya no se usa. (P1)
3. Permisos de `Presupuesto tarea` e `Historial presupuesto`: herencia cortada, **Colaborar** para Usuario, CargadorObjetivo y Administrador, y **Lectura** para Visualizador (mismo procedimiento del quickstart de la [010](../010-permisos-roles/quickstart.md)). (P2)
4. Índices en `Historial presupuesto.Tarea` y `Presupuesto tarea.Tarea`, creados antes de que las listas crezcan. (P3, R12)
5. `Tarea.RequiereInversion` sí/no con valor por defecto "No"; tareas existentes en "No". (P4)
6. `Presupuesto tarea` con `PresupuestoAprobado` (aporte; o `Aporte` si se renombra y se avisa) y `PresupuestoEjecutado` de tipo Número con 2 decimales; `Saldo` no obligatoria. (V2, V3)
7. Personas de prueba, una por rol (Visualizador, Usuario, CargadorObjetivo y Administrador), más dos Usuarios: uno responsable de la tarea de prueba y otro sin relación con ella.
8. Una iniciativa con 3 tareas de prueba: dos con "Requiere inversión = Sí" y una que se cancelará.

Comandos: `npm run build` sin errores (principio V) y `npx heft test --clean` en verde antes de probar en el sitio.

## Escenarios

| # | Historia | Pasos | Resultado esperado |
|---|---|---|---|
| 1 | US1 | Alta de tarea: poner "Requiere inversión = Sí". | El bloque Presupuesto (debajo de las fechas) muestra "Agregar CECO" en el encabezado, "Presupuesto aprobado (USD)" vacío y editable y ninguna fila. Con "No" se ven solo el encabezado y el campo "Requiere inversión". No hay un aprobado calculado como suma de aportes. |
| 2 | US1 | Con "Sí", guardar sin aprobado y sin CECO. | La tarea se guarda; en el detalle las tarjetas muestran USD 0,00 y la tabla un estado vacío. |
| 3 | US1 | Aprobado 0, negativo o con 3 decimales. | No se guarda; error de una línea junto al campo. |
| 4 | US1 | "Agregar CECO" tres veces: 8080 con 10, 8989 con 80, 2031 con 10, y aprobado 100. | Se guarda; el aprobado de la tarea es USD 100,00. |
| 5 | US1 | Aportes que suman menos (50), igual (100) y más (500) que el aprobado 100. | Se aceptan sin error; el aprobado y el saldo no cambian. |
| 6 | US1 | Quitar una fila nueva antes de guardar. | La fila desaparece; no cambia el aprobado. |
| 7 | US1 | CECO vacío, aporte vacío, 0, negativo o con 3 decimales. | No se guarda; error de una línea. |
| 8 | US1 | CECO repetido: "8080" y " 8080 " o "ceco-a" y "CECO-A". | No se guarda; «Este CECO ya está cargado en la tarea.» |
| 9 | US1 | Guardar el alta con aprobado y CECO. | Con una sola confirmación se guardan la tarea, el aprobado y los CECO. |
| 10 | US1 | Simular una falla al guardar los CECO del alta y reintentar. | Error de una línea; lo escrito se deshace o se informa; el reintento no duplica la tarea, la entrada de avance ni los CECO. |
| 11 | US1 | Editar una tarea con el aprobado vacío y cargarlo. | Queda guardado; al reabrir el formulario se ve en solo lectura. |
| 12 | US1 | Editar una tarea con el aprobado ya cargado. | El aprobado se ve en solo lectura y no se puede modificar. |
| 13 | US1 | Editar una tarea con CECO guardados. | Los guardados se ven en solo lectura (CECO y aporte, sin botón de quitar); "Agregar CECO" disponible. |
| 14 | US1 | Agregar un CECO nuevo a una tarea con CECO y guardar. | Se crea solo el nuevo; los existentes y sus aportes no cambian; el aprobado de la tarea no cambia. Un CECO nuevo que repite uno guardado (también con otras mayúsculas o espacios) no se guarda: «Este CECO ya está cargado en la tarea.» |
| 15 | US1 | Cambiar "Requiere inversión" a "No" con aprobado cargado, con CECO o con ejecuciones. | No se guarda; «No se puede cambiar a "No": la tarea tiene presupuesto cargado.» |
| 16 | US1 | El mismo CECO en otra tarea o de otra VP. | Se acepta. |
| 17 | US2 | Detalle de una tarea con "No". | La sección muestra solo la tarjeta "Requiere inversión". |
| 18 | US2 | Detalle de la tarea del ejemplo (aprobado 100; aportes 10, 80 y 10). | Tarjetas: requiere "Sí", aprobado USD 100,00, ejecutado USD 0,00, saldo USD 100,00; tabla de tres columnas con una fila por CECO; sin tarjeta CECO, sin fila de total, sin saldo por CECO; sin "Agregar CECO". |
| 19 | US2 | "Registrar ejecución" de 50 sin comentario. | Solo pide Monto y Comentario. Se guarda; ejecutado USD 50,00, saldo USD 50,00; tabla: 5, 40 y 5 (por orden de alta). |
| 20 | US2 | Monto 0, negativo, vacío o con 3 decimales. | No se guarda; error de una línea. |
| 21 | US2 | Otra ejecución de 60 (el ejecutado pasa a 110) sin comentario; luego con comentario. | Sin comentario no se guarda: «Explicá el motivo: la ejecución supera el presupuesto aprobado.»; con comentario se guarda y el saldo queda `USD -10,00` en rojo. |
| 22 | US2 | Una ejecución que deja el ejecutado justo en 100. | Se guarda sin comentario; saldo USD 0,00. |
| 23 | US2 | Tarea con aprobado vacío: registrar una ejecución. | Exige comentario; el saldo es el ejecutado en negativo; después de cargar el aprobado, el saldo se recalcula. |
| 24 | US2 | Aportes de tres iguales y ejecuciones que suman 100,01. | El reparto suma exactamente 100,01 (33,34 · 33,34 · 33,33). |
| 25 | US2 | Agregar un CECO después de registrar ejecuciones. | El ejecutado total (sin cambios) se reparte de nuevo entre todos los CECO, incluido el nuevo: la parte de los existentes cambia. Efecto esperado. |
| 26 | US2 | "Historial de presupuesto". | Una entrada por ejecución, la más reciente primero: «Autor registró una ejecución · USD 1.000,00», comentario y fecha; sin CECO; sin acciones de editar ni borrar. |
| 27 | US2 | Lápiz de la sección. | Visible siempre que "Requiere inversión = Sí", la tarea no esté cancelada y el usuario pueda editarla (haya o no aprobado o CECO); abre el panel de edición de la tarea. |
| 28 | US2 | Registrar 0,1 y luego 0,2. | Ejecutado exacto USD 0,30. |
| 29 | US3 | En la iniciativa, abrir "Presupuesto" (nace contraída). | Tarjetas: aprobado = suma del aprobado de cada tarea no cancelada (no de los aportes), ejecutado y saldo; tabla de CECO, Aporte y Ejecutado. |
| 30 | US3 | Una tarea con aportes distintos de su aprobado. | El total de la iniciativa usa el aprobado de la tarea, no la suma de sus aportes. |
| 31 | US3 | Cancelar una tarea con presupuesto. | Deja de sumar en la iniciativa; su presupuesto sigue visible en la tarea, sin acciones de carga. |
| 32 | US3 | El mismo CECO en dos tareas, con " 8080 " y "8080" o "ceco-a" y "CECO-A". | El desglose los agrupa en una fila con la suma de aportes y de ejecutados. |
| 33 | US3 | Iniciativa de un objetivo de otra VP con presupuesto; y una iniciativa sin presupuesto. | Mismo cálculo; la segunda muestra «Las tareas de esta iniciativa no tienen presupuesto cargado.» sin totales. Sin botones de carga. |
| 34 | US4 | Visualizador: abrir una tarea con presupuesto. | Ve tarjetas, tabla e "Historial de presupuesto"; sin "Registrar ejecución" ni lápiz. |
| 35 | US4 | Usuario responsable, Usuario Accountable y Administrador; CargadorObjetivo sin relación con la tarea y Usuario sin relación. | Los tres primeros ven "Registrar ejecución" y el lápiz; los otros dos no. CargadorObjetivo que edita la tarea ve el bloque Presupuesto en solo lectura. |
| 36 | US4 | Con un panel abierto, quitarle el rol de carga a la persona y guardar. | No se guarda; «No tenés permiso para realizar esta acción.» |
| 37 | US4 | Tarea Cancelada con presupuesto; tarea Finalizada. | Cancelada: se ve sin acciones. Finalizada: se puede cargar. |
| 38 | Datos | Revisar `Tarea`, `Presupuesto tarea` e `Historial presupuesto`. | `Tarea.PresupuestoAprobado` solo con el aprobado cargado; una fila por tarea y CECO con el aporte y `PresupuestoEjecutado` (reparto); `Saldo` sin valor; una fila de historial por ejecución con `Tarea`, `Monto`, `Comentario`, fecha y autor del sistema. |
| 39 | Falla | Simular que falla la actualización del reparto después de registrar una ejecución. | La ejecución queda en el historial y la pantalla muestra el cálculo desde el historial; el valor guardado se corrige en la próxima ejecución. |
| 40 | Formato | Importes 1234,5, 12345,67 y -1000. | `USD 1.234,50`, `USD 12.345,67`, `USD -1.000,00`. |
| 41 | Alcance | Revisar las pantallas. | Sin vista por CECO, sin presupuesto en el tablero, sin editar el aprobado cargado, sin textos de ayuda; botones con título e ícono. |

## Lo que queda documentado como límite conocido

- Si alguien cambia `Requiere inversión` a "No" directamente en la lista de SharePoint, con presupuesto cargado, la sección deja de mostrarlo pero el total de la iniciativa sigue sumándolo (R5).
- Dos personas que registran ejecuciones a la vez: ambas se guardan; la regla del comentario se evalúa sobre lo leído antes de cada guardado.
- El `PresupuestoEjecutado` guardado en cada CECO puede estar desactualizado tras una falla parcial; la pantalla nunca lo usa.
- Corregir un aprobado o un aporte erróneo se hace fuera de la aplicación.
