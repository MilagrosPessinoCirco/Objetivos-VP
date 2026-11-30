# Research: Presupuesto de la tarea por CECO

Fecha: 2026-11-27 (modelo corregido). Resuelve los puntos abiertos del [plan](./plan.md) contra el código del repo y la spec. No hay `NEEDS CLARIFICATION` pendientes.

## R1. Entidad y datasource de `PresupuestoTarea`

- **Hallazgo**: `PresupuestoTarea` mapeaba `CECO`, `PresupuestoAprobado`, `PresupuestoEjecutado` y `Saldo`. Ninguna otra parte del repo los usa.
- **Decisión**: la fila es "CECO de la tarea": `Aporte` (columna `PresupuestoAprobado` de esa lista, constante `CAMPO_APORTE`) y `PresupuestoEjecutado` (reparto que mantiene el servicio). `Saldo` deja de usarse. Se suma `getFilteredItemsByTareas`.
- **Nombre del aporte**: la usuaria puede renombrar la columna a `Aporte`; se cambia solo `CAMPO_APORTE`.
- **Sin ambigüedad**: `PresupuestoAprobado` también será una columna de la lista **Tarea** (aprobado propio de la tarea). Son columnas de listas distintas con significados distintos; el código usa `CAMPO_APORTE` y `CAMPO_APROBADO_TAREA`.

## R2. Historial de presupuesto

- **Decisión**: lista nueva "Historial presupuesto", con `Title`, **`Tarea`** (búsqueda a la lista Tarea, un valor, indexada, obligatoria), `Monto` (tipo Número con 2 decimales, no Moneda) y `Comentario`. Fecha y autor de `Created` y `Author`. La prepara la usuaria. La columna `PresupuestoTarea` deja de usarse. `Title` lo escribe la app (nombre de la tarea recortado a 255). Constante `CAMPO_TAREA`.

## R3. Aprobado propio de la tarea

- **Hallazgo**: la lista `Tarea` no tiene hoy una columna de presupuesto aprobado (`TareaDataSource` y `Tarea.ts` solo tienen `RequiereInversion`).
- **Decisión**: columna nueva `PresupuestoAprobado` en `Tarea` (Número, 2 decimales, no obligatoria), a cargo de la usuaria (P1). Entidad `Tarea.PresupuestoAprobado` mapeada con `CAMPO_APROBADO_TAREA`; el `select` de `TareaDataSource` la pide, así que la iniciativa la recibe con las tareas que ya carga (sin lecturas extra).
- **Reglas**: opcional; si se carga, > 0; una vez cargado no se modifica. En el alta se escribe con la tarea (`toListItem`); en la edición, con `cargarAprobado` (valida habilitación, rechaza 0 o negativo, rechaza otro valor con `AprobadoYaCargado` y acepta repetir el mismo valor sin escribir, para que un reintento no falle). No se valida la suma de aportes contra el aprobado.
- **Por qué no la suma de aportes**: la usuaria definió el aprobado como dato manual; los CECO desglosan el ejecutado, no determinan el aprobado.

## R4. `RequiereInversion`

- **Decisión**: el formulario carga el campo (No por defecto); un valor vacío se interpreta como "No". El cambio a "No" se rechaza si `tienePresupuesto` (aprobado cargado, CECO o ejecuciones) al guardar.

## R5. Permisos

- **Hallazgo**: `getPermisos(rol, usuario).canUpdateTarea(responsable, accountable)` cubre a CargadorObjetivo y Administrador en cualquier tarea, más amplio de lo pedido para el presupuesto.
- **Decisión (2026-11-30)**: se agrega `canManagePresupuesto(responsable, accountable)`: Administrador, o responsable/Accountable con rol de escritura (CargadorObjetivo sin relación no). El lápiz, "Registrar ejecución" y el formulario usan esa función y el panel o formulario vuelven a verificar antes de guardar.
- **Permisos de lista**: `Presupuesto tarea` e `Historial presupuesto` con Colaborar para Usuario, CargadorObjetivo y Administrador y Lectura para Visualizador (V4). Colaborar incluye crear, editar y eliminar, que el servicio necesita para el reparto guardado y el deshacer de un alta.

## R6. Exactitud de los importes

- **Decisión**: a lo sumo 2 decimales y sumas en centavos enteros (`Math.round(valor * 100)`), con tope de entero seguro. Sin librería decimal.

## R7. Formato de importes (RNF-07)

- **Decisión**: `formatMonto` manual ("USD " + miles con punto + "," + 2 decimales; negativo con guion ASCII). `toLocaleString('es-AR')` no agrupa miles de 4 dígitos en varios navegadores.

## R8. Dónde van las acciones

- **Decisión**: encima de la tabla, a la derecha, "Registrar ejecución" e "Historial de presupuesto" (`Table.toolbar`). Sin "Agregar CECO" en el detalle. El lápiz de la sección abre el panel de edición de la tarea y se muestra siempre con "Sí" y permiso.

## R9. Reparto del ejecutado (FR-016)

- **Decisión**: `repartirEjecutado(aportes, ejecutado)` en centavos: `floor(E · a_i / T)` con `T = Σ a_i` y el resto de a un centavo al mayor resto (empate: orden de alta). La multiplicación puede exceder el entero seguro, así que usa división larga exacta (sin `BigInt`: el target es ES5). Sin CECO o con aportes que suman 0, no hay reparto. Se calcula desde el ejecutado total acumulado.
- **Aislada**: es la única función de reparto; cambiar a partes iguales es cambiar solo ella.
- **Independiente del aprobado**: el reparto usa solo los aportes; el aprobado de la tarea no interviene.

## R10. Reintento sin duplicar y deshacer

- **Ejecución**: si el `add` falla, el servicio lee el historial y busca un elemento propio con `Id` mayor que el último leído, mismo monto y comentario. No compara autor.
- **CECO**: `crearCecos` agrega solo los nuevos y concilia un `add` ambiguo (mismo CECO normalizado y aporte, `Id` mayor); si falla, borra los creados en esa llamada. Un nuevo intento con el mismo CECO se rechaza como repetido: nunca duplica.
- **Aprobado**: `cargarAprobado` con el mismo valor es un no-op, por lo que repetirlo no falla ni duplica.
- **Alta de la tarea** (criterio de la 006): el panel conserva referencias a la tarea (que ya lleva el aprobado), a la primera entrada de avance y a los CECO; si falla un paso, deshace en orden inverso (CECO, entrada, tarea) y, si no puede, informa. Reintentar limpia los CECO del intento anterior y los vuelve a crear.

## R11. Mocks y tests

- **Decisión**: sin mock en pantalla (desvío del principio III, aceptado). El servicio, las reglas, el reparto y las entidades se prueban con datasources falsos inyectados (`npx heft test --clean`).

## R12. Historial de una iniciativa y umbral de vista de lista

- **Hallazgo**: el umbral de vista de lista (5.000 elementos) bloquea las consultas que obligan a recorrer más elementos que el umbral. Una consulta filtrada por una columna **indexada** no se bloquea por el tamaño total mientras el filtro devuelva menos que el umbral.
- **Cómo se trae el presupuesto de una iniciativa**:
  1. Tareas ya cargadas (con su `PresupuestoAprobado`), sin las Canceladas (como máximo 10).
  2. **Una** consulta de CECO: `TareaId eq a or TareaId eq b ...`, sobre `Presupuesto tarea.Tarea` (indexada, P3).
  3. Ejecuciones de esas tareas, en tandas de 40: `TareaId eq a or ...`, sobre **`Historial presupuesto.Tarea`** (indexada, P3). Nunca se lee la lista entera.
  4. Aprobado, ejecutado, saldo, reparto y desglose se calculan en memoria.
- **Cuando la lista crezca**: el total puede superar 5.000 elementos sin problema porque cada consulta filtra por `Tarea` indexada. El límite real es por consulta: si las tareas de una tanda sumaran más de 5.000 ejecuciones, fallaría o se truncaría. **Sin el índice, la consulta falla cuando la lista pasa de 5.000 elementos**: hay que crearlo antes de que crezca. Si una lectura falla, la pantalla muestra el error con "Reintentar"; nunca un total parcial.
- **Si una tanda se acerca al umbral** (se decide entonces): paginar, consultar tarea por tarea en paralelo o guardar un acumulado por tarea.

## R13. Agregar CECO en cualquier momento

- **Decisión**: los CECO guardados quedan en solo lectura y se pueden agregar nuevos desde el formulario en cualquier momento. El aporte de uno guardado no se modifica y el aprobado de la tarea no cambia. Agregar un CECO con ejecuciones previas recalcula el reparto del ejecutado total entre todos los CECO, incluido el nuevo: la parte de los existentes puede cambiar. Es un efecto esperado y documentado.

## Verificaciones pendientes a cargo de la usuaria

| # | Verificación | Resultado |
|---|---|---|
| P1 | Columna `PresupuestoAprobado` en la lista `Tarea` (Número, 2 decimales, no obligatoria) y lista `Historial presupuesto` con `Tarea` (búsqueda a Tarea, indexada, obligatoria), `Monto` (Número, 2 decimales) y `Comentario`. | Pendiente |
| P2 | Permisos de las listas: Colaborar para Usuario, CargadorObjetivo y Administrador; Lectura para Visualizador (cortar herencia). | Pendiente |
| P3 | Índices de `Historial presupuesto.Tarea` y `Presupuesto tarea.Tarea`. | Pendiente |
| P4 | `Tarea.RequiereInversion` sí/no con valor por defecto "No"; tareas existentes en "No" (vacío se interpreta como "No"). | Pendiente |
| V1 | Nombres internos: `Tarea`: `PresupuestoAprobado`; `Presupuesto tarea`: `Tarea`, `CECO`, `PresupuestoAprobado` (aporte; o `Aporte` si se renombra) y `PresupuestoEjecutado`; `Historial presupuesto`: `Tarea`, `Monto`, `Comentario`. | Pendiente |
| V2 | `PresupuestoEjecutado` y `Saldo` no obligatorias en `Presupuesto tarea`. | Pendiente |
| V3 | Todas las columnas de importe son Número con 2 decimales (no Moneda); `Comentario` es texto sin formato. | Pendiente |
| V4 | Permisos de `Presupuesto tarea`: crear, editar `PresupuestoEjecutado` y eliminar (solo para deshacer un alta) con Colaborar; el Visualizador no escribe. | Pendiente |
| V5 | Volumen de ejecuciones por tarea y por año; índice de `Historial presupuesto.Tarea` creado antes de que la lista crezca (R12). | Pendiente |
