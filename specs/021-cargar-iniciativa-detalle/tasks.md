# Tasks: Botón "Cargar iniciativa" en el detalle del objetivo

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/pie-objetivo.md](./contracts/pie-objetivo.md), [quickstart.md](./quickstart.md)

**Tests**: no se generan (el repo no tiene configuración de pruebas).

**Reglas para todas las tareas**: no tocar `src/core` ni `docs/plantilla-cambios.md`. Sin dependencias, permisos ni textos de localización nuevos. Sin comentarios de código. Las tareas de código terminan con `npm run build` sin errores.

Rutas de código relativas a `src/webparts/objetivosVp/components/`.

## Phase 1: Setup

Sin tareas.

## Phase 2: Foundational

- [X] T001 Crear `shared/createChildButtonStyle.ts` con `export const CREATE_CHILD_BUTTON_STYLE: CSSProperties` (mismo patrón que `shared/iconButtonStyle.ts`) y usarlo en `Iniciativa/IniciativaDetalle/IniciativaDetalle.tsx`.
  - Valor, igual al actual `NEW_TAREA_STYLE`: `fontWeight: typography.weight.bold`, `backgroundColor` y `borderColor` = `getColorStep('Tertiary', '900').value`.
  - En `IniciativaDetalle.tsx` quitar `NEW_TAREA_COLOR` y `NEW_TAREA_STYLE` y usar la constante nueva en el botón "Cargar tarea". No cambiar nada más del archivo.
  - **Terminado**: `npm run build` sin errores; "Cargar tarea" se ve igual.

## Phase 3: User Story 1 - Cargar una iniciativa desde el pie del detalle del objetivo (P1) 🎯 MVP

**Goal**: el pie del detalle del objetivo tiene "Cargar iniciativa" y abre el mismo formulario que el "+".

**Independent Test**: en el detalle de un objetivo, usar el botón del pie y el "+" y verificar que abren el mismo panel con el objetivo elegido; con Visualizador no se ve ninguno.

- [X] T002 [US1] En `Objetivo/ObjetivoDetalle/ObjetivoIniciativas/ObjetivoIniciativas.tsx` y `Objetivo/ObjetivoDetalle/ObjetivoDetalle.tsx` (depende de T001), subir el estado del formulario y sumar el botón. Van juntos para que el build no quede roto.
  - `ObjetivoIniciativas`: quitar su `useState` de `isFormOpen`; sumar las props obligatorias `isFormOpen: boolean` y `onFormOpenChange: (open: boolean) => void`. El "+" llama `onFormOpenChange(true)`; `onCancel` y `onSaved`, `onFormOpenChange(false)`. `IniciativaFormPanel`, `onReload`, `onCreated` y el "+" no cambian en nada más.
  - `ObjetivoDetalle`: estado `isIniciativaFormOpen` (inicial `false`) pasado a `ObjetivoIniciativas`; ponerlo en `false` dentro del `useEffect` que depende de `objetivoId`.
  - En `DetailFooter`, después de "Editar": `canCreateIniciativa && objetivo && !names.error` → `<Button variant="primary" style={CREATE_CHILD_BUTTON_STYLE}>` con `strings.IniciativaNew`, que pone el estado en `true`. Sin `disabled`.
  - "Cancelar", "Editar", el avance y el resto del detalle no cambian.
  - **Terminado**: `npm run build` sin errores; hay un solo `IniciativaFormPanel` de alta en el detalle del objetivo.

## Phase 4: Polish

- [X] T003 En `ManualUsuario/manualContent.ts`, cambiar solo estas tres frases:
  - Lista de 3.4: `El “+” de la sección “Iniciativas” carga una iniciativa para este objetivo.` → `El botón “Cargar iniciativa” del pie o el “+” de la sección “Iniciativas” cargan una iniciativa para este objetivo.`
  - Cuadro "Según tu rol" de 3.4: `puede cargar objetivos e iniciativas desde el “+”, pero no editarlos.` → `puede cargar objetivos desde el “+” e iniciativas desde el “+” o desde “Cargar iniciativa”, pero no editarlos.`; y `tampoco ve el “+” para cargar iniciativas.` → `tampoco ve el “+” ni el botón “Cargar iniciativa”.`
  - Pasos de carga de iniciativa: `en la bandeja de iniciativas, o el “+” de la sección “Iniciativas” en el detalle de un objetivo (el objetivo ya viene elegido).` → `en la bandeja de iniciativas. En el detalle de un objetivo, usá ese mismo botón del pie o el “+” de la sección “Iniciativas” (el objetivo ya viene elegido).` (respetar la estructura `strong` del contenido).
  - **Terminado**: `npm run build` sin errores.

- [X] T004 En `manual/src/manual.html` (ruta desde la raíz), aplicar los mismos cambios de texto que T003 (depende de T003). No tocar figuras.
  - **Terminado**: los textos coinciden con los de `manualContent.ts`.

- [X] T005 Desde la raíz, ejecutar `node manual/build.mjs` (depende de T004) y revisar el diff de `manual/Manual_de_Usuario_Objetivos_VP.html`.
  - **Terminado**: solo cambian esas frases. Si aparecen otras diferencias, detenerse y consultar.

- [ ] T006 Ejecutar los pasos de `specs/021-cargar-iniciativa-detalle/quickstart.md` en el sitio de desarrollo (depende de T002 y T005). El paso 6 crea datos y necesita autorización. Además, verificar visualmente que el detalle de una iniciativa (pie y botón "Cargar tarea", habilitado y deshabilitado) se ve igual que antes (quickstart paso 9).
  - **Terminado**: cada paso da el resultado esperado, o queda informado como no ejecutado y por qué.

## Pendiente de la usuaria

- Rehacer las capturas `capturas/*/objetivo-detalle.png` y volver a ejecutar `node manual/build.mjs`; revisar también `ManualUsuario/manualImages.ts`. Al rehacerlas, actualizar el texto alternativo de la captura del Visualizador (`manual.html` y `manualContent.ts`): hoy dice "sin la columna Peso ni el “+” para cargar iniciativas" y debe sumar el botón "Cargar iniciativa".
- Opcional: reflejar el botón en el pie del detalle del objetivo del prototipo. El desvío está en `plan.md`.

## Dependencias y orden

T001 → T002 → T003 → T004 → T005 → T006. No hay tareas en paralelo: cada una depende de la anterior.

## Estrategia

MVP: T001 y T002. El manual (T003 a T005) y la validación (T006) completan la entrega.
