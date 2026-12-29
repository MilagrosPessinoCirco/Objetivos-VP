# Tasks: Eliminar un resultado clave

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/eliminacion.md](contracts/eliminacion.md), [quickstart.md](quickstart.md)

**Tests**: no se agregan pruebas automatizadas (spec).

## Reglas para todas las tareas

- Una tarea por vez, en orden. Cada tarea termina con `npm run build` sin errores.
- Props nuevas **opcionales**. De `src/core/ui` solo se modifica lo que indica T008. No se modifican `useDatasource.ts`, `IDatasource.ts` ni los `delete()` existentes.
- Sin comentarios en el código, sin `any` nuevo, sin dependencias nuevas. Textos solo en `loc/`.
- No se escribe en SharePoint sin autorización.

Rutas cortas: `API` = `src/core/api`; `INI` = `src/webparts/objetivosVp/components/Iniciativa`.

## Phase 1: Setup

- [X] T001 **Primera tarea, antes de modificar cualquier archivo de `src/`**: ejecutar la "Verificación previa de `recycle()`" de [quickstart.md](quickstart.md) por REST desde la consola del workbench de desarrollo, con elementos `ZZ-019` en las listas "Resultado clave" y "Comentario resultado clave". Autorizado solo en desarrollo. Si la persona implementadora no tiene acceso a la consola, pedirle a la usuaria que la ejecute y pegue el resultado. **Si `recycle()` no llega a la papelera, detenerse y consultar.** La limpieza es T025. Resultado (2026-12-29): llega a la papelera; repetido responde 400 (research U3).
- [X] T002 [P] Agregar en `docs/plantilla-cambios.md`, al final de la tabla, tres filas con "Previsto" en la columna Fecha y `019-eliminar-resultado-clave` en Feature: (1) `src/core/utils/Permisos.ts`: permiso `canDeleteResultadoClave`; (2) `ResultadoClaveDataSource.ts`, `ComentarioResultadoClaveDataSource.ts` y sus interfaces: método `recycle`; (3) `ResultadoClaveEliminacionService.ts` y su interfaz: servicio nuevo.

## Phase 2: Foundational (bloquea las historias)

- [X] T003 [P] En `src/core/utils/Permisos.ts`, sumar a `IPermisos` `canDeleteResultadoClave: (accountable?: IPersonValue) => boolean;` y en `getPermisos` devolver `isAdmin || (canWrite && isSamePerson(accountable, currentUser))`. No cambiar otros permisos.
- [X] T004 [P] Sumar `recycle(itemId: number): Promise<void>;` a `API/ResultadoClave/IResultadoClaveDataSource.ts` e implementarlo en `ResultadoClaveDataSource.ts`: `await this._sp.web.lists.getByTitle(this.listTitle).items.getById(itemId).recycle();` en un método `async`.
- [X] T005 [P] Lo mismo que T004 en `API/ComentarioResultadoClave/IComentarioResultadoClaveDataSource.ts` y `ComentarioResultadoClaveDataSource.ts`.
- [X] T006 Crear `API/ResultadoClave/IResultadoClaveEliminacionService.ts` y `ResultadoClaveEliminacionService.ts` (depende de T004 y T005).
  - Interfaz: `eliminar(iniciativaId: number, resultadoClaveId: number): Promise<void>`.
  - En el archivo de la interfaz: `ResultadoClaveMinimoError` (con `name = 'ResultadoClaveMinimoError'` y `Object.setPrototypeOf`) e `isResultadoClaveMinimoError(error: unknown)` que compara por `name`, como `isPermisoDenegadoError` en `Permisos.ts`.
  - Constructor con los dos datasources opcionales (patrón de `API/Usuario/UsuarioRolService.ts`).
  - `eliminar`: (a) `getItems()` de resultados clave filtrados por `Iniciativa?.Id === iniciativaId`; si el pedido está en la lista **y** la lista tiene menos de 2, lanzar `ResultadoClaveMinimoError`; si no está, seguir. (b) `getFilteredItems(resultadoClaveId)` de comentarios. (c) `recycle` de cada comentario, de a uno, con `for...of`. (d) `recycle` del resultado clave.
  - En (c) y (d), si `recycle` falla, volver a leer (`getFilteredItems` o `getItems`): si el elemento ya no está, seguir; si está, relanzar el error original. No capturar errores de (a) ni (b). No verifica permisos ni registra en consola.
- [X] T007 [P] Agregar en `src/webparts/objetivosVp/loc/mystrings.d.ts` y `loc/en-us.js`, junto a las claves `ResultadoClave*`:
  - `ResultadoClaveDeleteTooltip`: "Eliminar resultado clave {0}"
  - `ResultadoClaveMinimo`: "La iniciativa debe tener al menos un resultado clave."
  - `ResultadoClaveDeleteTitle`: "Eliminar resultado clave"
  - `ResultadoClaveDeleteMessage`: "¿Querés eliminar el resultado clave \"{0}\" y sus comentarios de seguimiento?"
  - `ResultadoClaveDeleteError`: "No se pudo eliminar el resultado clave."
  - `ResultadoClaveDeleted`: "El resultado clave \"{0}\" se ha eliminado correctamente."

- [X] T008 [P] Bloqueo del cierre en el `Panel` del Design System (aprobado, plan D8 y Complexity Tracking):
  - `src/core/ui/patterns/Panel/Panel.types.ts`: sumar `dismissDisabled?: boolean;` a `IPanelProps`.
  - `Panel.tsx`: `onDismiss={(event) => { if (dismissDisabled) { event?.preventDefault(); return; } onClose?.(); }}`. No cambiar nada más.
  - Agregar la fila en `docs/design-system-cambios.md` (fecha del día, `patterns/Panel (types, tsx)`, prop `dismissDisabled`, motivo: no cerrar el panel mientras se elimina, feature `019-eliminar-resultado-clave`).
  - Sumar la prop a `IPanelProps` en la sección "Panel" de `docs/design-system-catalog.md`.

**Checkpoint**: compila; la aplicación no cambia.

## Phase 3: User Story 1 - Eliminar un resultado clave (P1) 🎯 MVP

**Goal**: eliminar desde la edición, con confirmación y permiso.

**Independent Test**: quickstart 1 a 4, 18 y 19.

- [X] T009 [US1] En `INI/IniciativaForm/ResultadosClaveBloque/ResultadosClaveBloque.tsx`, sumar `onDelete?: (draft: IResultadoClaveDraft) => void`. Con `onDelete` y `draft.id !== undefined`, mostrar en `styles.bloqueHeader` el mismo botón que "Quitar" (`Tooltip` + `Button iconOnly variant="secondary" size="small" style={REMOVE_BUTTON_STYLE}` + `FigmaIcon name="deletePrimary"`), con `strings.ResultadoClaveDeleteTooltip` (`{0}` = número del bloque) como tooltip y `aria-label`, y `onClick={() => onDelete(draft)}`. "Quitar" no cambia.
- [X] T010 [US1] En `INI/IniciativaForm/IniciativaForm.tsx` (`IniciativaFormBody`), sumar `onDeleteResultado?: (resultadoClaveId: number, nombre: string) => Promise<void>` (depende de T008 y T009).
  - Estados: `porConfirmar` y `porEliminar` (`{ id: number; nombre: string } | undefined`), `isDeleting`, `deleteFailed`.
  - Pasar `onDelete` al bloque solo si existe `onDeleteResultado`. `nombre` = `Nombre` del elemento de `resultadosClave` con ese `id` (no el texto editado).
  - Confirmación: `ConfirmacionModal` con `strings.ResultadoClaveDeleteTitle` y `strings.ResultadoClaveDeleteMessage` (`{0}` = nombre), `isSaving={false}`; al aceptar, cerrar el modal y ejecutar `eliminar(seleccion)`, donde `seleccion` es el valor de `porConfirmar` (no usar el nombre `objetivo`, que ya existe en el formulario).
  - `eliminar`: pone `isDeleting`, limpia `deleteFailed`, `saveFailed` y `permisoDenegado`, guarda `porEliminar` y llama `onDeleteResultado`. Si falla, `deleteFailed = true` e `isDeleting = false`. Si termina bien no actualiza estado (el panel se cierra).
  - Con `isSaving || isDeleting`: mostrar `SpinnerCentrado saving`, ocultar el contenido con `OcultarAlGuardar` y deshabilitar "Guardar cambios".
  - Con `isDeleting`: deshabilitar el botón "Cancelar" y pasar `dismissDisabled={isDeleting}` al `Panel` (FR-011a). Si falla, los dos vuelven a habilitarse.
  - Con `deleteFailed`: `MessageBar type="error"` con `strings.ResultadoClaveDeleteError`, junto al error de guardado. `save` limpia `deleteFailed`.
- [X] T011 [US1] En `INI/IniciativaForm/IniciativaFormPanel.tsx`, sumar `onResultadoDeleted?: (nombre: string) => void` (depende de T003, T006 y T010).
  - Tomar `permisos` además de `verificar` de `usePermisos()`.
  - Pasar `onDeleteResultado` a `IniciativaFormBody` solo si `iniciativa` existe y `permisos.canDeleteResultadoClave(iniciativa.Accountable)`.
  - Dentro: `assertPermiso((await verificar()).canDeleteResultadoClave(iniciativa.Accountable))`; `await new ResultadoClaveEliminacionService().eliminar(iniciativa.Id as number, resultadoClaveId)`; `onResultadoDeleted?.(nombre)`.
- [X] T012 [US1] En `INI/IniciativaDetalle/IniciativaDetalle.tsx`, pasar al `IniciativaFormPanel` `onResultadoDeleted`: `setIsFormOpen(false)`, `getResultados()` y `setNoticeMessage(Utils.replaceAll(strings.ResultadoClaveDeleted, '{0}', nombre))` (depende de T011).

**Checkpoint**: se elimina de punta a punta; con un solo resultado clave el servicio rechaza y se ve la línea de error genérica.

## Phase 4: User Story 2 - Mantener al menos uno (P1)

**Goal**: el único guardado no se puede eliminar.

**Independent Test**: quickstart 5 a 7 y 10.

- [X] T013 [US2] En `ResultadosClaveBloque.tsx`: `const soloUnoGuardado = drafts.filter((draft) => draft.id !== undefined).length < 2;`. En ese caso el botón de T009 va `disabled` y el `Tooltip` muestra `strings.ResultadoClaveMinimo` (el `aria-label` no cambia).
- [X] T014 [US2] En `IniciativaFormPanel.tsx` y `IniciativaForm.tsx`, contar como guardados los creados en un intento fallido (depende de T011 y T013).
  - Body: prop `getSaved?: (key: number, id?: number) => ResultadoClave | undefined`. Pasar al bloque `drafts.map((draft) => ({ ...draft, id: draft.id ?? getSaved?.(draft.key)?.Id }))`; el nombre de la confirmación es `getSaved?.(draft.key, draft.id)?.Nombre`, con el valor de T010 como respaldo.
  - Panel: `getSaved` devuelve `resultadosCreados.current[key]`, o el elemento con ese `id` de `vigentes.current ?? masters.resultadosClave`.
- [X] T015 [US2] En `IniciativaForm.tsx`, reemplazar `deleteFailed` por `deleteError?: 'falla' | 'minimo'` y mostrar `strings.ResultadoClaveMinimo` cuando `isResultadoClaveMinimoError(error)` (depende de T014).
- [X] T016 [US2] Verificar en el navegador (riesgo R1) que el tooltip aparece sobre el botón deshabilitado (quickstart 5). **Si no aparece, detenerse y consultar**: no crear un componente ni modificar `src/core/ui`.

**Checkpoint**: ninguna iniciativa queda en cero con un solo usuario.

## Phase 5: User Story 3 - Solo con permiso (P1)

**Goal**: ícono y borrado solo para Administrador y Accountable. El ícono y la verificación ya están en T011.

**Independent Test**: quickstart 8, 9 y 15.

- [X] T017 [US3] En `IniciativaForm.tsx`, sumar `'permiso'` a `deleteError` y mostrar `strings.PermisoDenegado` cuando `isPermisoDenegadoError(error)` (depende de T015).

**Checkpoint**: el rechazo por falta de permiso muestra su mensaje.

## Phase 6: User Story 4 - Recuperarse de una falla (P2)

**Goal**: completar una eliminación interrumpida.

**Independent Test**: quickstart 11 a 14.

- [X] T018 [US4] En `IniciativaForm.tsx`, cuando `deleteError === 'falla'`, sumar al `MessageBar` `actions={<Button variant="secondary" onClick={() => { if (porEliminar) { eliminar(porEliminar); } }}>{strings.TareasRetry}</Button>}`, sin volver a confirmar. Los errores `'minimo'` y `'permiso'` no llevan acción (depende de T017).

**Checkpoint**: las tres fallas se recuperan.

## Phase 7: Polish y documentación

Los cambios en la 006 y la 010 los pide FR-019 y FR-021; no se toca `spec.md` ni `plan.md` de la 019.

- [X] T019 [P] `specs/006-resultados-clave/spec.md`: agregar en la cabecera "**Modificada por**: `specs/019-eliminar-resultado-clave/spec.md` (se pueden eliminar resultados clave guardados)."; tachar con `~~` FR-010 y la respuesta "¿Se puede quitar un resultado clave ya guardado?" del 2026-11-19, con enlace a la 019; y agregar "Reemplazado por la [019](../019-eliminar-resultado-clave/spec.md)." en User Story 5 (descripción, Independent Test y escenario 2), FR-013 y FR-016.
- [X] T020 [P] Agregar la misma nota en `specs/006-resultados-clave/`: `data-model.md` ("Un resultado clave guardado no se quita…"), `plan.md` (Constraints, filas "Descartar" y "Error \"al menos uno\"", apartados "Estado" y "Edición", y D15), `research.md` (U2), `quickstart.md` (escenarios 41 y 45) y `contracts/ui-contracts.md` ("los ya guardados no se pueden quitar").
- [X] T021 [P] `specs/010-permisos-roles/contracts/permisos.md`: sumar `canDeleteResultadoClave` a `IPermisos`, y en "Verificación al guardar" la fila `IniciativaFormPanel.tsx` eliminar resultado clave → `canDeleteResultadoClave(iniciativa.Accountable)` (Administrador, o Accountable con rol de escritura).
- [X] T022 [P] `docs/especificacion-funcional.md`: aplicar los textos de RF-08, RF-09 (descripción y último criterio) y la fila de RF-19 que figuran en "Documentación" de [plan.md](plan.md); en la tabla inicial, subir "Versión" a 1.14 con la fecha del día y cambiar "Archivo" a `Especificacion_Funcional_Gestion_Portfolio_VP_v1.14.docx`. Mostrar el diff a la usuaria.
- [X] T023 [P] En `src/webparts/objetivosVp/components/ManualUsuario/manualContent.ts` y `manual/src/manual.html`, reemplazar "Los resultados clave no se eliminan y no tienen límite de cantidad." por "Los guardados se pueden eliminar si la iniciativa tiene más de uno; solo pueden hacerlo el Administrador y el Accountable. No hay límite de cantidad.". Después ejecutar `node manual/build.mjs` para regenerar `manual/Manual_de_Usuario_Objetivos_VP.html` (no editarlo a mano). Si el script informa imágenes faltantes, detenerse y avisar.
- [ ] T024 Recorrer [quickstart.md](quickstart.md) completo en el sitio de desarrollo, con datos `ZZ-019`. El escenario 15 requiere que la usuaria cambie el rol. Informar lo que no se haya podido probar.
- [ ] T025 **Tarea final**: limpiar en desarrollo lo creado con prefijo `ZZ-019`, y solo eso: primero comentarios, después resultados clave y por último iniciativas (listas "Comentario resultado clave", "Resultado clave" e "Iniciativa"), enviándolos a la papelera. Si la prueba creó comentarios de iniciativa, incluirlos antes que las iniciativas. Informar qué se limpió.

## Dependencies & Execution Order

```text
T001 → T002, T003, T004, T005, T007, T008 → T006 → US1 (T009→T012) → US2 (T013→T016) → US3 (T017) → US4 (T018) → T019–T023 → T024 → T025
```

Las historias son secuenciales porque comparten `IniciativaForm.tsx`.

## Parallel Opportunities

- Después de T001: T002, T003, T004, T005, T007 y T008 (archivos distintos).
- T019 a T023.

## Implementation Strategy

- **MVP**: Phases 1 a 3. No publicar sin las Phases 4 y 5: son P1 y completan el mínimo y los mensajes.
- **Entrega**: después, US4 y la documentación.
