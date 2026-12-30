# Contrato: pie del detalle del objetivo

## `ObjetivoIniciativas`

Suma dos props obligatorias:

- `isFormOpen: boolean`
- `onFormOpenChange: (open: boolean) => void`

El "+" llama `onFormOpenChange(true)`; cancelar y guardar, `onFormOpenChange(false)`. El resto de sus
props y su comportamiento no cambian.

## Pie

| Orden | Botón | Condición |
|---|---|---|
| 1 | Cancelar | siempre |
| 2 | Editar | `canEditObjetivo && objetivo` (sin cambios) |
| 3 | Cargar iniciativa | `canCreateIniciativa && objetivo && !names.error` |
