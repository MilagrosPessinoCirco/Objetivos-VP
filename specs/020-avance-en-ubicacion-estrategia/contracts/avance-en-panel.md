# Contrato: avance en el panel

## `useAvanceUbicacion(objetivos: Objetivo[])`

Devuelve `(objetivoId: number) => number | null | undefined`:

- `undefined`: las lecturas no terminaron.
- `null`: falló una lectura o el objetivo es de otra VP.
- número: resultado de `getAvanceObjetivo`, sin redondear.

Lee una vez por montaje. `objetivos` puede estar vacío mientras carga el recorrido.

## Interfaz

- `UbicacionEstrategiaPanel` recibe `objetivos: Objetivo[]` (los del recorrido, o `[]` mientras carga).
- `IItemUbicacion` suma `objetivoId?: number`, definido solo en los ítems del nivel Objetivo.
- `UbicacionNivel` recibe `getAvance` (la función de arriba). Para un ítem con `objetivoId` y valor
  distinto de `undefined`, muestra debajo del nombre y fuera del link: "Avance: " y `AvanceText`
  (`spaced`), o "Avance: —".
- La línea está dentro del mismo elemento de lista que el objetivo (FR-008).
