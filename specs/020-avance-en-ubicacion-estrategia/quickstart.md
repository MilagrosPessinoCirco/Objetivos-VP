# Quickstart: validación

**Requisitos**: sitio de desarrollo con un objetivo de la VP RRII con iniciativas y resultados clave, uno sin iniciativas y uno de otra VP. `npm run build` sin errores y `npm run start`.

| # | Paso | Esperado |
|---|---|---|
| 1 | Abrir el panel desde el objetivo, una iniciativa y una tarea | Mismo "Avance: X %" y color que la grilla de objetivos |
| 2 | Abrirlo desde una palanca con más de 3 objetivos y usar "y N más" | Cada objetivo con su avance |
| 3 | Objetivo sin iniciativas vigentes o sin valores actuales | "0 %" en rojo |
| 4 | Objetivo de otra VP | "Avance: —" |
| 5 | En el detalle de una iniciativa, abrir el panel y cerrarlo; actualizar un valor actual desde el seguimiento del resultado clave y reabrir el panel | Avance nuevo del objetivo |
| 6 | Bloquear en el navegador la consulta de resultados clave y abrir el panel | "Avance: —"; el resto del recorrido completo |
| 7 | Revisar links, "y N más" y la sección 3.9 del manual, en la app y en el HTML generado | Sin cambios en el recorrido; el manual menciona el avance |

Cubrir el paso 1 también con un rol Visualizador.
