# Implementation Plan: Eliminar un resultado clave

**Branch**: `019-mejora-resultado-clave` | **Date**: 2026-12-29 | **Spec**: [spec.md](spec.md)

**Input**: `specs/019-eliminar-resultado-clave/spec.md`

## Summary

Un ícono de eliminar en cada resultado clave guardado del panel de edición de la iniciativa. Un servicio nuevo hace la eliminación (relectura, comentarios, resultado clave) con `recycle()`; como relee antes de cada paso, "Reintentar" es volver a llamarlo. Al terminar se cierra el panel, el detalle recarga los resultados clave y muestra el aviso.

## Technical Context

**Language/Version**: TypeScript y React 17 sobre SPFx 1.22.2 (versiones de `package.json`).

**Primary Dependencies**: PnPjs `@pnp/sp` 4.18.0 (`items.getById(id).recycle()`), Design System de `src/core/ui`. Sin dependencias nuevas.

**Storage**: listas de resultado clave y de comentario de resultado clave; sin cambios de columnas ni permisos.

**Testing**: `npm run build` (incluye lint) por tarea; validación manual con [quickstart.md](quickstart.md). Sin pruebas automatizadas (spec).

**Target Platform**: SharePoint Online, navegador de escritorio.

**Project Type**: webpart SPFx (Heft).

**Performance Goals**: eliminar en menos de 30 s (SC-001); los comentarios se borran de a uno.

**Constraints**: `src/core/ui` solo cambia en `Panel` (Complexity Tracking); textos en `loc/`; props nuevas opcionales; no se tocan `delete()`, `useDatasource.ts` ni `IDatasource.ts`.

**Scale/Scope**: 0 rutas; 1 prop nueva en `Panel`; 1 servicio nuevo; 2 datasources; 4 componentes; 1 permiso; 6 claves de texto.

## Constitution Check

| Principio | Estado | Verificación |
|---|---|---|
| I. Plataforma | Cumple | Sin dependencias nuevas. |
| II. La interfaz no se inventa | Cumple | Reutiliza el botón `deletePrimary` del bloque, `Tooltip`, `ConfirmacionModal`, `MessageBar` y `SuccessNotice`. El cambio en `Panel` queda en Complexity Tracking y en `docs/design-system-cambios.md`. |
| III. Datos desacoplados | Cumple | El componente usa un servicio con interfaz sobre los datasources. Sin mock: las dos listas ya están validadas. |
| IV. Simplicidad | Cumple | Sin estado de avance del borrado: la relectura alcanza para reintentar. |
| V. Validación | Cumple | Cada tarea termina con `npm run build`. |

Revisado después del diseño: un cambio en `src/core/ui`, registrado en Complexity Tracking.

## Project Structure

```text
specs/019-eliminar-resultado-clave/
├── spec.md, plan.md, research.md, data-model.md, quickstart.md
├── contracts/eliminacion.md
└── tasks.md                      (/speckit-tasks)

src/core/utils/Permisos.ts                                   canDeleteResultadoClave
src/core/ui/patterns/Panel/{Panel.tsx, Panel.types.ts}        dismissDisabled
src/core/api/ResultadoClave/
├── IResultadoClaveDataSource.ts, ResultadoClaveDataSource.ts          recycle
├── IResultadoClaveEliminacionService.ts                               nuevo
└── ResultadoClaveEliminacionService.ts                                nuevo
src/core/api/ComentarioResultadoClave/
└── IComentarioResultadoClaveDataSource.ts, ComentarioResultadoClaveDataSource.ts   recycle
src/webparts/objetivosVp/
├── loc/en-us.js, loc/mystrings.d.ts
└── components/Iniciativa/
    ├── IniciativaForm/ResultadosClaveBloque/ResultadosClaveBloque.tsx
    ├── IniciativaForm/IniciativaForm.tsx                    (IniciativaFormBody)
    ├── IniciativaForm/IniciativaFormPanel.tsx
    └── IniciativaDetalle/IniciativaDetalle.tsx
```

**Structure Decision**: se mantiene la estructura actual. La hoja de estilos del bloque no cambia.

## Interfaz y Design System

**Diseño de referencia**: `docs/Gestion-Objetivos-VP-RRII-prototipo_v5/index.html`, bloque "Resultados clave" del panel de cargar y editar iniciativa: botón `trashBtn` "Eliminar resultado clave N" (líneas 1021 y 1313) y su condición `canDel: ix > 0` (línea 2321).

**Diferencia consciente con el prototipo (usuaria, 2026-12-29)**: el prototipo oculta el botón en el primer resultado clave. Aquí se muestra también en el primer resultado clave guardado, deshabilitado cuando queda uno solo, porque la regla es de mínimo y no de posición. Los borradores sin guardar siguen como en la 006.

**Design System**: `src/core/ui`

### Mapeo elemento → componente

| Elemento | Componente | Observaciones |
|---|---|---|
| Ícono de eliminar | `Button` `iconOnly` `secondary` `small` + `FigmaIcon` `deletePrimary` + `Tooltip` | Mismo `bloqueHeader` y estilo que "Quitar". `disabled` con un solo guardado. |
| Confirmación | `ConfirmacionModal` (usa `Modal`) | Título y mensaje de FR-018; botones Aceptar y Cancelar. |
| Borrado en curso | `SpinnerCentrado saving` + `OcultarAlGuardar` | Igual que al guardar; "Guardar cambios" deshabilitado. |
| Línea de error | `MessageBar` `error` con `actions` = `Button` `secondary` | "Reintentar" reutiliza `strings.TareasRetry`. Sin acción en rechazo por mínimo o permiso. |
| Aviso de éxito | `SuccessNotice` del detalle | Con el panel ya cerrado. |

### Elementos sin componente en el Design System

Ninguno. **Riesgo R1**: el tooltip sobre un botón deshabilitado puede no aparecer. Se verifica en la tarea del bloque; si no aparece, detenerse y consultar.

## Decisiones

- **D1. Servicio**: `ResultadoClaveEliminacionService.eliminar(iniciativaId, resultadoClaveId)`. Contrato en [contracts/eliminacion.md](contracts/eliminacion.md).
- **D2. Reintento sin estado**: cada llamada relee. El mínimo se verifica solo si el resultado clave todavía existe, para que un reintento después de un borrado cuya respuesta se perdió no se rechace.
- **D3. Ya no existe**: SharePoint responde 400 al reciclar algo que ya no existe (verificado en T001), así que no se mira el código. Si un `recycle` falla, se vuelve a leer su lista: si el elemento ya no está, se sigue; si está, se relanza el error.
- **D4. Permiso**: `canDeleteResultadoClave(accountable)` = Administrador, o rol con escritura y Accountable. Se verifica con `verificar()` en el primer intento y en cada reintento, con el Accountable guardado.
- **D5. Guardados en un intento fallido**: el panel expone `getSaved(key, id)`, con el último guardado de cada borrador; el formulario completa el `id` de esos borradores antes de pasarlos al bloque y toma de ahí el nombre guardado. Así cuentan como guardados y dejan de poder descartarse.
- **D6. Cierre**: al terminar, `IniciativaDetalle` cierra el panel, recarga los resultados clave y muestra el aviso. No hace falta actualizar borradores ni referencias del panel.
- **D7. Sin aviso al panel por fallas parciales**: el detalle se recarga solo cuando la eliminación termina.
- **D8. Cierre bloqueado durante el borrado**: `Panel` suma `dismissDisabled?: boolean`. Con `true`, su `onDismiss` llama a `preventDefault()` y no avisa a `onClose`. Ignorar `onClose` desde el formulario no alcanza, porque el `Panel` de Fluent se oculta igual si no se anula el evento. "Cancelar" se deshabilita en el formulario.

## Documentación (FR-019 a FR-023)

| Archivo | Cambio |
|---|---|
| `specs/006-resultados-clave/spec.md` | "**Modificada por**: 019" en la cabecera; FR-010 y la clarificación del 2026-11-19 tachadas, con enlace a esta spec. |
| `specs/006-resultados-clave/spec.md` (además) | Nota de reemplazo en User Story 5, FR-013 y FR-016. |
| `specs/006-resultados-clave/{data-model,plan,research,quickstart}.md` y `contracts/ui-contracts.md` | Nota "Reemplazado por la 019" donde dicen que un guardado no se quita. |
| `specs/010-permisos-roles/contracts/permisos.md` | `canDeleteResultadoClave` en `IPermisos` y en "Verificación al guardar". |
| `docs/especificacion-funcional.md` | Textos propuestos abajo; suma la versión siguiente a la 1.13. |
| `manualContent.ts`, `manual/src/manual.html` | Reemplazar "Los resultados clave no se eliminan y no tienen límite de cantidad.". El HTML publicado se regenera con `node manual/build.mjs`; no se edita a mano. |
| `docs/plantilla-cambios.md` | Tres filas con "Previsto" en la columna Fecha: permiso; `recycle` en los dos datasources; servicio nuevo. |

Textos propuestos:

- **RF-09, descripción**: "Al editar se pueden agregar y modificar, y eliminar los ya guardados mientras quede al menos uno."
- **RF-09, último criterio**: "Un resultado clave guardado lo pueden eliminar el Administrador y el accountable de la iniciativa, con confirmación, si la iniciativa tiene más de uno. Se eliminan también sus comentarios de seguimiento, y todo queda en la papelera de reciclaje."
- **RF-08, primer criterio**: "Al agregar o cancelar una iniciativa, o al agregar o eliminar un resultado clave, el sistema recalcula el peso de los demás del mismo nivel."
- **RF-19, fila nueva de la matriz**: "Eliminar un resultado clave | — | Accountable de la iniciativa | Accountable de la iniciativa | Sí".
- **Manual**: "Los guardados se pueden eliminar si la iniciativa tiene más de uno; solo pueden hacerlo el Administrador y el Accountable. No hay límite de cantidad."

## Complexity Tracking

| Desvío | Por qué | Alternativa descartada |
|---|---|---|
| Prop opcional `dismissDisabled` en `src/core/ui/patterns/Panel` | FR-011a. Aprobado por la usuaria el 2026-12-29. Sin la prop, los demás paneles no cambian. | Deshabilitar solo "Cancelar": la cruz, Esc y el clic afuera seguirían cerrando el panel. |
