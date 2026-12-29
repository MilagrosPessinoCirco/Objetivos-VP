# Quickstart: Mejoras de tareas y cumplimiento

## Prerrequisitos

- Rama `018-mejoras-tareas-cumplimiento`.
- `npm run build` sin errores (corre lint y `heft build --clean`).
- `npx heft test --clean` sin errores (el repo no tiene tests; confirma que la etapa no falla).
- `npm start` y la página de prueba del sitio de desarrollo (el workbench local ya no tiene datos de prueba).

## Escenarios

**Q1 · Niveles en "Todos los objetivos" (US1)**
Abrir la galería de palancas → "Todos los objetivos". Para un objetivo de la VP RRII, comparar el Avance con "Resultado actual" según los umbrales (< 60 No cumple, 60–79 Mínimo, 80–99 Meta, 100 Máximo). Cargar en un resultado clave valores que lleven el avance a 60, 80 y 100 exactos y comprobar Mínimo, Meta y Máximo.

**Q2 · Proyectado (US1)**
En una iniciativa del objetivo, cambiar el valor proyectado de un resultado clave y comprobar que "Proyectado" cambia sin tocar "Resultado actual".

**Q3 · Sin Resultado Clave y "—" (US1)**
Objetivo sin iniciativas vigentes → las dos columnas muestran "Sin Resultado Clave" (chip neutro). Objetivo de otra VP en "Todos los objetivos" → "—" en las dos. "Objetivos de otras VP" → sin columnas nuevas. Comprobar también "Objetivos de la VP RRII", la tabla desplegada en una palanca y el detalle de la palanca.

**Q4 · Detalle del objetivo (US2)**
Abrir un objetivo de la VP RRII: la tabla de iniciativas muestra "Resultado actual" y "Proyectado" después de Avance (con y sin la columna Peso, según el rol). Una iniciativa sin resultados clave → "Sin Resultado Clave". La bandeja de iniciativas no tiene las columnas. En "Información del objetivo", "Resultado actual" y "Resultado proyectado" coinciden con la fila del objetivo en "Todos los objetivos"; en un objetivo de otra VP no aparecen.

**Q5 · Colores (US1, US2)**
Comparar cada nivel con el chip de estado de un resultado clave del mismo nivel en el detalle de la iniciativa: mismo texto y color ("Mínimo", no "Cumple Mínimo"). "Mínimo" se ve naranja y "Meta", amarillo.

**Q6 · Anchos (R1)**
En "Todos los objetivos" y "Objetivos de la VP RRII", con el ancho habitual de la página, comprobar que "Sin Resultado Clave" y los encabezados entran sin cortarse y que la tabla no desborda.

**Q7 · Tope de 20 (US3)**
En una iniciativa con 19 tareas no canceladas, cargar la 20 (se guarda) y comprobar que "Cargar tarea" queda deshabilitado con el mensaje del tope 20. Cancelar una y comprobar que se habilita. La lista sigue paginada de a 10. El manual dice 20.

**Q8 · Sin "¿Qué habilita?" (US4)**
Alta y edición de tarea sin el campo; se guarda. Detalle sin el campo. Editar una tarea antigua que tenía el dato: se guarda sin error. Buscar "habilita" en el manual: no aparece "¿Qué habilita?".

**Q9 · Sin mocks (US5)**
Recorrer home, galería, detalle de palanca, objetivo, iniciativa y tarea, comentarios, ubicación en la estrategia y ABM de usuarios: cargan y guardan como antes.

**Q10 · Filtro VP en las bandejas (US6)**
En la bandeja de iniciativas y en la de tareas, abrir "Filtros": VP es el primer campo, con "Todas". Elegir una VP y aplicar: quedan solo los elementos de sus objetivos y, en tareas, cambian las cantidades de las subsolapas. Combinar con Departamento y con la búsqueda, cambiar de solapa (se mantiene) y "Limpiar" (vuelve a "Todas").

## Búsquedas de verificación

- `QueHabilita|TareaEnables|Qué habilita` en `src`, `tools` y `manual`: sin resultados.
- `*Mock.ts` en `src/core/api`: solo `ItemMock.ts`; ningún import a los mocks eliminados.
