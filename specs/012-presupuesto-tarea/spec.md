# Feature Specification: Presupuesto de la tarea por CECO

**Feature Branch**: `012-presupuesto-tarea`

**Created**: 2026-11-26 (corregida el 2026-11-27)

**Status**: Draft

**Input**: User description: "Feature: Presupuesto de la tarea por CECO. Fuente: docs/especificacion-funcional.md v1.12, RF-15 (Presupuesto de la tarea), C-06 (Presupuesto), y los ajustes de RF-11, RF-12, RF-19 y RNF-09 que la acompañan, más el prototipo." Corrección del 2026-11-27: el presupuesto aprobado es un dato propio de la tarea, ingresado a mano; los CECO son filas independientes con su aporte y reparten el ejecutado; ver "Modelo".

**Fuente vigente**: `docs/especificacion-funcional.md` v1.12 (RF-15 y C-06) y lo decidido por las usuarias. Donde difieran, manda este documento.

**Diseño de referencia**: `docs/Gestion-Objetivos-VP-RRII-prototipo_v5/index.html`: sección `t_bud` del detalle de la tarea, sección `i_bud` del detalle de la iniciativa, bloque "Presupuesto" del formulario de la tarea (`tInv`) y bloque "Resultados clave" del formulario de la iniciativa (006) para el patrón de filas. Donde el prototipo muestre otra cosa (un solo CECO, tarjeta CECO, saldo por CECO), manda esta spec.

**Modifica**: el formulario de la tarea (007), que suma el bloque Presupuesto; el detalle de la tarea (007), cuya sección de presupuesto muestra tarjetas y la tabla de CECO; y el detalle de la iniciativa (006). Usa los permisos de la 010.

## Modelo

- Una tarea con "Requiere inversión = Sí" tiene **un** presupuesto aprobado, **un** presupuesto ejecutado y **un** saldo, todos sobre el total de la tarea.
- El **presupuesto aprobado** se ingresa a mano en el formulario de la tarea (USD) y es un dato propio de la tarea. **No es la suma de los aportes de los CECO.** Es **opcional**; si se carga, debe ser mayor que 0. Mientras esté vacío se puede cargar desde la edición de la tarea; una vez cargado queda fijo y en solo lectura (no hay ampliaciones ni modificaciones).
- Los **CECO** con su **aporte** (USD) son filas independientes (una por tarea y CECO), opcionales, que se pueden agregar en cualquier momento. No se valida ninguna relación entre la suma de los aportes y el aprobado: pueden ser menores, iguales o mayores.
- Las **ejecuciones** se registran una vez por tarea, sin elegir CECO: monto y comentario. El ejecutado de la tarea es la suma de las ejecuciones del historial.
- **Saldo** = aprobado de la tarea − ejecutado de la tarea; puede ser negativo. Con el aprobado vacío se calcula como si fuera 0: el saldo es el ejecutado en negativo y las tarjetas muestran USD 0,00 en aprobado.
- El sistema **reparte** el ejecutado total entre los CECO en proporción a su aporte y guarda el resultado en cada CECO. Ejemplo: aportes 80, 10 y 10 con ejecutado 50 dan 40, 5 y 5. No hay saldo por CECO.
- El ejecutado puede superar el aprobado: no se bloquea.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cargar el presupuesto desde el formulario de la tarea (Priority: P1)

Quien puede editar la tarea completa, en el alta o en la edición, "Requiere inversión" y, el bloque Presupuesto, ubicado después de las fechas de inicio y compromiso: encabezado "Presupuesto" siempre visible (con "Agregar CECO" a su derecha solo con "Sí"), campo "Requiere inversión" debajo y, con "Sí", primero el campo "Presupuesto aprobado (USD)", editable mientras esté vacío; debajo, las filas de CECO y Aporte (USD), cada una con botón para quitarla mientras no esté guardada, y un botón "Agregar CECO". Mismo patrón de filas que "Resultados clave" del formulario de la iniciativa (006).

**Why this priority**: Sin aprobado ni CECO no hay presupuesto que mostrar. Es la base de la feature.

**Independent Test**: Crear una tarea con "Requiere inversión = Sí", aprobado 100 y tres CECO (8080 con 10, 8989 con 80, 2031 con 10); verificar que el aprobado es 100 y que los CECO quedan guardados.

**Acceptance Scenarios**:

1. **Given** el formulario de la tarea, **When** "Requiere inversión" está en "No", **Then** no aparece el bloque Presupuesto.
2. **Given** "Sí", **When** se abre el bloque, **Then** se ven el campo "Presupuesto aprobado (USD)" vacío y editable, el botón "Agregar CECO" y cero o más filas. No existe un campo de aprobado calculado como suma de aportes.
3. **Given** "Sí" sin aprobado y sin CECO, **When** se guarda, **Then** la tarea se guarda.
4. **Given** un aprobado de 0 o negativo, **When** se intenta guardar, **Then** no se guarda y se muestra un error de una línea junto al campo.
5. **Given** una fila con CECO vacío, repetido en la tarea (entre las filas nuevas o con un CECO ya guardado, sin distinguir mayúsculas ni espacios sobrantes), o con aporte vacío, 0 o negativo, **When** se intenta guardar, **Then** no se guarda y se muestra un error de una línea junto al campo.
6. **Given** aportes cuya suma es menor, igual o mayor que el aprobado, **When** se guarda, **Then** se acepta sin error y el aprobado y el saldo no cambian.
7. **Given** el alta con aprobado y CECO, **When** se confirma, **Then** la tarea, el aprobado y los CECO se guardan juntos con una sola confirmación; si falla un paso se deshace o se informa, y reintentar no duplica.
8. **Given** la edición de una tarea con el aprobado vacío, **When** se carga el aprobado y se guarda, **Then** queda guardado y pasa a solo lectura.
9. **Given** la edición de una tarea con el aprobado cargado, **When** se abre el formulario, **Then** el aprobado se muestra en solo lectura y no se puede modificar.
10. **Given** la edición de una tarea con CECO guardados, **When** se abre el formulario, **Then** los guardados se muestran en solo lectura (CECO y aporte, sin botón para quitarlos), se pueden agregar CECO nuevos con "Agregar CECO" y los nuevos se pueden quitar mientras no se guarden; al guardar solo se crean los nuevos y los existentes no se tocan ni se duplican.
11. **Given** una tarea con aprobado cargado, CECO o ejecuciones, **When** se intenta cambiar "Requiere inversión" a "No", **Then** el cambio se rechaza con un mensaje de una línea.
12. **Given** un CECO que ya está en otra tarea o que es de otra VP, **When** se lo carga en esta tarea, **Then** se acepta: es texto libre.

---

### User Story 2 - Ver el presupuesto de la tarea y registrar ejecuciones (Priority: P1)

El detalle de la tarea mantiene la sección Presupuesto de la maqueta (encabezado con título, lápiz y flecha de contraer) con las tarjetas "Requiere inversión", "Presupuesto aprobado" (el campo de la tarea), "Presupuesto ejecutado" y "Saldo", una sola vez cada una, y debajo una tabla de tres columnas: CECO, Aporte y Ejecutado (reparto). Encima de la tabla, a la derecha, "Registrar ejecución" e "Historial de presupuesto".

**Independent Test**: Con una tarea de aprobado 100 y aportes 80, 10 y 10, registrar una ejecución de 50 y verificar tarjetas (aprobado 100, ejecutado 50, saldo 50) y tabla (40, 5 y 5).

**Acceptance Scenarios**:

1. **Given** "Requiere inversión = No", **When** se abre el detalle, **Then** la sección muestra solo la tarjeta "Requiere inversión".
2. **Given** "Sí" y ningún CECO, **When** se abre el detalle, **Then** las tarjetas muestran el aprobado de la tarea (USD 0,00 si está vacío) y la tabla muestra un estado vacío de una línea.
3. **Given** "Sí" con CECO, **When** se abre el detalle, **Then** la tabla tiene una fila por CECO con su aporte y su ejecutado, sin fila de total y sin saldo por CECO, y el aprobado de la tarjeta no es la suma de los aportes.
4. **Given** "Registrar ejecución", **When** se abre el panel, **Then** pide solo Monto (USD, mayor que 0) y Comentario, sin selector de CECO.
5. **Given** un monto 0, negativo, vacío o con más de 2 decimales, **When** se intenta guardar, **Then** no se guarda y se muestra un error de una línea.
6. **Given** una ejecución que hace que el ejecutado supere el aprobado de la tarea (con el aprobado vacío, toda ejecución), **When** se guarda sin comentario, **Then** no se guarda y se pide el motivo; con comentario, se guarda. El saldo queda negativo y resaltado en rojo.
7. **Given** una ejecución que deja el ejecutado justo igual al aprobado, **When** se guarda sin comentario, **Then** se guarda.
8. **Given** una tarea con el aprobado vacío, **When** se carga el aprobado después, **Then** el saldo se recalcula contra el aprobado nuevo.
9. **Given** una tarea sin CECO, **When** se registra una ejecución, **Then** el ejecutado queda solo a nivel tarea y no hay reparto. Si se agregan CECO después, el ejecutado total se reparte entre ellos.
10. **Given** "Historial de presupuesto", **When** se abre, **Then** lista cada ejecución, de la más reciente a la más antigua, sin el CECO, por ejemplo "Milagros Pessino registró una ejecución · USD 1.000,00", con comentario y fecha, sin acciones de edición ni de borrado.
11. **Given** el lápiz de la sección, **When** "Requiere inversión" es "Sí" y el usuario puede editar la tarea, **Then** se muestra y abre el panel de edición de la tarea; en otro caso no se muestra.
12. **Given** el detalle, **When** se observa, **Then** no existe "Agregar CECO" ni acciones para editar o borrar CECO o ejecuciones.

---

### User Story 3 - Ver el presupuesto de la iniciativa y su desglose por CECO (Priority: P1)

El detalle de la iniciativa muestra el aprobado, el ejecutado y el saldo totales de sus tareas no canceladas y una tabla de desglose por CECO con tres columnas: CECO, Aporte y Ejecutado, sumados de todas esas tareas. El aprobado total suma el aprobado de cada tarea (no los aportes). La sección nace contraída. Incluye iniciativas de objetivos de otras VP.

**Independent Test**: Con una iniciativa de tres tareas (una cancelada y dos con aprobado distinto de la suma de sus aportes, que comparten un CECO escrito con distinta capitalización), verificar totales y desglose.

**Acceptance Scenarios**:

1. **Given** una iniciativa con presupuesto, **When** se abre su detalle, **Then** el aprobado total es la suma del aprobado de cada tarea no cancelada (no de los aportes), y el ejecutado y el saldo, la suma de los de esas tareas.
2. **Given** una tarea Cancelada con presupuesto, **When** se calculan los totales, **Then** no suma, y su presupuesto sigue visible en la tarea.
3. **Given** CECO que difieren solo en mayúsculas, minúsculas o espacios sobrantes, **When** se muestra el desglose, **Then** se agrupan en una fila con la suma de aportes y de ejecutados.
4. **Given** el mismo CECO en dos tareas, **When** se muestra el desglose, **Then** suma los aportes y los ejecutados de ambas.
5. **Given** una iniciativa sin presupuesto, **When** se abre, **Then** se ve un estado vacío de una línea sin totales en cero engañosos.
6. **Given** la sección, **When** se observa, **Then** no tiene botones de carga.

---

### User Story 4 - Permisos (Priority: P1)

Cargan el presupuesto (aprobado y CECO, desde el formulario) y registran ejecuciones solo el responsable de la tarea, el Accountable de su iniciativa y el Administrador (con rol de escritura para los dos primeros). CargadorObjetivo y los demás no, salvo que sean el responsable o el Accountable. Quien edita la tarea sin este permiso ve el presupuesto en solo lectura. Todos los roles con acceso ven el presupuesto.

**Acceptance Scenarios**:

1. **Given** un Visualizador, **When** abre el detalle, **Then** ve tarjetas, tabla e historial, pero no "Registrar ejecución" ni el lápiz.
2. **Given** un Usuario responsable de la tarea o Accountable de su iniciativa, o un Administrador, **When** abre el detalle, **Then** ve "Registrar ejecución" y el lápiz; un Usuario sin relación con la tarea, no.
3. **Given** una persona sin permiso, **When** intenta guardar el presupuesto o una ejecución (por ejemplo, con el rol cambiado con el panel abierto), **Then** no se guarda nada y se muestra "No tenés permiso para realizar esta acción.".
4. **Given** una tarea Cancelada, **When** se abre su detalle, **Then** ve su presupuesto sin "Registrar ejecución" ni lápiz. En una tarea Finalizada se puede cargar.

---

### Edge Cases

- Aprobado vacío: el aprobado se calcula como 0, el saldo es el ejecutado en negativo y toda ejecución exige comentario.
- Aprobado 0 o negativo: se rechaza. Aprobado ya cargado: no se modifica (ni desde el formulario ni desde el servicio).
- Ejecución que deja el ejecutado exactamente igual al aprobado: saldo 0, comentario opcional.
- Aportes que suman más, menos o lo mismo que el aprobado: sin error y sin cambios en el aprobado ni el saldo.
- CECO cargados o agregados después de las ejecuciones: el ejecutado total acumulado se reparte de nuevo entre todos los CECO, incluido el nuevo, por lo que la parte de los CECO existentes puede cambiar. Es un efecto esperado.
- Sin CECO o con aportes que suman 0: no hay reparto; el ejecutado queda solo a nivel tarea.
- CECO con espacios o distinta capitalización: se guarda recortado; se compara y agrupa sin distinguir mayúsculas ni espacios sobrantes.
- Reparto con resto de centavos: la suma por CECO da siempre el ejecutado total (mayor resto primero; empate por orden de alta).
- Falla al guardar: se informa en una línea; en el alta se deshace o se informa; reintentar no duplica.
- Falla al actualizar el reparto guardado después de registrar una ejecución: la ejecución queda registrada, la pantalla muestra el cálculo desde el historial y el valor guardado se corrige en la próxima ejecución.
- Dos personas registran ejecuciones a la vez: ambas quedan en el historial y los cálculos reflejan la suma.
- Un valor vacío de "Requiere inversión" en tareas existentes se interpreta como "No".
- Decimales: los totales no presentan diferencias de punto flotante.

## Requirements *(mandatory)*

### Functional Requirements

**Habilitación**

- **FR-001**: El presupuesto de la tarea (aprobado, CECO, ejecución y botones) solo existe con "Requiere inversión = Sí". Con "No" la sección del detalle muestra solo la tarjeta "Requiere inversión". Un valor vacío en tareas existentes se interpreta como "No".
- **FR-002**: Con "Sí" la tarea puede guardarse sin aprobado y sin CECO, y completarse después. Cargar presupuesto es deseable pero no obligatorio.
- **FR-003**: El formulario de la tarea (alta y edición) DEBE cargar "Requiere inversión" (No por defecto) y, con "Sí", el bloque Presupuesto (FR-004 a FR-009). El detalle muestra "Requiere inversión" en la sección Presupuesto, una sola vez.
- **FR-003a**: Una tarea con aprobado cargado, CECO o ejecuciones NO DEBE poder pasar a "Requiere inversión = No": el cambio se rechaza con un mensaje de una línea.

**Presupuesto aprobado**

- **FR-004**: Con "Sí", el formulario DEBE mostrar el bloque Presupuesto: primero el campo "Presupuesto aprobado (USD)"; debajo, el patrón de filas de "Resultados clave" (006): los CECO guardados en solo lectura (CECO y aporte, sin botón para quitarlos), filas nuevas con CECO (texto) y Aporte (USD), un botón para quitar cada fila nueva y un botón "Agregar CECO". NO DEBE existir un campo de aprobado calculado como suma de aportes.
- **FR-005**: El presupuesto aprobado es opcional; si se carga, DEBE ser mayor que 0 y tener a lo sumo 2 decimales. Es un dato propio de la tarea, independiente de los aportes.
- **FR-006**: El aprobado ya cargado DEBE mostrarse en solo lectura y NO DEBE poder modificarse (no hay ampliaciones). Mientras esté vacío se puede cargar desde el alta o desde la edición.
- **FR-007**: NO DEBE validarse ninguna relación entre la suma de los aportes y el aprobado.

**CECO y aporte**

- **FR-008**: Los CECO son opcionales y se pueden agregar en cualquier momento, también en la edición. Los ya guardados quedan en solo lectura y su aporte no se modifica. Al guardar solo se crean los nuevos: los existentes no se tocan ni se duplican. Agregar un CECO con ejecuciones previas recalcula el reparto del ejecutado entre todos los CECO, incluido el nuevo (FR-016); es un efecto esperado.
- **FR-009**: El CECO es obligatorio, texto libre (puede ser de otra VP), se guarda recortado y NO DEBE repetirse dentro de la tarea (contra los ya guardados ni entre las filas nuevas) sin distinguir mayúsculas ni espacios sobrantes. Un mismo CECO puede estar en varias tareas. El aporte es obligatorio, mayor que 0 y con a lo sumo 2 decimales. Los errores son de una línea.
- **FR-010**: En el alta, la tarea, el aprobado y los CECO DEBEN guardarse juntos con una sola confirmación, con el criterio de la 006: si falla un paso se deshace lo escrito o se informa, y reintentar no duplica.

**Ejecuciones e historial**

- **FR-011**: "Registrar ejecución" DEBE pedir solo Monto (mayor que 0, hasta 2 decimales) y Comentario, sin selector de CECO, y estar disponible con "Sí" aunque no haya aprobado ni CECO.
- **FR-012**: El comentario DEBE ser obligatorio cuando la ejecución hace que el ejecutado supere el aprobado de la tarea (con el aprobado vacío, toda ejecución) y opcional en los demás casos.
- **FR-013**: Cada ejecución DEBE quedar en el historial de presupuesto de la tarea con fecha y autor que registra el sistema. El historial NO DEBE poder editarse ni borrarse desde la aplicación.
- **FR-014**: La tarea DEBE ofrecer "Historial de presupuesto", disponible para todos los roles que ven la tarea, de la más reciente a la más antigua, sin el CECO en cada registro.

**Cálculos**

- **FR-015**: El ejecutado de la tarea DEBE ser la suma de las ejecuciones del historial y el saldo, el aprobado de la tarea menos el ejecutado (con el aprobado vacío, como si fuera 0). Si el ejecutado supera el aprobado, el saldo se muestra negativo y resaltado en rojo. No hay saldo por CECO.
- **FR-016**: El sistema DEBE repartir el ejecutado total entre los CECO en proporción a su aporte, en centavos enteros, repartiendo el resto (mayor resto primero; empate por orden de alta) para que la suma por CECO dé siempre el ejecutado total. El reparto se calcula desde el ejecutado total acumulado, no ejecución por ejecución. La regla DEBE estar aislada en una sola función. Sin CECO, o con aportes que suman 0, no hay reparto.
- **FR-017**: El presupuesto de la iniciativa DEBE sumar, de sus tareas no canceladas (también en objetivos de otras VP), el aprobado de cada tarea (no los aportes), el ejecutado y el saldo. Su desglose por CECO DEBE sumar, por CECO normalizado, el aporte y el ejecutado de esas tareas.
- **FR-018**: Los valores mostrados NO DEBEN presentar diferencias de punto flotante y DEBEN reflejar siempre los datos: el aprobado, el de la tarea; el ejecutado, el del historial.
- **FR-019**: Después de registrar una ejecución, el sistema DEBE guardar el reparto actualizado en cada CECO (como recálculo de la suma del historial, no como incremento). Si esa escritura falla, la ejecución queda registrada y el valor se corrige en la próxima ejecución.

**Permisos (010)**

- **FR-020**: "Registrar ejecución", el lápiz de la sección y la carga del presupuesto en el formulario DEBEN estar disponibles solo para el responsable de la tarea, el Accountable de su iniciativa (ambos con rol de escritura) y el Administrador; CargadorObjetivo sin relación con la tarea no. Las acciones sin permiso NO DEBEN mostrarse ni reemplazarse por un botón deshabilitado. Quien puede editar la tarea pero no el presupuesto ve en el formulario el bloque Presupuesto en solo lectura (el campo "Requiere inversión" se ve deshabilitado, sin "Agregar CECO") y sus cambios de presupuesto no se guardan.
- **FR-021**: Antes de guardar presupuesto o una ejecución, la aplicación DEBE volver a verificar el permiso; sin permiso NO guarda nada y muestra "No tenés permiso para realizar esta acción.".
- **FR-022**: Todos los roles con acceso DEBEN ver el presupuesto, el historial y los totales.
- **FR-023**: En una tarea Cancelada NO DEBEN ofrecerse "Registrar ejecución", el lápiz ni la carga de presupuesto; el presupuesto sigue visible. En una tarea Finalizada se puede cargar.
- **FR-024**: El permiso de presupuesto es propio de esta feature (`canManagePresupuesto`, un único cálculo en `Permisos.ts`); el de editar la tarea sigue siendo el de la 010. Decisión de la usuaria del 2026-11-30.

**Datos y trazabilidad**

- **FR-025**: El aprobado DEBE guardarse en una columna de la lista Tarea (nombre interno `PresupuestoAprobado`, Número con 2 decimales, no obligatoria); los CECO, en "Presupuesto tarea" (una fila por tarea y CECO, con el aporte y el ejecutado repartido); las ejecuciones, en "Historial presupuesto", referida a la **tarea**, que solo recibe altas. La columna Saldo no se usa. Toda consulta filtra por una columna indexada.
- **FR-026**: Esta feature NO DEBE crear, modificar ni eliminar listas, columnas ni permisos reales de SharePoint por iniciativa propia. El plan DEBE avisar qué necesita y la usuaria lo prepara.
- **FR-027**: Cada CECO y cada ejecución DEBEN conservar fecha y autor de creación (RNF-09).

**Mensajes y diseño**

- **FR-028**: Los botones DEBEN tener título e ícono; sin textos de ayuda; errores de una línea, en español (Argentina).
- **FR-029**: Los importes DEBEN mostrarse con separador de miles, coma decimal, 2 decimales y prefijo USD (por ejemplo "USD 500.000,00"); el saldo negativo con guion ASCII ("USD -1.000,00") (RNF-07).
- **FR-030**: NO DEBE modificarse `src/core/ui`. Si ningún componente del Design System cubre un elemento, se consulta.

### Key Entities

- **Tarea** (existe): suma "Requiere inversión" y su presupuesto aprobado (dato propio, opcional, fijo una vez cargado).
- **CECO de la tarea** (lista "Presupuesto tarea"): una fila por tarea y CECO; guarda el aporte (no se modifica) y el ejecutado repartido (lo recalcula el sistema).
- **Ejecución** (lista "Historial presupuesto", nueva): pertenece a la tarea; guarda monto, comentario, fecha y autor. Solo se agregan.
- **Presupuesto de la tarea / de la iniciativa** (calculados): aprobado (el de la tarea, o la suma de las tareas), ejecutado (suma del historial), saldo y reparto por CECO.

## Success Criteria *(mandatory)*

- **SC-001**: Una persona con permiso crea una tarea con aprobado y los tres CECO del ejemplo (10, 80 y 10) en menos de 2 minutos.
- **SC-002**: Una persona con permiso registra una ejecución en menos de 30 segundos y la ve de inmediato en el historial, el ejecutado, el saldo y el reparto.
- **SC-003**: El 100 % de las ejecuciones que hacen superar el aprobado (o se registran con el aprobado vacío) exige comentario; el 100 % de las demás lo admite vacío.
- **SC-004**: En el 100 % de los casos probados, la suma del reparto por CECO es igual al ejecutado total, sin diferencias de centavos, y el saldo es el aprobado de la tarea menos el ejecutado.
- **SC-005**: El total y el desglose de la iniciativa excluyen el 100 % de las tareas Canceladas, usan el aprobado de cada tarea y agrupan en un CECO el 100 % de las variantes de mayúsculas y espacios.
- **SC-006**: Para cada rol, siendo y no siendo responsable o Accountable, el 100 % de las pantallas muestra las acciones si y solo si el permiso lo habilita; el 100 % de los guardados sin permiso se rechaza sin escribir nada.
- **SC-007**: Ninguna pantalla permite editar o borrar el aprobado cargado, los CECO guardados ni las ejecuciones del historial.
- **SC-008**: La sección de presupuesto del detalle de la tarea y de la iniciativa se muestra en menos de 3 segundos con el volumen de un año (RNF-05).

## Assumptions

- Moneda USD; no hay selector ni conversión. Un CECO es texto libre, sin maestro, sin vista ni reporte por CECO.
- El aporte y el aprobado son mayores que 0.
- Los CECO guardados y el aprobado cargado no se editan ni se borran desde la aplicación; se pueden agregar CECO nuevos. Corregir un valor erróneo queda fuera de alcance (se hace fuera de la aplicación).
- El reparto proporcional es la regla vigente y puede cambiar (por ejemplo, a partes iguales): por eso está aislado en una sola función.
- Una tarea Cancelada conserva su presupuesto visible pero no recibe cargas nuevas.
- El responsable de la tarea y el Accountable de su iniciativa se resuelven igual que en la 010.
- Fuera de alcance: vista o reporte por CECO, presupuesto estimado a nivel de objetivo, ampliaciones, integraciones con SAP, presupuesto en el tablero ejecutivo, y el cumplimiento homologado.
- La lista Tarea no tenía una columna de presupuesto aprobado (verificado en el código): la usuaria crea `PresupuestoAprobado` en Tarea. Si ya existiera una equivalente, se reutiliza y se cambia la constante `CAMPO_APROBADO_TAREA`.
- `PresupuestoAprobado` existe en dos listas distintas con significados distintos: en Tarea es el aprobado de la tarea (`CAMPO_APROBADO_TAREA`); en Presupuesto tarea es el aporte del CECO (`CAMPO_APORTE`).
