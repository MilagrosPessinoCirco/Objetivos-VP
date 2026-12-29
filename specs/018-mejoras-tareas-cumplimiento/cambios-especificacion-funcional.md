# Cambios propuestos a docs/especificacion-funcional.md (v1.13 → v1.14)

**Propuesta, sin aplicar.** No se modifica `docs/` hasta que el responsable la apruebe. Refleja los cambios de la feature 018 (`specs/018-mejoras-tareas-cumplimiento/spec.md`): columnas de nivel de cumplimiento "Resultado actual" y "Proyectado" en las tablas de objetivos y en la tabla de iniciativas del objetivo, nivel de cumplimiento en la información del objetivo, tope de 20 tareas por iniciativa, eliminación del campo "¿Qué habilita?" de la tarea, filtro VP en la vista de palancas y objetivos y en las bandejas de iniciativas y de tareas, y "—" en lugar de "No aplica" para otras VP.

## Encabezado

- Versión: `1.13 · 01/12/2026` → `1.14 · <fecha de aprobación>`.
- Archivo: `Especificacion_Funcional_Gestion_Portfolio_VP_v1.13.docx` → `..._v1.14.docx`.

## RF-02 · Galería de palancas (línea 162)

Reemplazar el criterio de "Todos los objetivos" por:

> Todos los objetivos reúne en una grilla los de la VP RRII y los de otras VP, con ID, Objetivo, VP, Palanca, Departamento, Gerencia, Peso (en el departamento), Avance, Resultado actual, Proyectado, Estado y Ver. Para un objetivo de otra VP, Palanca, Peso, Avance, Resultado actual y Proyectado muestran "—". Las grillas de objetivos se paginan de a 10.

Agregar el criterio:

> - Las grillas de objetivos de las solapas Objetivos de la VP RRII y Todos los objetivos, la grilla de objetivos de cada palanca y la del detalle de la palanca muestran, a continuación de Avance, el nivel de cumplimiento del objetivo con el valor actual (Resultado actual) y con el proyectado (Proyectado), según C-09. La solapa Objetivos de otras VP no los muestra.

En el criterio del botón Filtros (línea 163):

- `abre un panel con Palanca, Departamento, Gerencia, Estado y Año` → `abre un panel con VP, Palanca, Departamento, Gerencia, Estado y Año`

El resto del criterio no cambia: VP es uno de "los demás" filtros, que en Todas las palancas limitan los objetivos de cada una.

## RF-05 · Vista de objetivo (línea 223)

En la descripción, reemplazar "y la lista de iniciativas con su responsable, estado, avance y peso calculado (RF-08)" por:

> y la lista de iniciativas con su responsable, estado, avance, nivel de cumplimiento actual y proyectado (Resultado actual y Proyectado, C-09) y peso calculado (RF-08)

Agregar el criterio:

> - En los objetivos de la VP RRII, la información del objetivo muestra su nivel de cumplimiento con el valor actual (Resultado actual) y con el proyectado (Resultado proyectado), según C-09. En los de otra VP no se muestra.

Reemplazar el criterio "Un objetivo de otra VP muestra sus iniciativas, sin avance ni pesos." por:

> - Un objetivo de otra VP muestra sus iniciativas sin pesos; Avance, Resultado actual y Proyectado muestran "—".

## RF-12 · Alta de tarea

**Criterios de aceptación** (línea 369):

- `Una iniciativa admite como máximo 10 tareas no canceladas.` → `Una iniciativa admite como máximo 20 tareas no canceladas.`

**Campos de la tarea** (línea 383):

- `| Descripción / qué habilita | Sí | Texto largo |  |` → `| Descripción | Sí | Texto largo |  |`

La aplicación ya no tiene el campo "¿Qué habilita?": no se carga, no se muestra ni se guarda.

## RF-16 · Bandejas (línea 543)

- `Los filtros disponibles son departamento, gerencia,` → `Los filtros disponibles son VP, departamento, gerencia,`

La VP es la del objetivo al que pertenece la iniciativa o la tarea.

## Cálculos (tabla C-01 a C-08)

Agregar la fila:

| Código | Cálculo | Fórmula y reglas |
|---|---|---|
| C-09 | Nivel de cumplimiento de iniciativa y objetivo | Se calcula sobre el avance (C-03 para la iniciativa, C-04 para el objetivo), por separado con el valor actual (Resultado actual) y con el proyectado (Proyectado):<br>• avance < 60% → No cumple (rojo)<br>• 60% ≤ avance < 80% → Mínimo (naranja)<br>• 80% ≤ avance < 100% → Meta (amarillo)<br>• avance = 100% → Máximo (verde)<br>• ningún resultado clave con valor (actual o proyectado, según la columna), o un objetivo sin iniciativas no canceladas → Sin Resultado Clave (gris)<br>Usa los mismos textos y colores que el estado del resultado clave (C-02). Como el resto de los cálculos, se usa el avance sin redondear.<br>No se calcula para objetivos de otra VP. |

## Modelo de datos (línea 721)

- Iniciativa: `Tiene hasta 10 tareas no canceladas.` → `Tiene hasta 20 tareas no canceladas.`

## Todo el documento

Quitar toda mención a "¿Qué habilita?" / "qué habilita" referida a la tarea, y reemplazar cualquier otro "10 tareas" referido al tope por "20 tareas".
