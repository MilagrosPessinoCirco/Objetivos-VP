# Contrato: eliminación de un resultado clave

Firmas de referencia para las tareas; no son código final.

## Permiso (`src/core/utils/Permisos.ts`)

```ts
canDeleteResultadoClave: (accountable?: IPersonValue) => boolean;
// isAdmin || (canWrite && isSamePerson(accountable, currentUser))
```

## Datasources

```ts
recycle(itemId: number): Promise<void>;   // en los de resultado clave y de comentario
```

## Servicio (`src/core/api/ResultadoClave`)

```ts
export interface IResultadoClaveEliminacionService {
	eliminar(iniciativaId: number, resultadoClaveId: number): Promise<void>;
}

export class ResultadoClaveMinimoError extends Error {}      // name: 'ResultadoClaveMinimoError'
export const isResultadoClaveMinimoError: (error: unknown) => boolean;   // compara por name
```

`eliminar`:

1. Lee los resultados clave y toma los de la iniciativa. Si el pedido está y es el único, rechaza con `ResultadoClaveMinimoError`.
2. Lee los comentarios con `getFilteredItems(resultadoClaveId)`.
3. Recicla los comentarios de a uno; corta en la primera falla.
4. Recicla el resultado clave.

En 3 y 4, si `recycle` falla se vuelve a leer la lista: si el elemento ya no está, no es falla. No verifica permisos: lo hace el panel.

## `Panel` (`src/core/ui/patterns/Panel`)

```ts
dismissDisabled?: boolean;   // anula el cierre por cruz, Esc y clic afuera
```

## Componentes (props nuevas, todas opcionales)

| Componente | Prop |
|---|---|
| `ResultadosClaveBloque` | `onDelete?: (draft) => void` (si falta, no hay ícono) |
| `IniciativaFormBody` | `onDeleteResultado?: (resultadoClaveId, nombre) => Promise<void>`; `getSaved?: (key, id?) => ResultadoClave \| undefined` (último guardado) |
| `IniciativaFormPanel` | `onResultadoDeleted?: (nombre) => void` |

- El bloque calcula la cantidad de guardados con los `id` de los borradores que recibe: con menos de 2, el ícono va deshabilitado con el tooltip del mínimo.
- El panel pasa `onDeleteResultado` solo si edita y `permisos.canDeleteResultadoClave(iniciativa.Accountable)`; dentro, `assertPermiso` con `verificar()`, `eliminar` y `onResultadoDeleted`.
- `nombre` es el guardado, no el editado en el borrador.
