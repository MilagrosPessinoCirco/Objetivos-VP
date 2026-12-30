# Data Model

Sin cambios en listas ni entidades.

| Dato | Origen | Uso |
|---|---|---|
| Objetivo (`Id`, `VP`) | recorrido del panel | decidir si aplica y calcular |
| Vicepresidencia (`Id`, `Nombre`) | maestro | nombre de la VP |
| Iniciativa (`Objetivo`, `Estado`) | lista | las no canceladas del objetivo |
| Resultado clave (`Iniciativa`, mínimo, meta, máximo, valor actual) | lista | aporte al avance |

## Valor mostrado por objetivo

| Situación (en este orden) | Se muestra |
|---|---|
| Lecturas en curso | nada |
| Falló alguna lectura | "—" |
| VP distinta de VP RRII | "—" |
| Resto, incluido sin iniciativas o sin valores | `getAvanceObjetivo` |
