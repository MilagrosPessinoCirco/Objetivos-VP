# Research: Eliminar un resultado clave

## U1. ¿Cómo se envía un elemento a la papelera?

- **Decisión**: método `recycle(itemId)` en los dos datasources, con `items.getById(id).recycle()`.
- **Motivo**: está en `@pnp/sp` 4.18.0, ya importado por `pnpjs-presets`.
- **Alternativas**: cambiar `delete()` (rompe el deshacer del alta); sumarlo a `IDatasource` (obliga a todos los datasources).

## U2. ¿Cómo se reintenta solo lo que falta?

- **Decisión**: volver a ejecutar el servicio completo; lee lo que queda y borra eso.
- **Motivo**: no hay que guardar qué se borró.
- **Alternativas**: llevar el avance en el componente (más estado y puede quedar desactualizado).

## U3. ¿Cómo se reconoce "ya no existe"?

- **Verificado (T001, 2026-12-29)**: `recycle()` manda a la papelera; repetido sobre el mismo elemento responde 400, no 404.
- **Decisión (usuaria)**: ante una falla de `recycle`, volver a leer la lista; si el elemento ya no está, se toma como borrado.
- **Alternativas**: reconocer el mensaje del 400 (depende del texto o código de SharePoint).

## U4. ¿Dónde se muestra el aviso de éxito?

- **Hallazgo**: `SuccessNotice` queda por detrás de la capa del `Panel`.
- **Decisión (usuaria, 2026-12-29)**: cerrar el panel y mostrarlo en el detalle.

## U5. Permisos de SharePoint

- **Supuesto a verificar** (quickstart, prerrequisito): las dos listas permiten a Usuario, CargadorObjetivo y Administrador eliminar elementos (nivel Colaborar de la 010), también los creados por otra persona.

## U6. ¿Cómo se bloquea el cierre del panel?

- **Hallazgo**: `Panel` del DS descarta el evento de `onDismiss`, y el `Panel` de Fluent 8 se cierra si el evento no se anula.
- **Decisión (usuaria, 2026-12-29)**: prop `dismissDisabled` en el `Panel` del DS.

## Limitaciones

- El Accountable no se relee antes de borrar (solo el rol, como en la 010): si otra persona lo cambia con el panel abierto, no se detecta.

- Dos eliminaciones simultáneas sobre una iniciativa con dos resultados clave pueden dejarla en cero.
- Si el rechazo por mínimo se debe a que otra persona eliminó, el panel sigue mostrando los bloques que tenía; al reabrirlo se ve lo vigente.
