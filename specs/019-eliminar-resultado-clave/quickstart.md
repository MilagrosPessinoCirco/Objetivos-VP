# Quickstart: Eliminar un resultado clave

## Verificación previa de `recycle()` (antes de tocar `src/`)

En cualquier página del sitio de desarrollo (`<origen>/sites/<sitio>/...`), pegar en la consola del navegador:

```js
(async () => {
  const web = location.origin + location.pathname.split('/').slice(0, 3).join('/');
  const json = 'application/json;odata=nometadata';
  const ctx = await fetch(`${web}/_api/contextinfo`, { method: 'POST', headers: { Accept: json } });
  const info = await ctx.json().catch(() => ({}));
  const digest = info.FormDigestValue;
  console.log('sitio', web, '| contextinfo', ctx.status, '| código', digest ? 'ok' : 'vacío');
  if (!digest) return;

  const call = async (method, url, body) => {
    const r = await fetch(`${web}/_api/${url}`, {
      method,
      headers: { Accept: json, 'Content-Type': json, 'X-RequestDigest': digest },
      body: body ? JSON.stringify(body) : undefined
    });
    return { status: r.status, data: await r.json().catch(() => ({})) };
  };
  const items = (lista) => `web/lists/getByTitle('${encodeURIComponent(lista)}')/items`;
  const probar = async (lista, datos) => {
    const alta = await call('POST', items(lista), datos);
    console.log(lista, '| alta', alta.status, alta.data.Id);
    if (!alta.data.Id) { console.log(JSON.stringify(alta.data)); return; }
    const baja = await call('POST', `${items(lista)}(${alta.data.Id})/recycle`);
    console.log(lista, '| recycle', baja.status, baja.data.value);
    const papelera = await call('GET', `web/recyclebin(guid'${baja.data.value}')`);
    console.log(lista, '| en papelera', papelera.status, papelera.data.Title);
    const repetido = await call('POST', `${items(lista)}(${alta.data.Id})/recycle`);
    console.log(lista, '| recycle repetido', repetido.status, JSON.stringify(repetido.data));
  };
  await probar('Resultado clave', { Title: 'ZZ-019 recycle', Nombre: 'ZZ-019 recycle' });
  await probar('Comentario resultado clave', { Title: 'ZZ-019 recycle', Comentario: 'ZZ-019 recycle' });
  console.log('FIN');
})();
```

Esperado en las dos listas: `recycle` 200, `en papelera` 200 con el título `ZZ-019 recycle`, y `recycle repetido` 400 (research U3). **Si el elemento no llega a la papelera, detenerse y consultar.**

## Prerrequisitos

- `npm run build` sin errores y `npm run start` contra el sitio de desarrollo.
- Personas: Administrador; Usuario y CargadorObjetivo que sean Accountable; CargadorObjetivo que no lo sea.
- Iniciativas de prueba de la VP RRII con 1 y con 3 resultados clave, algunos con comentarios, todas con nombres que empiecen con `ZZ-019` (iniciativas, resultados clave y comentarios). Solo en el sitio de desarrollo.
- En las dos listas, los tres roles de escritura pueden eliminar elementos de otra persona (research U5).

Para simular fallas: DevTools → Red → bloquear solicitudes, con el patrón de la solicitud indicada.

## Escenarios

| # | Pasos | Resultado esperado |
|---|---|---|
| 1 | Editar la iniciativa de 3 como Administrador | Ícono de eliminar en los tres, incluido el primero. |
| 2 | Usar el ícono y Cancelar | No se borra nada. |
| 3 | Aceptar sobre uno con comentarios | Panel cerrado, aviso de éxito, quedan 2 con peso 50 %, avance recalculado; el resultado clave y sus comentarios en la papelera. |
| 4 | Cambiar el nombre de la iniciativa sin guardar y eliminar otro | El cambio se descarta. |
| 5 | Editar la iniciativa de 1 | Ícono deshabilitado; el tooltip del mínimo aparece al pasar el mouse (R1). |
| 6 | Agregar uno sin guardar | El guardado sigue deshabilitado; el nuevo se puede quitar. |
| 7 | Guardar y reabrir | Los dos se pueden eliminar. |
| 8 | Accountable con rol Usuario y con CargadorObjetivo | Ven el ícono. |
| 9 | CargadorObjetivo que no es Accountable | Edita, sin ícono. |
| 10 | Con 2, abrir el panel en dos pestañas y eliminar uno distinto en cada una | La segunda muestra el mensaje del mínimo, sin Reintentar, y no borra nada. |
| 11 | Bloquear la lectura de comentarios (`*ResultadoClaveId*`) y eliminar; desbloquear y Reintentar | Primero línea de error y nada borrado; después se completa sin confirmar de nuevo. |
| 12 | Con 2 comentarios, anotar el Id del más viejo y bloquear `*getByTitle('Comentario*resultado*clave')/items(<Id>)/recycle*`; eliminar | Se borra el comentario más nuevo, falla el otro: línea de error y el resultado clave queda. Desbloquear y Reintentar completa. |
| 13 | Bloquear `*getByTitle('Resultado*clave')/items(*)/recycle*` (no alcanza a la lista de comentarios) y eliminar | Queda visible y sin seguimiento; Reintentar completa. |
| 14 | Con la confirmación abierta, borrar ese resultado clave o un comentario desde SharePoint y Aceptar | Termina con éxito. |
| 15 | La usuaria quita el rol con el panel abierto; Aceptar | "No tenés permiso para realizar esta acción.", sin Reintentar. |
| 16 | Iniciativa Cancelada con 2 | Se puede eliminar. |
| 17 | Cargar una iniciativa nueva forzando un alta fallida | Se deshace como antes, con `delete()`. |
| 18 | Con red lenta (DevTools), eliminar y probar "Cancelar", la cruz, Esc y el clic afuera | El panel sigue abierto hasta que termina. |
| 19 | Abrir otro panel de la aplicación y cerrarlo con la cruz y con Esc | Se cierra como siempre. |

Los nombres de lista están en `src/core/utils/Constants.ts`.
