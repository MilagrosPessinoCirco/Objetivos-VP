# Data Model: Eliminar un resultado clave

No hay entidades, listas ni columnas nuevas.

```text
Iniciativa 1 ── 1..N ResultadoClave 1 ── 0..N ComentarioResultadoClave
```

| Entidad | Efecto de eliminar |
|---|---|
| `ResultadoClave` | A la papelera. |
| `ComentarioResultadoClave` | Todos los suyos (`ResultadoClaveId`), a la papelera y antes que el resultado clave. |
| `Iniciativa` | No se escribe. Peso y avance se calculan al mostrar. |

## Reglas

- Se puede eliminar solo si la iniciativa tiene más de un resultado clave guardado.
- Un borrador es guardado si tiene `id` o si `getSaved(key)` lo devuelve.

## Estados del formulario

```text
reposo ─ícono→ confirmación ─Cancelar→ reposo
confirmación ─Aceptar→ eliminando (sin cancelar ni cerrar) ─ok→ panel cerrado + aviso
eliminando ─falla→ error con Reintentar ─Reintentar→ eliminando
eliminando ─mínimo o permiso→ error sin Reintentar
```
