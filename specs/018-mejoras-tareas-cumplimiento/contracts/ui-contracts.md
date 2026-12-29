# UI Contracts: Mejoras de tareas y cumplimiento

## Funciones públicas nuevas (`resultadoClaveUtils.ts`)

```ts
getNivelIniciativa(resultados: ResultadoClave[]): EstadoResultadoClave
getNivelIniciativaProyectado(resultados: ResultadoClave[]): EstadoResultadoClave
getNivelObjetivo(objetivoId: number | undefined, iniciativas: Iniciativa[], resultados: ResultadoClave[]): EstadoResultadoClave
getNivelObjetivoProyectado(objetivoId: number | undefined, iniciativas: Iniciativa[], resultados: ResultadoClave[]): EstadoResultadoClave
```

Mismas firmas que `getAvanceIniciativa*` / `getAvanceObjetivo*`. Reglas en [data-model.md](../data-model.md).

## `NivelCumplimientoChip` (`components/shared/NivelCumplimientoChip/NivelCumplimientoChip.tsx`)

```ts
interface INivelCumplimientoChipProps { estado: EstadoResultadoClave; }
```

Dibuja `Chip` (`core/ui/patterns`) con `size="small"`, `clickable={false}`, `color` y `style` de `getEstadoResultadoClaveChip(estado)` y `label` de `getEstadoResultadoClaveLabel(estado)`.

## Columnas de `ObjetivosTable`

| Variante | Columnas |
|---|---|
| `palanca` | ID, Objetivo, Departamento, Gerencia, Peso, Avance, **Resultado actual**, **Proyectado**, Estado, Ver |
| `delVp` | ID, Objetivo, Palanca, Departamento, Gerencia, Peso, Peso VP, Avance, **Resultado actual**, **Proyectado**, Estado, Ver |
| `todos` | ID, Objetivo, VP, Palanca, Departamento, Gerencia, Peso, Avance, **Resultado actual**, **Proyectado**, Estado, Ver |
| `otrasVp` | Sin cambios |

Celda: objetivo de la VP RRII → `NivelCumplimientoChip`; otra VP → "—". Ancho fijo 128.

## Columnas de `IniciativasTable`

| Variante | Columnas |
|---|---|
| `objetivo` con peso | ID, Iniciativa, Accountable, Avance, **Resultado actual**, **Proyectado**, Peso, Estado, Ver |
| `objetivo` sin peso | ID, Iniciativa, Accountable, Avance, **Resultado actual**, **Proyectado**, Estado, Ver |
| `bandeja` | Sin cambios |

Celda: objetivo de la VP RRII → `NivelCumplimientoChip`; otra VP → "—". Ancho fijo 128.

## `ObjetivoInfo`

Props nuevas: `nivelActual?: EstadoResultadoClave` y `nivelProyectado?: EstadoResultadoClave`. Definidas → un `Field` con `NivelCumplimientoChip` en la fila de "Palanca estratégica"; `undefined` (otra VP, carga pendiente o con error) → no se dibuja. `Field.value` pasa de `string` a `React.ReactNode`.

## `Chip` (`core/ui/patterns/Chips`)

Con `clickable={false}` aplica `style`, que antes ignoraba. Sin cambios en sus props.

## Filtro VP en las bandejas

| Panel | Campos |
|---|---|
| `IniciativasFiltros` | **VP**, Departamento, Objetivo, Accountable, Estado, Año |
| `TareasFiltros` | **VP**, Departamento, Objetivo, Iniciativa, Responsable, Año |

Los dos reciben `vps: Vicepresidencia[]` (de `useObjetivoNames`). `IIniciativasFiltros` e `ITareasFiltros` suman `vpId: string` (`''` = "Todas").

## Textos (`loc/en-us.js`, `mystrings.d.ts`)

| Clave | Texto | Cambio |
|---|---|---|
| `ObjetivoColumnCurrentResult` | "Resultado actual" | Nueva |
| `ObjetivoColumnProjected` | "Proyectado" | Nueva |
| `ResultadoClaveStatusNoKeyResult` | "Sin Resultado Clave" | Nueva |
| `ObjetivoFieldCurrentResult` | "Resultado actual" | Nueva |
| `ObjetivoFieldProjectedResult` | "Resultado proyectado" | Nueva |
| `TareaEnables` | "¿Qué habilita?" | Se elimina |
| `TareaEnablesPlaceholder` | (texto de ayuda) | Se elimina |

## Formulario y detalle de la tarea

- Sin el campo "¿Qué habilita?" en alta, edición y detalle. El guardado no lo exige ni lo envía.
- Botón "Cargar tarea" deshabilitado con 20 tareas no canceladas; mensaje existente con el tope 20.
