# Quickstart: Ajustes al presupuesto de la tarea

Guía para validar la feature de punta a punta. Se prueba en el workbench hospedado del sitio de desarrollo (el código no tiene mocks de las listas). Los datos de prueba se escriben solo en las listas de desarrollo y con autorización explícita. Parte de los prerrequisitos de la [012](../012-presupuesto-tarea/quickstart.md), que siguen rigiendo.

## Prerrequisitos (a cargo de la usuaria, FR-028)

1. Los de la 012 (columna `PresupuestoAprobado` en `Tarea`, listas, permisos, índices y `RequiereInversion`), ya preparados.
2. **Columna `PresupuestoTarea` en `Historial presupuesto`**: búsqueda a la lista **Presupuesto tarea** (columna `Title`), un valor, **no obligatoria**. La crea la usuaria **antes de la primera prueba**; sin ella la lectura del historial falla. (P1, A3 del plan)
   - Además, en `Presupuesto tarea`, el título visible de la columna del aporte pasa a **"Monto"** (el nombre interno no cambia). (P1b, A5)
3. Las ejecuciones de la 012 **se dejan como están, sin CECO**.
4. Personas de prueba: un Usuario responsable de la tarea, un Usuario sin relación y un Visualizador (más un Administrador).
5. Una iniciativa con dos tareas de prueba con "Requiere inversión = Sí" y una que se cancelará, y **una tarea de la 012 con ejecuciones sin CECO**.

Comando: `npm run build` sin errores (principio V). Sin tests automáticos ni mocks de pantalla, por decisión de la usuaria: se valida con `npm run build` y las pruebas manuales de esta guía.

## Escenarios

| # | Historia | Pasos | Resultado esperado |
|---|---|---|---|
| 1 | US1 | Formulario de la tarea con "Sí": mirar el bloque Presupuesto, el detalle, los paneles y el detalle de la iniciativa. | La columna se llama "Monto (USD)" (formulario) o "Monto" (tablas). En ninguna pantalla, encabezado ni error aparece "aporte". |
| 2 | US1 | Tarea con aprobado 100: agregar CECO A con monto 60 y guardar. | Se guarda. |
| 3 | US1 | Agregar CECO B con 50 (suma 110). | No se guarda; error de una línea en el monto de B: «La suma de los montos no puede superar el presupuesto aprobado.» |
| 4 | US1 | Cambiar B a 40 (suma 100) y guardar. | Se guarda (igual al aprobado se acepta). |
| 5 | US1 | Editar el monto de A a 70. | No se guarda; error de una línea en el monto de A. |
| 6 | US1 | Editar el monto de A a 50 y guardar; reabrir. | Se guarda; el detalle y el formulario muestran 50. El nombre de A no es editable y no hay botón de quitar. |
| 7 | US1 | Editar un monto con 0, negativo, vacío o 3 decimales. | No se guarda; error de una línea. |
| 8 | US1 | Tarea **sin aprobado**: cargar CECO con montos 80 y 50. | Se guarda sin validar el tope. |
| 9 | US1 | Esa tarea: cargar el aprobado 100. | No se guarda; error de una línea en el aprobado: «El presupuesto aprobado no puede ser menor que la suma de los montos.» |
| 10 | US1 | Cargar el aprobado 130 (igual a la suma). | Se guarda y queda fijo y en solo lectura, también para el Administrador. |
| 11 | US1 | En una misma edición de una tarea sin aprobado: agregar un CECO y escribir un aprobado menor que la suma final. | No se guarda nada (el aprobado no queda cargado). |
| 12 | US1 | Alta con aprobado 100 y CECO 60 y 50. | No se guarda nada; error de una línea; no queda una tarea a medias. |
| 13 | US1 | Bajar el monto de un CECO por debajo de lo ya ejecutado en él. | Se acepta; el ejecutado no cambia. |
| 14 | US1 | Quien edita la tarea sin ser responsable, Accountable ni Administrador (CargadorObjetivo sin relación). | Ve el bloque Presupuesto, montos incluidos, en solo lectura. |
| 15 | US1 | Con el panel abierto, quitar el permiso a la persona y guardar un monto editado. | No se guarda; «No tenés permiso para realizar esta acción.» |
| 16 | US1 | Tarea de la 012 cuya suma de montos ya supera el aprobado (ej. aprobado 100, suma 130): editar solo el nombre de la tarea. | Se guarda sin error de tope. |
| 17 | US2 | Tarea con aprobado 100, CECO A (60) y B (40): "Registrar ejecución". | El panel pide CECO (selector con A y B), Monto y Comentario. |
| 18 | US2 | Guardar sin elegir CECO. | No se guarda; «Elegí el CECO.» |
| 19 | US2 | Registrar 30 en A y 20 en B. | Ejecutado de A = 30, de B = 20, de la tarea = 50, saldo = 50. No hay reparto: B no cambia al registrar en A. |
| 20 | US2 | Registrar 70 en un CECO de monto 40. | Se acepta: no hay tope por CECO. |
| 21 | US2 | Una ejecución que hace superar el aprobado de la tarea, sin y con comentario. | Sin comentario no se guarda; con comentario sí; saldo negativo en rojo. Con aprobado vacío, toda ejecución exige comentario. |
| 22 | US2 | Una ejecución que deja el ejecutado justo igual al aprobado. | Se guarda sin comentario. |
| 23 | US2 | Tarea sin CECO. | El botón "Registrar ejecución" no se muestra; la tabla indica «Esta tarea no tiene CECO cargados.» |
| 24 | US2 | Monto 0, negativo, vacío o con 3 decimales. | No se guarda; error de una línea. |
| 25 | US3 | Detalle de la tarea. | La tabla tiene CECO, Monto y Ejecutado (el real de cada CECO), sin fila de total ni saldo por CECO; las tarjetas de aprobado, ejecutado y saldo no cambian de formato. |
| 26 | US3 | Tarea de la 012 con ejecuciones sin CECO. | El ejecutado y el saldo de la tarjeta las incluyen; la tabla no las atribuye a ningún CECO. |
| 27 | US3 | "Historial de presupuesto". | Cada ejecución nueva muestra su CECO («· USD 30,00 · CECO A»); las de la 012 se muestran sin CECO. Sin acciones de editar ni borrar. |
| 28 | US4 | Detalle de la iniciativa con dos tareas que comparten un CECO escrito con distinta capitalización y una tarea cancelada. | El desglose muestra CECO, Monto y Ejecutado sumados por CECO normalizado, sin la tarea cancelada. |
| 29 | Datos | Revisar `Presupuesto tarea` e `Historial presupuesto`. | `Aporte` refleja las ediciones; `PresupuestoEjecutado` de cada CECO = suma de sus ejecuciones tras registrar una nueva; las ejecuciones nuevas traen el CECO y las anteriores no. |
| 30 | Falla | Simular que falla la actualización de `PresupuestoEjecutado` después de registrar. | La ejecución queda registrada y la pantalla calcula desde el historial; el valor guardado se corrige en la próxima ejecución. |
| 31 | Decimales | Montos 33,33 + 33,33 + 33,34 contra un aprobado de 100,00. | Se acepta (suma exacta en centavos). |
| 32 | Alcance | Revisar las pantallas. | Sin saldo por CECO, sin tope por CECO, sin vista por CECO, sin quitar CECO guardados, sin editar su nombre ni el aprobado cargado, sin textos de ayuda. |

## Reglas límite (casos manuales)

Se ejecutan además de los escenarios anteriores. Sobre una tarea con aprobado 100 salvo que se indique otra cosa.

| # | Regla | Pasos | Resultado esperado |
|---|---|---|---|
| L1 | Tope con aprobado | Montos que suman 99,99; 100,00; 100,01. | 99,99 y 100,00 se guardan; 100,01 se rechaza con el error del tope. |
| L2 | Tope sin aprobado | Tarea sin aprobado: montos que suman 1.000.000. | Se guarda sin error. |
| L3 | Aprobado menor que la suma | Tarea sin aprobado con montos que suman 130: cargar aprobado 129,99. | Se rechaza; error de una línea en el aprobado; el aprobado queda vacío. |
| L4 | Aprobado igual a la suma | Mismo caso: cargar 130,00. | Se guarda y queda fijo. |
| L5 | Aprobado mayor que la suma | Otra tarea sin aprobado con suma 130: cargar 130,01. | Se guarda y queda fijo. |
| L6 | Tarea vieja, edición que baja la suma | Aprobado 100, suma guardada 130: bajar un monto para que la suma sea 120 y guardar. | Se guarda aunque siga por encima del aprobado. |
| L7 | Tarea vieja, edición que mantiene la suma | Misma tarea: guardar con los montos sin cambios, o cambiar un monto y compensar en otro (suma 130). | Se guarda. |
| L8 | Tarea vieja, edición que sube la suma | Misma tarea: subir un monto (suma 131) o agregar un CECO. | Se rechaza con el error del tope. |
| L9 | Monto hacia arriba y hacia abajo | Con suma 90: subir un monto a 100 en total; luego bajarlo. | Sube hasta 100 (se guarda); sobre 100 se rechaza; bajar siempre se guarda. |
| L10 | Monto por debajo de lo ejecutado (se prueba con una tarea de la 012 o después de la historia de ejecuciones, US2) | CECO con monto 60 y 40 ejecutados: bajar el monto a 10. | Se guarda; el ejecutado del CECO sigue en 40; el saldo de la tarea no cambia. |
| L11 | Ejecución sin redistribución | CECO A (60) y B (40), registrar 30 en A. | Ejecutado de A = 30, de B = 0, de la tarea = 30; B no se modifica. |
| L12 | Ejecutado por CECO y de la tarea | Después de L11, registrar 20 en B. | A = 30, B = 20, tarea = 50, saldo = 50. |
| L13 | Ejecución sobre el monto del CECO | Registrar 70 en el CECO de monto 40 sin superar el aprobado de la tarea. | Se guarda sin comentario; no hay tope por CECO. |
| L14 | Tarea sin CECO | Tarea con "Sí" y sin CECO. | "Registrar ejecución" no se muestra; la tabla indica «Esta tarea no tiene CECO cargados.». |
| L15 | Historial con y sin CECO | Tarea con una ejecución de la 012 y una nueva con CECO 4100123 de USD 30,00. | La nueva muestra «· USD 30,00 · CECO 4100123»; la vieja muestra solo «· USD …», sin parte de CECO. |
| L16 | Guardado conjunto de aprobado y montos | Tarea sin aprobado: en una sola edición, editar un monto, agregar un CECO y escribir el aprobado. | Con aprobado ≥ suma final: se guarda todo, en el orden montos → CECO → aprobado. Con aprobado < suma final: no se guarda nada y el aprobado queda vacío. |

## Límites conocidos

- Dos personas que editan montos o cargan CECO a la vez pueden superar el aprobado entre las dos (el servicio valida contra lo leído antes de escribir; no es atómico).
- `PresupuestoEjecutado` guardado en tareas con ejecuciones de la 012 puede no coincidir con la suma real por CECO hasta la próxima ejecución; la pantalla nunca lo usa.
- La actualización de `docs/especificacion-funcional.md` (v1.13) queda pendiente de aprobación (D10 del plan).
