# Implementation Plan: Avance del objetivo en "Ubicación en la estrategia"

**Branch**: `020-avance-en-ubicacion-estrategia` | **Date**: 2026-12-30 | **Spec**: [spec.md](./spec.md)

## Summary

Cada objetivo del nivel Objetivo muestra debajo "Avance: X %" (o "—"). Se calcula con
`getAvanceObjetivo`, sobre los mismos datasources que usan la grilla y el detalle de objetivo. La
lectura vive en un hook nuevo que se monta con el panel, por lo que cada apertura trae datos
vigentes. La carga del recorrido (`useUbicacionEstrategia`) no cambia. No hay cambios en `src/core`.

## Technical Context

**Language/Version**: TypeScript y React 17 (SPFx 1.22.2)

**Primary Dependencies**: Fluent UI v8, PnPjs, Design System en `src/core/ui`. Sin dependencias nuevas.

**Storage**: Listas de SharePoint Objetivo (ya leída), Iniciativa, Resultado clave y Vicepresidencia. Solo lectura, sin columnas nuevas.

**Testing**: Sin pruebas automatizadas (decisión del pedido). `npm run build` y [quickstart.md](./quickstart.md).

**Target Platform**: SharePoint Online

**Project Type**: Webpart SPFx

**Performance Goals**: Panel con contenido en menos de 3 s (SC-003).

**Constraints**: Sin consultas por objetivo, iniciativa o resultado clave (FR-005).

**Scale/Scope**: Un panel; seis archivos de código, `manualContent.ts` y el manual HTML. `docs/plantilla-cambios.md` no se toca.

**Pendiente de la usuaria**: rehacer la captura `capturas/administrador/ubicacion-estrategia.png`.

## Constitution Check

| Principio | Cumplimiento |
|---|---|
| I. Plataforma | Cumple: sin dependencias nuevas. |
| II. La interfaz no se inventa | Desvío aprobado y registrado en Complexity Tracking. Se resuelve con piezas existentes (`AvanceText` y la etiqueta "Avance:" de los encabezados). |
| III. Datos desacoplados | Cumple: se leen los hooks `use*DataSource` existentes. Sin mocks. |
| IV. Simplicidad | Cumple: un hook nuevo; sin cambios en `src/core` ni en otras pantallas. |
| V. Validación | `npm run build` sin errores en cada tarea. |

Re-evaluado después del diseño: sin cambios.

## Project Structure

### Documentation (this feature)

```text
specs/020-avance-en-ubicacion-estrategia/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/avance-en-panel.md
└── tasks.md            # /speckit-tasks
```

### Source Code (repository root)

```text
src/webparts/objetivosVp/components/
├── shared/UbicacionEstrategia/
│   ├── useAvanceUbicacion.ts                  # nuevo
│   ├── ubicacionUtils.ts                      # el ítem de objetivo lleva su id
│   ├── UbicacionEstrategia.tsx                # pasa los objetivos al panel
│   ├── UbicacionEstrategiaPanel/UbicacionEstrategiaPanel.tsx   # usa el hook
│   └── UbicacionNivel/
│       ├── UbicacionNivel.tsx                 # línea de avance
│       └── UbicacionNivel.module.scss         # clase de la línea
└── ManualUsuario/manualContent.ts             # sección 3.9
manual/src/manual.html                        # sección 3.9
manual/Manual_de_Usuario_Objetivos_VP.html    # generado con node manual/build.mjs
```

**Structure Decision**: el hook queda junto al panel y no en `src/core/api` porque usa el cálculo,
que vive en el webpart.

## Interfaz y Design System

**Diseño de referencia**: `index.html` del prototipo, drawer líneas 1188–1206 y estilos `.ubi*` (503–512).

**Design System**: `src/core/ui`

### Mapeo elemento → componente

| Elemento | Componente | Observaciones |
|---|---|---|
| Porcentaje | `shared/AvanceText` (`spaced`) | Mismo redondeo y colores que el resto. |
| Etiqueta "Avance:" | Texto con tokens `typography` y `Neutral 600`, como el título del nivel | `strings.ObjetivoDetailProgress`. |
| Sin dato | `strings.ObjetivoNoValue` ("—") | Igual que la grilla. |

### Elementos sin componente en el Design System

Ninguno.

**Imágenes e íconos**: ninguno.

## Complexity Tracking

| Desvío | Por qué hace falta | Alternativa descartada |
|---|---|---|
| Principio II: el avance en el panel "Ubicación en la estrategia" no está en el prototipo. | Lo pidió una usuaria para la segunda etapa; aprobado por la responsable del proyecto el 2026-12-30. | Dejar el panel como el prototipo no cumple el pedido. |

La constitución no pide actualizar el prototipo al agregar un elemento, así que no se suma como tarea.
Queda como pendiente opcional de la usuaria reflejar el avance en el drawer del prototipo
(`index.html`, líneas 1188–1206).
