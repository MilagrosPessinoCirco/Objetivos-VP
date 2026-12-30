# Quickstart: validación

**Requisitos**: sitio de desarrollo, un objetivo de la VP RRII y uno de otra VP. `npm run build` sin errores y `npm run start`.

| # | Paso | Esperado |
|---|---|---|
| 1 | Administrador: abrir un objetivo | Pie: Cancelar, Editar, Cargar iniciativa |
| 2 | Usuario o CargadorObjetivo | Pie: Cancelar, Cargar iniciativa |
| 3 | Visualizador | Pie: Cancelar. Sin botón ni "+" |
| 4 | Usar el botón y cancelar | Panel con el objetivo elegido; se cierra sin guardar |
| 5 | Usar el "+" y cancelar | Mismo panel que el paso 4 |
| 6 | Cargar una iniciativa desde el botón (modifica datos: requiere autorización) | Aviso de éxito, sigue en el detalle, la grilla la incluye |
| 7 | Colapsar la sección Iniciativas y usar el botón; repetir en un objetivo de otra VP | El panel se abre |
| 8 | Angostar la ventana | Los botones pasan de línea sin cortarse |
| 9 | Abrir el detalle de una iniciativa | "Cargar tarea" se ve igual que antes |
| 10 | Revisar el manual en la app y el HTML generado | Menciona el botón |
