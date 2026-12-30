# Tasks: Avance del objetivo en "Ubicación en la estrategia"

**Input**: [spec.md](./spec.md), [plan.md](./plan.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/avance-en-panel.md](./contracts/avance-en-panel.md), [quickstart.md](./quickstart.md)

**Tests**: no se generan (el repo no tiene configuración de pruebas).

**Reglas para todas las tareas**: no tocar `src/core`, `docs/plantilla-cambios.md`, otras pantallas ni `specs/006-resultados-clave`. Sin dependencias ni textos de localización nuevos. Sin comentarios de código. Las tareas de código terminan con `npm run build` sin errores.

Rutas de código relativas a `src/webparts/objetivosVp/components/`.

## Phase 1: Setup

Sin tareas.

## Phase 2: Foundational

- [X] T001 Crear `shared/UbicacionEstrategia/useAvanceUbicacion.ts` con `export default useAvanceUbicacion(objetivos: Objetivo[]): (objetivoId: number) => number | null | undefined`.
  - Usar `useIniciativaDataSource`, `useResultadoClaveDataSource` y `useVicepresidenciaDataSource` (`src/core/api/*`). En un `useEffect` con dependencias `[]`, `Promise.all` de los tres `getItems()` y luego `ready = true` (mismo patrón que `Objetivo/useObjetivoNames.ts`).
  - La función devuelta, en este orden: sin `ready`, `undefined`; con `error` en cualquiera de los tres estados, `null`; tomar el objetivo por `Id` y el nombre de su VP como `Nombre` del maestro de Vicepresidencias o, si no está, `VP.Title`; si `!isVpRrii(nombre)` (`Objetivo/objetivoUtils.ts`), `null`; si no, `getAvanceObjetivo(objetivoId, iniciativas, resultados)` (`Iniciativa/resultadoClaveUtils.ts`), sin redondear.
  - No usar `Array.prototype.find` (el repo usa `filter(...)[0]`). No duplicar la fórmula.
  - **Terminado**: compila y no modifica otros archivos.

## Phase 3: User Story 1 - Ver el avance del objetivo al desplegar la ubicación (P1) 🎯 MVP

**Goal**: cada objetivo del nivel Objetivo muestra su avance en las cuatro vistas de detalle.

**Independent Test**: abrir el panel en palanca, objetivo, iniciativa y tarea y comparar con la columna Avance de la grilla de objetivos.

- [X] T002 [P] [US1] En `shared/UbicacionEstrategia/ubicacionUtils.ts`, sumar `objetivoId?: number` a `IItemUbicacion` y completarlo en `buildItems` solo cuando `nivel === 'objetivo'`. `key`, `label` y `path` no cambian.
  - **Terminado**: compila; los demás niveles no tienen `objetivoId`.

- [X] T003 [US1] En `shared/UbicacionEstrategia/UbicacionNivel/UbicacionNivel.tsx` y `UbicacionNivel.module.scss` (depende de T002):
  - Sumar la prop `getAvance?: (objetivoId: number) => number | null | undefined`.
  - Dentro del `<li>` de cada ítem y después del link o del texto actual (fuera del `Link`), si el ítem tiene `objetivoId` y `getAvance` devuelve algo distinto de `undefined`, mostrar un `<span className={styles.avance} style={VACIO_STYLE}>` con `strings.ObjetivoDetailProgress`, un espacio y: `strings.ObjetivoNoValue` ("—") si es `null`, o `<AvanceText value={avance} spaced />` (`shared/AvanceText/AvanceText`) si es un número, incluido 0.
  - En el SCSS, `.avance { display: block; }`. Sin colores ni tamaños nuevos.
  - **Terminado**: compila; sin `getAvance` el panel se ve como hoy.

- [X] T004 [US1] En `shared/UbicacionEstrategia/UbicacionEstrategiaPanel/UbicacionEstrategiaPanel.tsx` y `shared/UbicacionEstrategia/UbicacionEstrategia.tsx` (depende de T001 y T003):
  - El panel suma la prop `objetivos: Objetivo[]`, llama `const getAvance = useAvanceUbicacion(objetivos)` y pasa `getAvance` a cada `UbicacionNivel`.
  - `UbicacionEstrategia` pasa `objetivos={data?.objetivos ?? []}`.
  - El hook va en el panel, que se monta en cada apertura, para que el avance se recalcule siempre. No modificar `useUbicacionEstrategia`: la caché del recorrido, el spinner, el error y "Reintentar" quedan como están.
  - **Terminado**: `npm run build` sin errores; el panel muestra "Avance: X %" o "Avance: —" debajo de cada objetivo.

## Phase 4: Polish

- [X] T005 [P] En `ManualUsuario/manualContent.ts`, sección 3.9 (`c3-s9`), agregar al final del párrafo que empieza con "Cada nivel muestra hasta 3 elementos": ` En el nivel “Objetivo”, debajo de cada objetivo se muestra su avance, el mismo que en las demás pantallas; si es de otra VP o no se pudo cargar, se muestra “—”.`
  - **Terminado**: `npm run build` sin errores; el resto del manual no cambia.

- [X] T006 [P] En `manual/src/manual.html` (ruta desde la raíz), sección `c3-s9`, agregar la misma oración que T005 al mismo párrafo. No tocar la figura.
  - **Terminado**: el texto coincide con el de T005.

- [X] T007 Desde la raíz, ejecutar `node manual/build.mjs` (depende de T006) y revisar el diff de `manual/Manual_de_Usuario_Objetivos_VP.html`.
  - **Terminado**: el único cambio es la oración de la sección 3.9. Si aparecen otras diferencias, detenerse y consultar antes de conservarlas.

- [ ] T008 Ejecutar los pasos de `specs/020-avance-en-ubicacion-estrategia/quickstart.md` en el sitio de desarrollo (depende de T004 y T007), incluido el rol Visualizador. Medir SC-003: con la caché del navegador deshabilitada, desde una palanca, el tiempo entre abrir el panel y ver el recorrido con todas las líneas de avance debe ser menor a 3 s; informar el tiempo medido. No crear ni modificar datos de SharePoint sin autorización; el paso 5 la necesita.
  - **Terminado**: cada paso da el resultado esperado, o queda informado como no ejecutado y por qué.

## Pendiente de la usuaria

- Opcional: reflejar el avance en el drawer "Ubicación en la estrategia" del prototipo (`docs/Gestion-Objetivos-VP-RRII-prototipo_v5/index.html`, líneas 1188–1206). El desvío está registrado en `plan.md`.
- Rehacer la captura `capturas/administrador/ubicacion-estrategia.png` (panel con el porcentaje). Después, volver a ejecutar `node manual/build.mjs`; revisar también si `ManualUsuario/manualImages.ts` necesita la imagen nueva.

## Dependencias y orden

- T001 y T002 pueden ir en paralelo. T003 sigue a T002. T004 sigue a T001 y T003.
- T005 y T006 pueden ir en paralelo. T007 sigue a T006. T008 va al final.

## Estrategia

MVP: T001 a T004. El manual (T005 a T007) y la validación (T008) completan la entrega.
