# Feature Specification: Eliminar un resultado clave

**Feature Branch**: `019-mejora-resultado-clave`

**Created**: 2026-12-29

**Status**: Draft

**Input**: User description: "Feature 019: eliminar un resultado clave de una iniciativa." Permitir eliminar un resultado clave desde la edición de una iniciativa, con un mínimo de uno, solo para el Administrador y el Accountable de la iniciativa, con confirmación previa, borrando también sus comentarios de seguimiento, con envío a la papelera de reciclaje y reintento ante fallas.

**Modifica**: la 006 (reemplaza FR-010 y la clarificación del 2026-11-19 "¿Se puede quitar un resultado clave ya guardado?", además de lo que de ella dependa en FR-013 y FR-016) y la 010 (suma el permiso de eliminar un resultado clave). Todo lo que esta spec no cambia sigue rigiendo como lo definen esas features.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Eliminar un resultado clave (Priority: P1)

Al editar una iniciativa que tiene más de un resultado clave guardado, el Administrador o el Accountable de la iniciativa elimina uno que ya no corresponde. Antes de borrar, la aplicación pide confirmación. Se eliminan el resultado clave y sus comentarios de seguimiento, que quedan en la papelera de reciclaje del sitio.

**Why this priority**: Es el objetivo de la feature: hoy un resultado clave cargado por error queda para siempre y distorsiona el peso y el avance.

**Independent Test**: Con una iniciativa de tres resultados clave, uno con comentarios, eliminar ese; verificar que quedan dos, que pesan 50 % cada uno, que el avance se recalcula y que el resultado clave y sus comentarios están en la papelera.

**Acceptance Scenarios**:

1. **Given** el panel de edición de una iniciativa con dos o más resultados clave guardados y una persona con permiso, **When** se muestra el bloque "Resultados clave", **Then** cada resultado clave guardado, incluido el primero, tiene un ícono de eliminar.
2. **Given** ese panel, **When** la persona usa el ícono, **Then** se pide confirmación y todavía no se borra nada.
3. **Given** la confirmación abierta, **When** la persona cancela, **Then** no se borra nada y el panel queda como estaba.
4. **Given** la confirmación abierta, **When** la persona confirma, **Then** se eliminan los comentarios del resultado clave y después el resultado clave, se cierra el panel de edición y el detalle muestra el aviso de éxito.
5. **Given** un resultado clave eliminado, **When** se ve el detalle de la iniciativa, **Then** no aparece, y los pesos y el avance corresponden a los que quedan.
6. **Given** una eliminación terminada, **When** la persona vuelve a editar la iniciativa, **Then** el resultado clave eliminado no aparece y los restantes se numeran desde 1.
7. **Given** cambios sin guardar en el panel (en la iniciativa o en otros resultados clave), **When** la persona elimina un resultado clave, **Then** el panel se cierra y esos cambios se descartan.
8. **Given** una eliminación en curso, **When** la persona intenta cancelar o cerrar el panel (botón "Cancelar", cruz, tecla Esc o clic afuera), **Then** el panel sigue abierto hasta que la eliminación termina o falla.

---

### User Story 2 - Mantener al menos un resultado clave (Priority: P1)

Una iniciativa nunca queda con cero resultados clave. Para reemplazar el único que tiene, primero se carga y se guarda el nuevo, y después se elimina el viejo.

**Why this priority**: Sin resultados clave la iniciativa no se puede medir; es una regla de integridad que no puede entregarse después de la eliminación.

**Independent Test**: Editar una iniciativa con un solo resultado clave guardado, agregar otro sin guardar y verificar que el primero sigue sin poder eliminarse; guardar, reabrir y verificar que ahora sí.

**Acceptance Scenarios**:

1. **Given** una iniciativa con un solo resultado clave guardado y una persona con permiso, **When** se muestra el panel, **Then** el ícono de eliminar está deshabilitado y un tooltip explica que debe haber al menos un resultado clave.
2. **Given** un resultado clave guardado y otro agregado sin guardar, **When** se muestra el panel, **Then** el ícono del guardado sigue deshabilitado.
3. **Given** dos resultados clave guardados, pero otra persona eliminó uno mientras el panel estaba abierto, **When** la persona confirma la eliminación del otro, **Then** no se borra nada y se informa en una línea que debe quedar al menos un resultado clave.

---

### User Story 3 - Eliminar solo con permiso (Priority: P1)

El ícono de eliminar lo ven únicamente el Administrador y el Accountable de la iniciativa.

**Why this priority**: La eliminación borra seguimiento; debe estar restringida desde la primera entrega.

**Independent Test**: Abrir la edición de una misma iniciativa como Administrador, como Accountable (Usuario y CargadorObjetivo) y como CargadorObjetivo que no es Accountable, y comparar.

**Acceptance Scenarios**:

1. **Given** un Administrador, sea o no el Accountable, **When** edita la iniciativa, **Then** ve el ícono de eliminar.
2. **Given** el Accountable de la iniciativa con rol Usuario o CargadorObjetivo, **When** la edita, **Then** ve el ícono de eliminar.
3. **Given** un CargadorObjetivo que no es el Accountable, **When** edita la iniciativa, **Then** puede editar los resultados clave pero no ve el ícono de eliminar, ni habilitado ni deshabilitado.
4. **Given** una persona que perdió el permiso con el panel abierto, **When** confirma la eliminación, **Then** no se borra nada y se muestra "No tenés permiso para realizar esta acción.".

---

### User Story 4 - Recuperarse de una falla (Priority: P2)

Si la eliminación falla en algún paso, la persona ve una línea de error con "Reintentar", que completa lo que falta.

**Why this priority**: Evita que una falla parcial deje un resultado clave a medio borrar sin forma de terminar.

**Independent Test**: Bloquear en el navegador las solicitudes de cada paso, confirmar la eliminación, verificar el estado resultante, desbloquear y usar "Reintentar".

**Acceptance Scenarios**:

1. **Given** que falla la lectura de los comentarios, **When** la persona confirma, **Then** no se borró nada y se muestra la línea de error con "Reintentar".
2. **Given** que falla el borrado de un comentario, **When** se interrumpe la eliminación, **Then** el resultado clave queda intacto, parte de sus comentarios ya no está y se muestra la línea de error.
3. **Given** que falla el borrado del resultado clave después de borrar sus comentarios, **When** se interrumpe la eliminación, **Then** el resultado clave sigue visible y sin seguimiento, y se muestra la línea de error.
4. **Given** una línea de error, **When** la persona usa "Reintentar", **Then** se hace solo lo que falta, sin pedir confirmación otra vez.
5. **Given** un elemento que otra persona ya borró, **When** la aplicación intenta borrarlo, **Then** lo toma como borrado y sigue.

---

### Edge Cases

- Resultado clave sin comentarios: se elimina directamente, con la misma confirmación.
- Resultado clave agregado y todavía sin guardar: se descarta como define la 006 (sin confirmación, sin permiso especial y salvo el primero del panel).
- Resultado clave agregado y guardado en un intento anterior que falló en el mismo panel: cuenta como guardado.
- Iniciativa Finalizada o Cancelada: se puede eliminar con las mismas reglas.
- Falla la eliminación: el panel queda abierto y conserva los cambios sin guardar.
- La persona cambia el Accountable en el panel sin guardar: el permiso se calcula con el Accountable guardado.
- Otra persona cambia el Accountable mientras el panel está abierto: el permiso se sigue calculando con el que se cargó; antes de borrar solo se vuelve a leer el rol, como en la 010 (limitación aceptada).
- La persona cierra el panel después de una falla: no se deshace ni se completa nada; puede volver a eliminar, con confirmación.
- Restaurar desde la papelera se hace desde SharePoint; la aplicación no lo ofrece y nunca recrea comentarios.
- Dos personas eliminan a la vez dos resultados clave distintos de una iniciativa que tiene dos: puede quedar en cero (limitación aceptada).

## Clarifications

### Session 2026-12-29

- Q: ¿Se muestra un aviso de éxito después de eliminar? → A: Sí, «El resultado clave "[nombre]" se ha eliminado correctamente.» (FR-012).
- Q: ¿Qué textos se usan? → A: Los de la tabla de FR-018.
- Q: SharePoint responde 400, y no 404, al enviar a la papelera algo que ya no existe; ¿cómo se reconoce? → A: Si falla el borrado, se vuelve a leer; si el elemento ya no está, se toma como borrado (FR-015).
- Q: El panel tapa el aviso de éxito del detalle; ¿dónde se muestra? → A: Se cierra el panel y el aviso se muestra en el detalle. Se pierden los cambios sin guardar (FR-011).

## Requirements *(mandatory)*

### Functional Requirements

**Regla y permiso**

- **FR-001**: La aplicación DEBE permitir eliminar un resultado clave guardado desde el panel de edición de la iniciativa. No se ofrece desde el detalle.
- **FR-002**: Solo DEBE poder eliminarse si la iniciativa tiene más de un resultado clave guardado. Los bloques sin guardar NO cuentan.
- **FR-003**: Con un solo resultado clave guardado, el ícono DEBE mostrarse deshabilitado, con un tooltip que explique el mínimo de uno.
- **FR-004**: Solo DEBEN poder eliminar el Administrador y el Accountable de la iniciativa (con rol de escritura). Ningún otro rol, incluido CargadorObjetivo, puede hacerlo salvo que sea el Accountable. Es el mismo criterio que el permiso de presupuesto de la 012.
- **FR-005**: Sin permiso, el ícono NO DEBE mostrarse (010 FR-011). El deshabilitado de FR-003 solo lo ve quien tiene permiso.
- **FR-006**: El permiso de eliminar DEBE ser propio e identificable dentro de los permisos de la 010, y DEBE volver a verificarse antes de borrar.

**Eliminación**

- **FR-007**: Antes de borrar, la aplicación DEBE pedir confirmación explícita.
- **FR-008**: La eliminación DEBE seguir este orden: (a) volver a leer los resultados clave de la iniciativa y rechazar si solo queda uno; (b) leer los comentarios del resultado clave; (c) borrar los comentarios; (d) borrar el resultado clave.
- **FR-009**: El resultado clave y sus comentarios DEBEN enviarse a la papelera de reciclaje, no borrarse en forma definitiva. Deshacer un alta fallida (006) no cambia.
- **FR-010**: La eliminación NO DEBE escribir ningún otro dato. El peso y el avance se calculan al mostrar, y el detalle de la iniciativa DEBE volver a cargar sus resultados clave.
- **FR-011**: La eliminación es inmediata: no depende de guardar el panel. Al terminar, el panel de edición DEBE cerrarse y los cambios sin guardar se descartan. Si falla, el panel DEBE quedar abierto y conservarlos.
- **FR-011a**: Mientras se elimina, "Cancelar" y el cierre del panel (cruz, tecla Esc y clic afuera) DEBEN estar deshabilitados. Si la eliminación falla, vuelven a habilitarse.
- **FR-012**: Al terminar la eliminación, incluida la completada con "Reintentar", DEBE cerrarse el panel y mostrarse en el detalle «El resultado clave "[nombre]" se ha eliminado correctamente.».

**Fallas**

- **FR-013**: Si falla cualquier paso, la aplicación DEBE mostrar una línea de error con "Reintentar".
- **FR-014**: "Reintentar" DEBE repetir solo lo que falta, sin pedir confirmación otra vez.
- **FR-015**: Un elemento que ya no existe DEBE tomarse como ya borrado.
- **FR-016**: Los comentarios borrados NO DEBEN recrearse, porque se perderían su fecha y su autor.
- **FR-017**: El rechazo por mínimo (FR-008 a) o por permiso (FR-006) DEBE mostrarse en una línea sin "Reintentar", porque reintentar no lo resuelve.

**Textos**

- **FR-018**: Los textos nuevos DEBEN estar en español (Argentina), en una línea y sin textos de ayuda, y ser estos (N es el número del bloque):

  | Uso | Texto |
  |---|---|
  | Tooltip del ícono | Eliminar resultado clave N |
  | Tooltip del ícono deshabilitado y rechazo por mínimo | La iniciativa debe tener al menos un resultado clave. |
  | Título de la confirmación | Eliminar resultado clave |
  | Mensaje de la confirmación | ¿Querés eliminar el resultado clave "[nombre]" y sus comentarios de seguimiento? |
  | Línea de error (las tres fallas) | No se pudo eliminar el resultado clave. |
  | Aviso de éxito | El resultado clave "[nombre]" se ha eliminado correctamente. |

**Documentación**

- **FR-019**: DEBE actualizarse la 006: "Modificada por" en la cabecera; FR-010 y la clarificación del 2026-11-19 tachadas y con enlace a esta spec; y notas de reemplazo en todo lo que diga que un resultado clave guardado no se puede quitar: User Story 5, FR-013 y FR-016 de la spec, el plan (incluida D15), data-model, U2 de research, ui-contracts y los escenarios 41 y 45 del quickstart.
- **FR-020**: DEBE actualizarse la especificación funcional: RF-09, el criterio de pesos de RF-08 y la matriz de RF-19.
- **FR-021**: DEBE sumarse el permiso de eliminar un resultado clave al contrato de permisos de la 010.
- **FR-022**: DEBE corregirse en el manual de usuario la frase "Los resultados clave no se eliminan".
- **FR-023**: DEBEN agregarse tres filas en estado "Previsto" en `docs/plantilla-cambios.md`.

### Key Entities

- **Resultado clave** (006): pertenece a una iniciativa, que debe conservar al menos uno.
- **Comentario de resultado clave** (006): seguimiento con fecha y autor; se elimina junto con su resultado clave.
- **Permiso de eliminar resultado clave**: depende del rol y de ser el Accountable de la iniciativa.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Una persona con permiso elimina un resultado clave en menos de 30 segundos desde la edición de la iniciativa.
- **SC-002**: En el 100 % de las pruebas con un solo usuario, ninguna iniciativa queda sin resultados clave.
- **SC-003**: El ícono de eliminar se muestra si y solo si la persona es Administrador o el Accountable, en el 100 % de los casos probados.
- **SC-004**: Después de eliminar, los pesos y el avance mostrados corresponden a los resultados clave restantes, sin que la persona haga nada más.
- **SC-005**: En cada una de las tres fallas probadas, "Reintentar" completa la eliminación una vez resuelta la causa.
- **SC-006**: El 100 % de los resultados clave y comentarios eliminados se puede restaurar desde la papelera de reciclaje.

## Assumptions

- La edición de la iniciativa y sus resultados clave sigue los permisos de la 010; esta feature no los cambia.
- La relectura de FR-008 (a) reduce, pero no elimina, la posibilidad de quedar en cero con eliminaciones simultáneas.
- No se agregan pruebas automatizadas: el repo no tiene configuración de pruebas. Las fallas se prueban a mano bloqueando solicitudes en el navegador.
- Las listas no cambian: no se crean ni modifican columnas ni permisos.
- Limitación: quitarle a una persona el rol de Accountable mientras tiene el panel abierto no le impide eliminar hasta que vuelva a abrirlo.

## Restricciones para el plan

Indicaciones técnicas del pedido, que el plan y las tareas deben respetar:

- Usar `recycle()` de PnPjs (no `delete()`) para resultados clave y comentarios; `delete()` sigue para deshacer un alta fallida.
- Permiso `canDeleteResultadoClave`, con el mismo criterio que `canManagePresupuesto`.
- Identificar el error del mínimo por `name`, no con `instanceof` (como `isPermisoDenegadoError`).
- Si el tooltip no aparece sobre el botón deshabilitado, detenerse y consultar; no crear un componente nuevo.
- Archivos probables: `ResultadosClaveBloque` (ícono), `IniciativaFormBody` (flujo), `IniciativaFormPanel` (permiso y servicio), `IniciativaDetalle` (recarga), datasources de resultado clave y de comentario (`recycle`), servicio de eliminación y 6 claves de texto nuevas.
- Cada tarea de código termina con `npm run build` sin errores; las props nuevas son opcionales para que cada tarea compile sola.
