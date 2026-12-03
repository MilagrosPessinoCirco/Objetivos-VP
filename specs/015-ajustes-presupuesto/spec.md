# Feature Specification: Ajustes al presupuesto de la tarea

**Feature Branch**: `015-ajustes-presupuesto`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Ajustes al presupuesto de la tarea: monto por CECO con tope, montos editables y ejecución por CECO. Fuente: pedido de las usuarias después de usar la feature 012, y docs/especificacion-funcional.md RF-15 y C-06 (a actualizar como v1.13). El 'aporte' de cada CECO pasa a llamarse 'monto'; la suma de los montos no puede superar el presupuesto aprobado cuando este está cargado; los montos de los CECO guardados se pueden editar; y las ejecuciones se registran sobre un CECO, sin redistribuirse entre los demás."

**Fuente vigente**: el pedido de las usuarias. Donde difiera de la feature 012, de la reunión 7 o de la especificación funcional v1.12, manda este documento.

**Diseño de referencia**: el prototipo (`docs/Gestion-Objetivos-VP-RRII-prototipo_v5/index.html`) y lo ya implementado en la 012. Se mantienen el orden del formulario de la tarea, la sección Presupuesto del detalle y los paneles; esta spec solo define los cambios. Si el prototipo difiere de lo ya implementado en algo que esta spec no menciona, se debe consultar antes de decidir.

**Modifica**: la feature 012 (formulario de la tarea, sección Presupuesto del detalle de la tarea, panel Registrar ejecución, Historial de presupuesto y sección Presupuesto del detalle de la iniciativa). Todo lo que esta spec no cambia sigue rigiendo como lo define la 012 y la 010.

## Qué cambia respecto de la 012

| # | Antes (012) | Ahora (015) |
|---|-------------|-------------|
| 1 | El dato de cada CECO se llamaba "aporte". | Se llama "Monto" en todas las pantallas, encabezados, errores y documentos. |
| 2 | No se validaba ninguna relación entre los aportes y el aprobado. | La suma de los montos de los CECO de una tarea no puede superar el aprobado, cuando hay aprobado cargado. |
| 3 | Los CECO guardados quedaban en solo lectura. | El monto de cada CECO guardado se puede editar, y la edición vuelve a validar el tope. |
| 4 | Se registraba una ejecución por tarea y el sistema repartía el total entre los CECO en proporción a su aporte. | Cada ejecución se registra sobre un CECO y no se redistribuye. Se elimina el reparto proporcional. |
| 5 | El aprobado queda fijo una vez cargado. | Sin cambios. |
| 6 | Las ejecuciones se guardaban sin CECO. | Las ya cargadas (de prueba) se dejan como están y se muestran sin CECO. |

## Modelo

- Una tarea con "Requiere inversión = Sí" sigue teniendo **un** presupuesto aprobado, **un** ejecutado y **un** saldo, todos sobre el total de la tarea.
- El **presupuesto aprobado** es opcional, propio de la tarea y fijo una vez cargado, para todos los roles, incluido el Administrador. No cambia.
- Los **CECO** con su **monto** (USD) son filas independientes (una por tarea y CECO), opcionales. El nombre del CECO no se edita y los CECO guardados no se quitan; el monto sí se edita.
- **Tope**: con aprobado cargado, la suma de los montos de todos los CECO de la tarea no puede superar el aprobado (igual está permitido). Sin aprobado cargado no se valida.
- Cada **ejecución** se registra sobre un CECO de la tarea: CECO, monto y comentario. El **ejecutado de cada CECO** es la suma de sus ejecuciones. El **ejecutado de la tarea** es la suma de todas las ejecuciones de su historial, incluidas las anteriores a esta feature, que no tienen CECO.
- No hay tope por CECO sobre la ejecución: una ejecución puede superar el monto del CECO.
- **Saldo** = aprobado − ejecutado de la tarea; uno por tarea; puede ser negativo. Con el aprobado vacío se calcula como si fuera 0, igual que en la 012.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cargar y editar los montos de los CECO con tope (Priority: P1)

Quien puede cargar el presupuesto, en el formulario de la tarea, ve el bloque Presupuesto con la columna "Monto (USD)" en lugar de "Aporte (USD)". Con aprobado cargado, el formulario no deja que la suma de los montos lo supere, al agregar un CECO ni al editar un monto. Los CECO guardados muestran su monto editable (el nombre queda fijo y no hay botón para quitarlos).

**Why this priority**: Es el pedido central de las usuarias: que los montos respeten el aprobado y se puedan corregir sin tocar la base.

**Independent Test**: Con una tarea de aprobado 100, agregar un CECO con monto 60 (acepta), agregar otro con 50 (rechaza por superar el aprobado) y con 40 (acepta, suma 100); luego editar el primero a 70 (rechaza) y a 50 (acepta).

**Acceptance Scenarios**:

1. **Given** el formulario de la tarea con "Requiere inversión = Sí", **When** se observa el bloque Presupuesto, **Then** la columna se llama "Monto (USD)" y en ninguna pantalla, encabezado ni error aparece la palabra "aporte".
2. **Given** un aprobado cargado de 100 y montos que suman 100, **When** se guarda, **Then** se acepta (igual a la suma está permitido).
3. **Given** un aprobado cargado de 100 y montos (entre CECO guardados y nuevos) que suman más de 100, **When** se intenta guardar, **Then** no se guarda y se muestra un error de una línea junto al campo.
4. **Given** una tarea con CECO guardados, **When** se abre el formulario, **Then** cada CECO guardado muestra su nombre en solo lectura y su monto editable, sin botón para quitarlo.
5. **Given** un CECO guardado, **When** se cambia su monto a otro valor válido que respeta el tope y se guarda, **Then** el nuevo monto queda guardado y el detalle lo muestra.
6. **Given** un CECO guardado con ejecuciones, **When** se baja su monto por debajo de lo ya ejecutado en ese CECO, **Then** se acepta (siempre que respete el tope de la suma).
7. **Given** una tarea sin aprobado cargado, **When** se cargan CECO y montos de cualquier valor válido, **Then** se aceptan sin validar el tope.
8. **Given** una tarea sin aprobado con montos que suman 80, **When** se carga el aprobado 70, **Then** no se guarda y se muestra un error de una línea; con 80 o más, se guarda y queda fijo.
9. **Given** el alta de una tarea con aprobado y CECO, **When** la suma de los montos supera el aprobado, **Then** no se guarda nada.
10. **Given** un monto vacío, 0, negativo o con más de 2 decimales (en un CECO nuevo o al editar uno guardado), **When** se intenta guardar, **Then** no se guarda y se muestra un error de una línea.
11. **Given** un CECO vacío o repetido en la tarea (sin distinguir mayúsculas ni espacios sobrantes), **When** se intenta guardar, **Then** se rechaza como en la 012.
12. **Given** una tarea con el aprobado ya cargado, **When** se abre el formulario, **Then** el aprobado sigue en solo lectura, también para el Administrador.

---

### User Story 2 - Registrar una ejecución sobre un CECO (Priority: P1)

En el detalle de la tarea, "Registrar ejecución" vuelve a pedir el CECO: un selector con los CECO de la tarea, más Monto y Comentario. La ejecución se suma al ejecutado de ese CECO y al de la tarea, sin repartirse entre los demás.

**Why this priority**: Es el cambio de comportamiento más visible del día a día: cada gasto se imputa al CECO que lo pagó.

**Independent Test**: Con una tarea de aprobado 100 y CECO A (monto 60) y B (monto 40), registrar 30 en A y 20 en B; verificar ejecutado de A = 30, de B = 20, de la tarea = 50 y saldo = 50.

**Acceptance Scenarios**:

1. **Given** una tarea con CECO, **When** se abre "Registrar ejecución", **Then** el panel pide CECO (selector con los CECO de la tarea), Monto (USD) y Comentario.
2. **Given** una ejecución de 30 en el CECO A, **When** se guarda, **Then** el ejecutado de A suma 30, el de los demás CECO no cambia y el de la tarea suma 30.
3. **Given** una tarea sin CECO, **When** se abre el detalle, **Then** no se puede registrar una ejecución.
4. **Given** el CECO sin elegir, o un monto vacío, 0, negativo o con más de 2 decimales, **When** se intenta guardar, **Then** no se guarda y se muestra un error de una línea.
5. **Given** un CECO con monto 40, **When** se registra en él una ejecución de 70, **Then** se acepta: no hay tope por CECO.
6. **Given** una ejecución que hace que el ejecutado total de la tarea supere el aprobado (con el aprobado vacío, toda ejecución), **When** se guarda sin comentario, **Then** no se guarda y se pide el motivo; con comentario, se guarda. El saldo queda negativo y resaltado en rojo.
7. **Given** una ejecución que deja el ejecutado total justo igual al aprobado, **When** se guarda sin comentario, **Then** se guarda.
8. **Given** el saldo, **When** se muestra, **Then** hay uno solo por tarea: aprobado menos ejecutado total.
9. **Given** una persona sin permiso, **When** intenta guardar una ejecución, **Then** no se guarda nada y se muestra "No tenés permiso para realizar esta acción.".

---

### User Story 3 - Ver el presupuesto en el detalle de la tarea y el historial (Priority: P1)

La tabla del detalle de la tarea pasa a tres columnas: CECO, Monto y Ejecutado (lo real de cada CECO). Las tarjetas de aprobado, ejecutado y saldo no cambian. El Historial de presupuesto muestra el CECO de cada ejecución; las ejecuciones anteriores a esta feature se muestran sin CECO.

**Independent Test**: En la tarea del caso anterior, verificar la tabla (A: monto 60, ejecutado 30; B: monto 40, ejecutado 20) y que el historial muestra cada ejecución con su CECO; con una ejecución anterior a la feature, verificar que se muestra sin CECO y suma al ejecutado de la tarea pero a ninguna fila de la tabla.

**Acceptance Scenarios**:

1. **Given** una tarea con CECO, **When** se abre el detalle, **Then** la tabla tiene una fila por CECO con Monto y Ejecutado, sin fila de total y sin saldo por CECO.
2. **Given** una ejecución anterior a esta feature, **When** se abre el detalle, **Then** el ejecutado de la tarea la incluye y la tabla no la atribuye a ningún CECO.
3. **Given** "Historial de presupuesto", **When** se abre, **Then** lista cada ejecución, de la más reciente a la más antigua, con su CECO, monto, comentario, autor y fecha; las anteriores a esta feature, sin CECO. Sin acciones de edición ni de borrado.
4. **Given** una tarea sin CECO, **When** se abre el detalle, **Then** la tabla muestra un estado vacío de una línea.
5. **Given** "Requiere inversión = No", **When** se abre el detalle, **Then** se comporta como en la 012.

---

### User Story 4 - Ver el desglose por CECO en la iniciativa (Priority: P2)

El detalle de la iniciativa muestra el desglose por CECO con las columnas CECO, Monto y Ejecutado, sumados de todas sus tareas no canceladas, agrupando los CECO sin distinguir mayúsculas ni espacios sobrantes.

**Independent Test**: Con una iniciativa de dos tareas (una de ellas cancelada) y un CECO escrito con distinta capitalización en dos tareas no canceladas, verificar la suma de montos y de ejecutados y que la tarea cancelada no suma.

**Acceptance Scenarios**:

1. **Given** una iniciativa con presupuesto, **When** se abre su detalle, **Then** el desglose muestra CECO, Monto y Ejecutado sin la palabra "aporte".
2. **Given** CECO que difieren solo en mayúsculas, minúsculas o espacios sobrantes en distintas tareas, **When** se muestra el desglose, **Then** se agrupan en una fila con la suma de montos y de ejecutados.
3. **Given** una tarea Cancelada, **When** se calcula el desglose, **Then** no suma.
4. **Given** una iniciativa sin presupuesto, **When** se abre, **Then** se comporta como en la 012.

---

### Edge Cases

- Suma de montos igual al aprobado: se acepta.
- Aprobado cargado más tarde menor que la suma de los montos: se rechaza; igual, se acepta.
- Tarea de la 012 cuya suma de montos ya supera el aprobado (no se validaba): el tope se valida solo al agregar o editar un monto o cargar el aprobado; se permite guardar una edición que baje o mantenga la suma aunque siga por encima del aprobado, y se rechaza la que la suba. Guardar otros campos de la tarea no se bloquea. (Decisión de la usuaria, 2026-12-01.)
- Bajar el monto de un CECO por debajo de su ejecutado: se acepta; el ejecutado no cambia.
- Editar varios montos y agregar CECO nuevos en un mismo guardado: el tope se valida sobre la suma final de todos los montos.
- Una ejecución en un CECO supera el monto de ese CECO: se acepta, sin comentario obligatorio por ese motivo; el comentario sigue dependiendo solo del aprobado de la tarea.
- Ejecuciones anteriores a esta feature (sin CECO): cuentan en el ejecutado y el saldo de la tarea, aparecen en el historial sin CECO y no suman al ejecutado de ningún CECO ni al desglose por CECO de la iniciativa.
- Tarea sin CECO: no se puede registrar una ejecución; el panel no se ofrece o informa el motivo en una línea.
- Decimales: los totales y la comparación contra el tope no presentan diferencias de punto flotante (por ejemplo, 33,33 + 33,33 + 33,34 contra un aprobado de 100,00).
- Dos personas editan montos o registran ejecuciones a la vez: ambas ejecuciones quedan en el historial; en el tope manda el último guardado, pero se valida contra los datos vigentes al guardar.
- Falla al guardar: se informa en una línea; reintentar no duplica.
- Una tarea Cancelada o sin permiso: sin edición de montos ni "Registrar ejecución", como en la 012.

## Requirements *(mandatory)*

### Functional Requirements

**Nombre**

- **FR-001**: Toda referencia al "aporte" de un CECO DEBE llamarse "Monto" en pantallas, encabezados, errores, mensajes y documentos (incluido el formulario, el detalle de la tarea, el de la iniciativa y la especificación funcional).

**Tope sobre los montos**

- **FR-002**: Con presupuesto aprobado cargado, la suma de los montos de todos los CECO de la tarea (guardados y nuevos, con los valores a guardar) NO DEBE superar el aprobado, salvo tareas de la 012 cuya suma ya lo supera (ver Edge Cases); la suma igual al aprobado se acepta. Se valida al agregar un CECO y al editar un monto.
- **FR-003**: Sin presupuesto aprobado cargado NO DEBE validarse el tope: se pueden cargar CECO y montos válidos de cualquier valor.
- **FR-004**: Al cargar el aprobado después, DEBE ser mayor que 0, tener a lo sumo 2 decimales y no ser menor que la suma de los montos ya cargados (igual a la suma está permitido). Si se carga en el mismo guardado en que se agregan o editan montos, se compara con la suma final.
- **FR-005**: Los errores del tope DEBEN ser de una línea, junto al campo, y no guardar nada.
- **FR-006**: El presupuesto aprobado DEBE seguir siendo fijo una vez cargado, para todos los roles, incluido el Administrador. No se modifica.

**Edición del monto**

- **FR-007**: El monto de cada CECO guardado DEBE poder editarse desde el formulario de la tarea, con las mismas reglas del monto de un CECO nuevo (obligatorio, mayor que 0, a lo sumo 2 decimales) y el tope de FR-002.
- **FR-008**: Se PUEDE bajar el monto de un CECO por debajo de lo ya ejecutado en ese CECO; la edición no cambia las ejecuciones ni el ejecutado.
- **FR-009**: El nombre del CECO NO DEBE poder editarse y los CECO guardados NO DEBEN poder quitarse. Los CECO nuevos se pueden quitar mientras no se guarden, y las reglas del nombre (obligatorio, texto libre, recortado, sin repetir en la tarea sin distinguir mayúsculas ni espacios sobrantes) no cambian.
- **FR-010**: Al guardar solo DEBEN escribirse los montos que cambiaron y los CECO nuevos; los CECO sin cambios no se tocan ni se duplican.
- **FR-011**: Pueden editar los montos quienes tienen el mismo permiso que la carga del presupuesto en la 012 (el responsable de la tarea, el Accountable de su iniciativa y el Administrador, con los roles de la 010). Quien edita la tarea sin ese permiso ve los montos en solo lectura y sus cambios no se guardan. Antes de guardar, la aplicación DEBE volver a verificar el permiso; sin permiso no guarda nada y muestra "No tenés permiso para realizar esta acción." (Decisión de la usuaria, 2026-12-01.)

**Ejecución sobre un CECO**

- **FR-012**: "Registrar ejecución" DEBE pedir CECO (selector con los CECO de la tarea), Monto (mayor que 0, hasta 2 decimales) y Comentario. El CECO es obligatorio.
- **FR-013**: Sin CECO cargados en la tarea NO DEBE poder registrarse una ejecución.
- **FR-014**: Cada ejecución DEBE imputarse únicamente al CECO elegido; NO DEBE redistribuirse entre los demás. Se ELIMINA el reparto proporcional del ejecutado.
- **FR-015**: Una ejecución PUEDE superar el monto del CECO: NO DEBE haber tope por CECO sobre la ejecución.
- **FR-016**: El comentario DEBE ser obligatorio cuando la ejecución hace que el ejecutado total de la tarea supere el aprobado (con el aprobado vacío, toda ejecución) y opcional en los demás casos. La regla es a nivel tarea y no cambia.
- **FR-017**: Cada ejecución DEBE quedar en el historial con su CECO, fecha y autor que registra el sistema. El historial NO DEBE poder editarse ni borrarse desde la aplicación.

**Cálculos**

- **FR-018**: El ejecutado de cada CECO DEBE ser la suma de las ejecuciones imputadas a él.
- **FR-019**: El ejecutado de la tarea DEBE ser la suma de todas las ejecuciones de su historial, incluidas las anteriores a esta feature que no tienen CECO. El saldo DEBE ser uno por tarea: aprobado (como 0 si está vacío) menos ejecutado total; puede ser negativo y se resalta en rojo, como en la 012.
- **FR-020**: Los valores mostrados y la comparación contra el tope NO DEBEN presentar diferencias de punto flotante.
- **FR-021**: El desglose por CECO de la iniciativa DEBE sumar, por CECO normalizado (sin distinguir mayúsculas ni espacios sobrantes), el monto y el ejecutado de todas sus tareas no canceladas, también en objetivos de otras VP.

**Pantallas**

- **FR-022**: Formulario de la tarea: la columna del bloque se llama "Monto (USD)" y los montos de los CECO guardados son editables; el resto del orden y del patrón de filas no cambia.
- **FR-023**: Detalle de la tarea: la tabla DEBE tener las columnas CECO, Monto y Ejecutado (el real de cada CECO), sin fila de total ni saldo por CECO. Las tarjetas de aprobado, ejecutado y saldo no cambian.
- **FR-024**: Historial de presupuesto: cada ejecución DEBE mostrar su CECO; las anteriores a esta feature se muestran sin CECO.
- **FR-025**: Detalle de la iniciativa: el desglose DEBE mostrar CECO, Monto y Ejecutado.

**Datos**

- **FR-026**: Cada ejecución del historial DEBE referirse al CECO (la fila de "Presupuesto tarea") además de la tarea. Las ejecuciones existentes quedan sin CECO: no se migran ni se les asigna uno.
- **FR-027**: El ejecutado guardado en cada fila de CECO DEBE ser la suma de las ejecuciones de ese CECO, no un reparto.
- **FR-028**: Esta feature NO DEBE crear, modificar ni eliminar listas, columnas ni permisos reales de SharePoint por iniciativa propia. El plan DEBE avisar qué necesita antes de implementarse y la usuaria lo prepara.
- **FR-029**: Cada CECO y cada ejecución siguen conservando fecha y autor de creación (RNF-09).

**Mensajes y diseño**

- **FR-030**: Sin textos de ayuda; mensajes de una línea, en español (Argentina); importes con separador de miles, coma decimal, 2 decimales y prefijo USD (saldo negativo con guion ASCII, como en la 012).
- **FR-031**: NO DEBE modificarse `src/core/ui`. Si ningún componente del Design System cubre un elemento nuevo (por ejemplo, el selector de CECO), se consulta.

**Fuera de alcance**

- **FR-032**: Esta feature NO incluye: saldo por CECO, tope por CECO sobre la ejecución, vista o reporte por CECO, quitar CECO guardados, editar el nombre del CECO, modificar el presupuesto aprobado ni migrar las ejecuciones existentes.

### Key Entities

- **Tarea** (existe): su presupuesto aprobado sigue siendo un dato propio, opcional y fijo una vez cargado; ahora acota la suma de los montos de sus CECO.
- **CECO de la tarea** (lista "Presupuesto tarea"): una fila por tarea y CECO; guarda el monto (editable) y el ejecutado, que pasa a ser la suma de las ejecuciones imputadas a él.
- **Ejecución** (lista "Historial presupuesto"): pertenece a la tarea y, desde esta feature, a un CECO; guarda monto, comentario, fecha y autor. Las anteriores a esta feature no tienen CECO. Solo se agregan.
- **Presupuesto de la tarea / de la iniciativa** (calculados): aprobado, ejecutado total (suma de todo el historial), saldo único, y desglose por CECO con monto y ejecutado.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: En el 100 % de los casos probados con aprobado cargado, un guardado cuya suma de montos supera el aprobado se rechaza sin escribir nada (salvo tareas de la 012 cuya suma ya lo supera), y uno cuya suma es igual o menor se acepta.
- **SC-002**: En el 100 % de los casos probados, cargar el aprobado por debajo de la suma de los montos se rechaza y cargarlo igual o por encima se acepta.
- **SC-003**: Una persona con permiso corrige el monto de un CECO guardado en menos de 1 minuto, sin ayuda externa a la aplicación.
- **SC-004**: Una persona con permiso registra una ejecución sobre un CECO en menos de 30 segundos y la ve de inmediato en el historial, en el ejecutado de ese CECO, en el ejecutado de la tarea y en el saldo.
- **SC-005**: En el 100 % de los casos probados, el ejecutado de cada CECO es exactamente la suma de sus ejecuciones, el de la tarea es la suma de todo el historial (incluidas las ejecuciones sin CECO) y ninguna ejecución modifica el ejecutado de otro CECO.
- **SC-006**: En el 100 % de las pantallas, encabezados, errores y documentos de la feature no aparece la palabra "aporte" referida al CECO.
- **SC-007**: El 100 % de las ejecuciones anteriores a esta feature se conserva sin cambios, cuenta en el ejecutado de la tarea y se muestra sin CECO.
- **SC-008**: El desglose de la iniciativa excluye el 100 % de las tareas Canceladas y agrupa en una fila el 100 % de las variantes de mayúsculas y espacios del mismo CECO.

## Assumptions

- Todo lo que esta spec no cambia rige como en la 012 (habilitación con "Requiere inversión", aprobado opcional y fijo, nombre del CECO libre y sin repetir, alta en un solo paso, historial solo de altas, importes en USD) y como en la 010 (permisos).
- El monto de un CECO sigue siendo obligatorio, mayor que 0 y con a lo sumo 2 decimales, también al editarlo.
- El tope se valida al guardar, sobre la suma final de los montos del formulario; no hay validación en la ejecución.
- En una tarea Cancelada no se editan montos ni se registran ejecuciones, y la Finalizada admite carga, como en la 012.
- Las ejecuciones de la 012 son de prueba: se dejan sin CECO y no se migran. El desglose por CECO de la iniciativa y el de la tarea no las atribuyen a ningún CECO, por lo que su suma puede ser menor que el ejecutado total.
- El saldo de la tarea y la regla del comentario no cambian; solo cambia cómo se imputa y se muestra el ejecutado por CECO.
- La especificación funcional (RF-15 y C-06) se actualiza como v1.13 para reflejar estos cambios; la versión vigente mientras tanto es esta spec.
- Esta feature requiere en SharePoint que el historial de presupuesto pueda referirse al CECO; si hace falta crear o cambiar una columna o permiso, el plan lo avisa y lo prepara la usuaria (FR-028).
