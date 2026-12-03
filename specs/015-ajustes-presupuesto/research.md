# Research: Ajustes al presupuesto de la tarea

Fecha: 2026-12-01. Resuelve los puntos abiertos del [plan](./plan.md) contra el código del repo y la spec. No hay `NEEDS CLARIFICATION` pendientes; las confirmaciones con la usuaria están en "A confirmar" del plan.

## R1. Referencia de la ejecución al CECO

- **Hallazgo**: `EjecucionPresupuesto` solo tiene `Tarea` (`CAMPO_TAREA`). La 012 anotó que la columna `PresupuestoTarea` de `Historial presupuesto` "deja de usarse"; el pedido dice que el historial "vuelve a referirse al CECO (línea de Presupuesto tarea)".
- **Decisión**: propiedad `Ceco` (búsqueda) con la constante `CAMPO_CECO = 'PresupuestoTarea'`, no obligatoria. Lectura con `select`/`expand` de `PresupuestoTarea/Id` y `PresupuestoTarea/Title`. Escritura de `PresupuestoTareaId` solo si hay CECO.
- **Por qué no obligatoria**: las ejecuciones de la 012 se dejan sin CECO (FR-026). La obligatoriedad la impone el servicio al registrar.
- **A verificar (P1)**: que la columna exista con ese nombre y apunte a "Presupuesto tarea". Si el nombre difiere, cambia una constante.

## R2. Ejecutado por CECO y de la tarea

- **Decisión**: ejecutado de un CECO = suma de las ejecuciones cuyo `Ceco.Id` es el `Id` de la fila; ejecutado de la tarea = suma de todo el historial, incluidas las ejecuciones sin CECO. Se calcula siempre en memoria desde el historial; `PresupuestoEjecutado` guardado se mantiene como dato derivado (FR-027).
- **Consecuencia**: con ejecuciones sin CECO (las de la 012), la suma de la columna "Ejecutado" de la tabla puede ser menor que el "Presupuesto ejecutado" de la tarjeta. Es lo pedido y se documenta (spec, Edge Cases).
- **Desglose de la iniciativa**: `agruparPorCeco` no cambia; suma por CECO normalizado el monto y el ejecutado de cada CECO, que ahora es el real.

## R3. Eliminar el reparto proporcional

- **Hallazgo**: `repartirEjecutado` y `mulDiv` (división larga por falta de `BigInt` en ES5) solo se usan para el reparto; no hay otras referencias.
- **Decisión**: eliminarlos junto con la rama de reparto de `crearCecos` y reemplazar `sincronizarReparto` por una sincronización de suma por CECO. `crearCecos` ya no relee ejecuciones: un CECO nuevo nace con `PresupuestoEjecutado = 0` porque no puede tener ejecuciones antes de existir.
- **Costo**: menos código y menos lecturas.

## R4. Tope entre montos y aprobado

- **Decisión**: regla pura `montosSuperanAprobado(aprobado | undefined, montos[])` en centavos (sin aprobado, nunca supera). Tres puntos de aplicación en el servicio (`crearCecos`, `editarMontos`, `cargarAprobado`) y la misma regla en el formulario para validar en vivo.
- **Mensajes**: uno al cambiar montos con aprobado cargado («La suma de los montos no puede superar el presupuesto aprobado.») y otro al cargar el aprobado («El presupuesto aprobado no puede ser menor que la suma de los montos.»). Ambos de una línea.
- **Dónde se muestra en el formulario**: con aprobado guardado, en el monto de cada fila nueva o editada; con el aprobado escrito pero no guardado, en el campo del aprobado.
- **Datos de la 012**: una tarea puede tener hoy una suma mayor que el aprobado. Solo se valida cuando se agrega o edita un monto o se carga el aprobado, sobre la suma final: guardar otros campos de la tarea no se bloquea. **Excepción aprobada (A1)**: si la suma guardada ya supera el aprobado, se permite una edición que baje o mantenga la suma, aunque siga por encima; una que la suba se rechaza.

## R5. Orden de escritura en la edición

- **Problema**: el aprobado es irreversible una vez cargado; si se cargara antes que los montos y estos lo superaran, la tarea quedaría con un aprobado fijo incompatible.
- **Decisión**: tarea → `editarMontos` → `crearCecos` → `cargarAprobado` al final. Mientras el aprobado esté vacío, los montos se guardan sin validar; `cargarAprobado` valida contra la suma final ya guardada. Si el aprobado ya estaba cargado, `editarMontos` y `crearCecos` lo usan como tope.
- **Alta**: el aprobado viaja con la tarea (como en la 012); `crearCecos` lo lee de la lista y valida; si falla, el alta se deshace como hoy.

## R6. Edición de montos: qué se escribe

- **Decisión**: `editarMontos` escribe `Aporte` solo en las filas cuyo monto cambió; el nombre del CECO y las demás filas no se tocan. Repetir la misma edición es idempotente, por lo que no hace falta conciliar un `edit` ambiguo.
- **Ejecutado**: bajar un monto por debajo de lo ejecutado se acepta (FR-008); no se valida contra el ejecutado y no se modifica ninguna ejecución.

## R7. Permiso para editar montos

- **Decisión del 2026-12-01 (spec FR-011)**: el mismo permiso que la carga del presupuesto, `canManagePresupuesto`. El formulario ya deja el bloque en solo lectura sin ese permiso y `TareaFormPanel` ya lo verifica antes de escribir; solo hay que incluir las ediciones de monto en la condición. No hay permiso nuevo.

## R8. Selector de CECO y estado sin CECO

- **Hallazgo**: `Dropdown` del DS (`options`, `value`, `required`, `errorMessage`) ya se usa en el formulario de la tarea; no hay elementos sin componente.
- **Decisión**: selector en el panel de ejecución, sin valor inicial; el servicio rechaza una tarea sin CECO o un `cecoId` que no sea de la tarea. El botón "Registrar ejecución" no se muestra si la tarea no tiene CECO; la tabla ya informa «Esta tarea no tiene CECO cargados.».

## R9. Historial con CECO

- **Decisión**: el CECO va en el `subject` de `ActivityItems`: "· USD 1.000,00 · CECO 4100123". El nombre se resuelve con la lista de CECO de la tarea (por `Ceco.Id`), con el `Title` de la búsqueda como alternativa; las ejecuciones sin CECO muestran solo el monto. Sin cambios en el componente del DS.

## R10. Textos

- **Decisión**: solo cambian los textos visibles; los identificadores `Aporte` del código se conservan (regla de no renombrar sin necesidad funcional). Se reutilizan los recursos existentes del "monto" de la ejecución (`PresupuestoFieldAmount`, `PresupuestoRuleAmount*`) y se eliminan los del "aporte" para no duplicar leyendas. Un solo idioma (`en-us.js`).

## R11. Pruebas automáticas

- **Aclaración de la usuaria**: los archivos de test de la 012 los eliminó ella a propósito, porque no los quiere dentro del proyecto.
- **Decisión**: sin tests automáticos ni mocks de pantalla, por decisión de la usuaria; no se agregan tests ni configuración de Jest ni se restauran los de la 012. Validación: `npm run build` y las pruebas manuales del [quickstart](./quickstart.md).

## Verificaciones pendientes a cargo de la usuaria

| # | Verificación | Resultado |
|---|---|---|
| P1 | Columna `PresupuestoTarea` en `Historial presupuesto`: búsqueda a "Presupuesto tarea", un valor, no obligatoria. | Pendiente |
| P2 | Permisos de lista: sin cambios (Colaborar en "Presupuesto tarea" para Usuario, CargadorObjetivo y Administrador). | Pendiente de confirmar que siguen así |
| V1 | Nombres internos de las columnas usadas (ver plan). | Pendiente |
| V2 | Las ejecuciones de la 012 se dejan sin CECO. | Confirmado por la spec |
