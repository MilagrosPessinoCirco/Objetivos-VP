# Implementation Plan: Botón "Cargar iniciativa" en el detalle del objetivo

**Branch**: `021-cargar-iniciativa-detalle` | **Date**: 2026-12-30 | **Spec**: [spec.md](./spec.md)

## Summary

El pie del detalle del objetivo suma el botón "Cargar iniciativa". Abre el mismo
`IniciativaFormPanel` que el "+": el estado de apertura sube de `ObjetivoIniciativas` a
`ObjetivoDetalle`, así hay un solo formulario y un solo guardado. Sin cambios en `src/core`,
permisos ni textos de localización.

## Technical Context

**Language/Version**: TypeScript y React 17 (SPFx 1.22.2)

**Primary Dependencies**: Fluent UI v8, Design System en `src/core/ui`. Sin dependencias nuevas.

**Storage**: Sin cambios.

**Testing**: Sin pruebas automatizadas. `npm run build` y [quickstart.md](./quickstart.md).

**Target Platform**: SharePoint Online

**Project Type**: Webpart SPFx

**Performance Goals**: Sin consultas nuevas.

**Constraints**: El botón se ve exactamente cuando se ve el "+" (FR-003).

**Scale/Scope**: Un botón; cuatro archivos de código, `manualContent.ts` y el manual HTML.

**Pendiente de la usuaria**: rehacer las capturas `capturas/*/objetivo-detalle.png`.

## Constitution Check

| Principio | Cumplimiento |
|---|---|
| I. Plataforma | Cumple: sin dependencias nuevas. |
| II. La interfaz no se inventa | Desvío pedido, registrado en Complexity Tracking. Usa `Button` del Design System y el estilo de "Cargar tarea". |
| III. Datos desacoplados | Cumple: no hay acceso a datos nuevo. |
| IV. Simplicidad | Cumple con una excepción registrada en Complexity Tracking. Se reutilizan el formulario, el texto y el permiso existentes. |
| V. Validación | `npm run build` sin errores en cada tarea de código. |

Re-evaluado después del diseño: sin cambios.

## Project Structure

### Documentation (this feature)

```text
specs/021-cargar-iniciativa-detalle/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/pie-objetivo.md
└── tasks.md            # /speckit-tasks
```

### Source Code (repository root)

```text
src/webparts/objetivosVp/components/
├── shared/createChildButtonStyle.ts               # nuevo: estilo de "Cargar tarea"
├── Iniciativa/IniciativaDetalle/IniciativaDetalle.tsx   # importa ese estilo
├── Objetivo/ObjetivoDetalle/
│   ├── ObjetivoDetalle.tsx                        # botón y estado del formulario
│   └── ObjetivoIniciativas/ObjetivoIniciativas.tsx # recibe el estado
└── ManualUsuario/manualContent.ts                 # secciones 3.4 y carga de iniciativa
manual/src/manual.html                             # ídem
manual/Manual_de_Usuario_Objetivos_VP.html         # generado con node manual/build.mjs
```

**Structure Decision**: el estilo compartido sigue el patrón de `shared/iconButtonStyle.ts`.

## Interfaz y Design System

**Diseño de referencia**: `index.html` del prototipo, pie `.fFoot` (líneas 803–806) y botón `.fbTer` (línea 517).

**Design System**: `src/core/ui`

### Mapeo elemento → componente

| Elemento | Componente | Observaciones |
|---|---|---|
| Botón "Cargar iniciativa" | `Button` `variant="primary"` | Color `Tertiary 900` y negrita, como "Cargar tarea". Texto `strings.IniciativaNew`. |

### Elementos sin componente en el Design System

Ninguno.

**Imágenes e íconos**: ninguno.

## Complexity Tracking

| Desvío | Por qué hace falta | Alternativa descartada |
|---|---|---|
| Principio II: el pie del detalle del objetivo del prototipo no tiene "Cargar iniciativa". | Pedido de una usuaria (15/12/2026): el "+" está muy escondido. | Dejar solo el "+" no cumple el pedido; agrandarlo cambia la banda de la sección, que el pedido quiere conservar. |
| Principio IV: se modifica `IniciativaDetalle.tsx`, que el pedido no requiere cambiar. | Exportar la constante del estilo de "Cargar tarea" evita duplicarla. No cambia el comportamiento ni la apariencia de esa pantalla. | Copiar la constante en `ObjetivoDetalle.tsx` la deja duplicada. |

La constitución no pide actualizar el prototipo; reflejarlo queda como pendiente opcional de la usuaria.
