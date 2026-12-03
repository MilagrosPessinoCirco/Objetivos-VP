# Métricas de código: Objetivos-VP

Análisis estático del código de aplicación propio (`src/`). Todas las cifras salen del AST de TypeScript; no se usaron SonarQube ni ESLint.

**Alcance medido**

| Incluido | Archivos |
|---|---|
| TypeScript (`.ts`, sin `.d.ts`) | 265 |
| TSX (`.tsx`) | 122 |
| Estilos (`.scss` 96 + `.css` 2) | 98 |

**Excluido:** `node_modules`, `lib`, `lib-commonjs`, `dist`, `temp`, `release`, `.specify`, `specs`, `docs`, `config/`, `tsconfig.json`, archivos de declaración (`src/spfx-env.d.ts`, `loc/mystrings.d.ts`), recursos no lógicos (`loc/en-us.js` con strings de localización, `*.manifest.json`, imágenes y SVG). No hay archivos de test en el repo, así que no se excluyó ninguno por ese motivo. Se incluyó la carpeta no commiteada `components/shared/UbicacionPanel/` porque está en el árbol de trabajo.

**Criterio de líneas:** línea de código = línea con al menos un token del AST (o texto JSX no vacío); línea de comentario = línea con comentario y sin código; línea en blanco = el resto vacío. Una línea con código y comentario al final cuenta como código.

---

## 1. Tamaño

### Líneas

| Tipo | Archivos | Líneas totales | Líneas de código | Comentario (solo) | En blanco | % código / total |
|---|---:|---:|---:|---:|---:|---:|
| `.ts` | 265 | 9.933 | 8.594 | 28 | 1.311 | 86,5 % |
| `.tsx` | 122 | 11.076 | 10.080 | 23 | 973 | 91,0 % |
| **Subtotal TS/TSX** | **387** | **21.009** | **18.674** | **51** | **2.284** | **88,9 %** |
| SCSS/CSS | 98 | 8.455 | 7.175 | 34 | 1.246 | 84,9 % |
| **Total** | **485** | **29.464** | **25.849** | **85** | **3.530** | **87,7 %** |

### Funciones

Se cuenta cada nodo con cuerpo de tipo `FunctionDeclaration`, `FunctionExpression`, `ArrowFunction`, `MethodDeclaration`, `Constructor` y `get`/`set`. Esto incluye componentes funcionales de React, hooks, callbacks inline (`useEffect`, `map`, handlers en JSX) y métodos de clase. Las funciones anidadas se cuentan por separado.

| Tipo de nodo | Cantidad |
|---|---:|
| Arrow functions (componentes, hooks, callbacks) | 1.518 |
| Métodos de clase | 300 |
| Declaraciones `function` | 71 |
| Constructores | 52 |
| Getters/setters | 1 |
| **Total de funciones** | **1.942** |

| Líneas por función | Valor |
|---|---:|
| **Mediana** | **3** |
| Media | 8,9 |
| Percentil 90 | 19 |
| Máximo | 340 (`ObjetivoFormBody`, `Objetivo/ObjetivoForm/ObjetivoForm.tsx`) |

La mediana baja se explica porque cerca del 78 % de las funciones son arrow functions, en su mayoría callbacks de una o pocas líneas (`(x) => x.Id`, handlers de `onChange`). Las líneas de una función van desde la línea de su firma hasta la de su cierre, e incluyen las funciones anidadas que contiene.

---

## 2. Complejidad ciclomática (McCabe)

Base 1 por función, +1 por cada `if` (incluye cada `else if`, que en el AST es un `if` anidado), `case` (no `default`), `&&`, `||`, ternario `?:`, `for`, `for...in`, `for...of`, `while`, `do...while` y `catch`. No suman `else`, `default`, `??`, `?.` ni `&&=`/`||=`. Las funciones anidadas se miden aparte y no suman a la función que las contiene.

| Métrica | Valor |
|---|---:|
| **Media** | **2,07** |
| Mediana | 1 |
| **Máximo** | **53** (`ObjetivoFormBody`) |

### Distribución

| Bucket | Funciones | % |
|---|---:|---:|
| CC 1 | 1.322 | 68,1 % |
| CC 2 | 277 | 14,3 % |
| CC 3 | 133 | 6,8 % |
| CC 4 | 52 | 2,7 % |
| CC 5 | 49 | 2,5 % |
| CC 6-10 | 67 | 3,5 % |
| CC >10 | 42 | 2,2 % |
| **Total** | **1.942** | **100 %** |

### Funciones con CC > 10 (42)

Rutas relativas a `src/`; `wp/` = `src/webparts/objetivosVp/components/`.

| Función | Archivo:línea | CC | Líneas |
|---|---|---:|---:|
| `ObjetivoFormBody` | wp/Objetivo/ObjetivoForm/ObjetivoForm.tsx:79 | 53 | 340 |
| `TareaDetalle` | wp/Tarea/TareaDetalle/TareaDetalle.tsx:70 | 48 | 233 |
| `Button = React.forwardRef(callback)` | core/ui/components/Button/Button.tsx:8 | 38 | 113 |
| `IniciativaDetalle` | wp/Iniciativa/IniciativaDetalle/IniciativaDetalle.tsx:75 | 37 | 216 |
| `TareaFormBody` | wp/Tarea/TareaForm/TareaForm.tsx:67 | 36 | 314 |
| `IniciativaFormBody` | wp/Iniciativa/IniciativaForm/IniciativaForm.tsx:64 | 31 | 215 |
| `Card` | core/ui/components/Card/Card.tsx:15 | 27 | 77 |
| `RiesgoService.editar` | core/api/Riesgo/RiesgoService.ts:129 | 23 | 67 |
| `AttachmentUpload` | core/ui/patterns/AttachmentUpload/AttachmentUpload.tsx:16 | 22 | 103 |
| `HomeCard` | core/ui/patterns/HomeCards/HomeCards.tsx:5 | 21 | 72 |
| `MessageBar` | core/ui/patterns/Notifications/MessageBar.tsx:30 | 19 | 58 |
| `Dropdown` | core/ui/components/Dropdown/Dropdown.tsx:11 | 18 | 70 |
| `Header` | core/ui/patterns/Header/Header.tsx:8 | 18 | 60 |
| `renderBody` | wp/Iniciativa/IniciativaDetalle/IniciativaDetalle.tsx:163 | 18 | 45 |
| `Palancas` | wp/Palanca/Palancas/Palancas.tsx:60 | 18 | 201 |
| `SpinButton = React.forwardRef(callback)` | core/ui/components/Input/SpinButton.tsx:8 | 17 | 83 |
| `Chip` | core/ui/patterns/Chips/Chips.tsx:26 | 17 | 85 |
| `Switch` | core/ui/components/Switch/Switch.tsx:6 | 16 | 52 |
| `Table` | core/ui/components/Table/Table.tsx:46 | 16 | 175 |
| `ObjetivoDetalle` | wp/Objetivo/ObjetivoDetalle/ObjetivoDetalle.tsx:48 | 16 | 121 |
| `getDraftIssues` | wp/Iniciativa/resultadoClaveUtils.ts:237 | 15 | 40 |
| `PalancaDetalle` | wp/Palanca/PalancaDetalle/PalancaDetalle.tsx:60 | 15 | 140 |
| `Input = React.forwardRef(callback)` | core/ui/components/Input/Input.tsx:8 | 14 | 67 |
| `Multiline = React.forwardRef(callback)` | core/ui/components/Input/Multiline.tsx:8 | 14 | 77 |
| `getPresupuestoRuleMessage` | wp/Presupuesto/presupuestoUtils.ts:41 | 14 | 30 |
| `TareaAvancePanel` | wp/Tarea/TareaAvancePanel/TareaAvancePanel.tsx:52 | 14 | 159 |
| `TareasBandeja` | wp/Tarea/TareasBandeja/TareasBandeja.tsx:76 | 14 | 150 |
| `Callout` | core/ui/components/Callout/Callout.tsx:21 | 13 | 63 |
| `Combobox` | core/ui/components/Dropdown/Combobox.tsx:15 | 13 | 81 |
| `Rating` | core/ui/components/Rating/Rating.tsx:9 | 13 | 82 |
| `Picker` | core/ui/patterns/Picker/Picker.tsx:45 | 13 | 134 |
| `PalancaForm` | wp/Palanca/PalancaForm/PalancaForm.tsx:24 | 13 | 107 |
| `RiesgoFormPanel` | wp/Riesgo/RiesgoForm/RiesgoFormPanel.tsx:44 | 13 | 113 |
| `TareaPresupuesto` | wp/Tarea/TareaDetalle/TareaPresupuesto/TareaPresupuesto.tsx:31 | 13 | 82 |
| `RiesgoService.crear` | core/api/Riesgo/RiesgoService.ts:78 | 12 | 50 |
| `renderItem` | core/ui/patterns/CommandBar/CommandBar.tsx:52 | 12 | 50 |
| `ObjetivoInfo` | wp/Objetivo/ObjetivoDetalle/ObjetivoInfo/ObjetivoInfo.tsx:22 | 12 | 54 |
| `Avatar` | core/ui/components/Avatar/Avatar.tsx:19 | 11 | 25 |
| `Slider` | core/ui/components/Slider/Slider.tsx:10 | 11 | 53 |
| `ObjetivosTable` | wp/Objetivo/ObjetivosTable/ObjetivosTable.tsx:52 | 11 | 63 |
| `renderBody` | wp/Palanca/Palancas/Palancas.tsx:164 | 11 | 40 |
| `TareaFormPanel` | wp/Tarea/TareaForm/TareaFormPanel.tsx:39 | 11 | 122 |

Observaciones:
- 18 son componentes de pantalla del webpart o sus funciones de render (formularios, detalles, bandejas, paneles). Los formularios y detalles concentran los valores más altos (53, 48, 37, 36, 31) porque resuelven validaciones, modo creación/edición, estados de carga y permisos en el mismo cuerpo de render, con `&&` y ternarios en JSX.
- 20 son componentes del design system en `core/ui` (`Button`, `Card`, `Dropdown`, `Input`, etc.). Su CC sale casi toda de ternarios y `&&` que mapean props opcionales a clases CSS, no de lógica de negocio.
- 4 son lógica de negocio: `RiesgoService.editar` (23) y `RiesgoService.crear` (12) en `core/api`, y las reglas de validación `getDraftIssues` (15) y `getPresupuestoRuleMessage` (14) en utils del webpart.

### En el borde: CC 8-10 (30)

| Función | Archivo:línea | CC | Líneas |
|---|---|---:|---:|
| `Modal` | core/ui/patterns/Modal/Modal.tsx:6 | 10 | 41 |
| `matchesFiltros` | wp/Iniciativa/IniciativasBandeja/IniciativasBandeja.tsx:58 | 10 | 8 |
| `IniciativasBandeja` | wp/Iniciativa/IniciativasBandeja/IniciativasBandeja.tsx:81 | 10 | 129 |
| `renderBody` | wp/Palanca/PalancaDetalle/PalancaDetalle.tsx:112 | 10 | 47 |
| `buildUbicacion` | wp/shared/UbicacionPanel/ubicacionUtils.ts:39 | 10 | 73 |
| `saveEdicion` | wp/Tarea/TareaForm/TareaFormPanel.tsx:63 | 10 | 30 |
| `getFechasIssues` | wp/Tarea/tareaUtils.ts:106 | 10 | 18 |
| `matchesTareasFiltros` | wp/Tarea/tareaUtils.ts:165 | 10 | 9 |
| `AzureApi.handleResponse` | core/azure/AzureApi.ts:12 | 9 | 36 |
| `fluentColumns = columns.map(callback)` | core/ui/components/Table/Table.tsx:117 | 9 | 10 |
| `ActivityItem` | core/ui/patterns/ActivityItems/ActivityItems.tsx:13 | 9 | 33 |
| `useIniciativaFormMasters` | wp/Iniciativa/IniciativaForm/useIniciativaFormMasters.ts:22 | 9 | 28 |
| `save` | wp/Iniciativa/ResultadoClaveSeguimientoPanel/ResultadoClaveSeguimientoPanel.tsx:114 | 9 | 35 |
| `getAportePorValor` | wp/Iniciativa/resultadoClaveUtils.ts:125 | 9 | 16 |
| `save` | wp/Objetivo/ObjetivoForm/ObjetivoForm.tsx:179 | 9 | 32 |
| `PalancaBreadcrumb` | wp/Palanca/PalancaBreadcrumb/PalancaBreadcrumb.tsx:50 | 9 | 39 |
| `palancaRows = state.items.filter((palanca)=>palanca.Ac(callback)` | wp/Palanca/Palancas/Palancas.tsx:141 | 9 | 6 |
| `renderBody` | wp/Tarea/TareaDetalle/TareaDetalle.tsx:183 | 9 | 49 |
| `PresupuestoService.crearCecos` | core/api/PresupuestoTarea/PresupuestoService.ts:134 | 8 | 48 |
| `PresupuestoService.registrarEjecucion` | core/api/PresupuestoTarea/PresupuestoService.ts:183 | 8 | 47 |
| `AzureApi.handleError` | core/azure/AzureApi.ts:49 | 8 | 29 |
| `renderCell` | core/ui/components/Table/Table.tsx:15 | 8 | 30 |
| `getFigmaIconSource` | core/ui/foundations/icons/iconRegistry.ts:281 | 8 | 34 |
| `Tabs` | core/ui/patterns/Tabs/Tabs.tsx:12 | 8 | 58 |
| `getEstadoResultadoClave` | wp/Iniciativa/resultadoClaveUtils.ts:65 | 8 | 16 |
| `ObjetivoIniciativas` | wp/Objetivo/ObjetivoDetalle/ObjetivoIniciativas/ObjetivoIniciativas.tsx:29 | 8 | 66 |
| `save` | wp/Riesgo/RiesgoForm/RiesgoFormPanel.tsx:83 | 8 | 44 |
| `save` | wp/Tarea/TareaAvancePanel/TareaAvancePanel.tsx:91 | 8 | 43 |
| `save` | wp/Tarea/TareaForm/TareaFormPanel.tsx:94 | 8 | 36 |
| `useTareaFormMasters` | wp/Tarea/TareaForm/useTareaFormMasters.ts:22 | 8 | 23 |

---

## 3. Acoplamiento entre módulos (Robert C. Martin)

**Módulo** = cada archivo `.ts`/`.tsx` interno (387). **Dependencia** = cada `import`/`export ... from`/`require`/`import()` cuya ruta resuelve (con la resolución de módulos de TypeScript y el `tsconfig` del proyecto) a otro archivo de `src/`. Se cuentan también los imports solo de tipos, porque son dependencias de compilación. Se ignoran paquetes externos (`@pnp`, `@fluentui`, `react`, `ObjetivosVpWebPartStrings`) y los imports de estilos (104 archivos importan un `.module.scss`; no son módulos de lógica).

- **Ca** (aferente): cantidad de módulos internos distintos que importan a este.
- **Ce** (eferente): cantidad de módulos internos distintos que este importa.
- **I = Ce / (Ca + Ce)**.

### Resumen

| Métrica | Valor |
|---|---:|
| Módulos | 387 |
| Aristas de dependencia (pares únicos origen-destino) | 1.440 |
| Módulos aislados (Ca = Ce = 0) | 0 |
| I medio | 0,53 |

| Rango de I | Módulos |
|---|---:|
| I = 0 (estables puros: solo son importados) | 65 |
| 0 < I <= 0,25 | 32 |
| 0,25 < I <= 0,5 | 83 |
| 0,5 < I <= 0,75 | 108 |
| 0,75 < I < 1 | 76 |
| I = 1 (hojas puras: no los importa nadie) | 23 |

De las 23 hojas puras, una es el punto de entrada (`ObjetivosVpWebPart.ts`), otra es `UbicacionPanel.tsx` (carpeta nueva aún no conectada) y las 21 restantes son hooks de `core/api` que ningún módulo importa (`useItemXxxDataSource` de cada entidad, `useDecisionDataSource`, `useRiesgoDataSource`, `usePresupuestoTareaDataSource`, `useEmailManager`, `UsuarioRolServiceMock`): candidatos a código muerto.

### Módulos con mayor Ca (más estables / más usados)

| Módulo | Ca | Ce | I |
|---|---:|---:|---:|
| src/core/entities/index.ts | 170 | 19 | 0.10 |
| src/core/utils/Constants.ts | 75 | 0 | 0.00 |
| src/core/ui/foundations/index.ts | 58 | 7 | 0.11 |
| src/core/ui/components/index.ts | 54 | 15 | 0.22 |
| src/core/ui/patterns/index.ts | 52 | 20 | 0.28 |
| src/core/utils/index.ts | 45 | 4 | 0.08 |
| src/core/utils/Mappers.ts | 44 | 0 | 0.00 |
| src/core/api/index.ts | 33 | 3 | 0.08 |
| src/webparts/objetivosVp/components/Objetivo/objetivoUtils.ts | 29 | 3 | 0.09 |
| src/webparts/objetivosVp/components/shared/getColorStep.ts | 29 | 1 | 0.03 |
| src/core/pnp/sp/pnpjs-presets.ts | 21 | 0 | 0.00 |
| src/webparts/objetivosVp/components/Iniciativa/iniciativaUtils.ts | 21 | 5 | 0.19 |
| src/core/api/useDatasource.ts | 18 | 3 | 0.14 |
| src/webparts/objetivosVp/components/shared/SectionBand/SectionBand.tsx | 18 | 5 | 0.22 |
| src/webparts/objetivosVp/components/Tarea/tareaUtils.ts | 17 | 5 | 0.23 |

### Módulos con mayor Ce (más dependientes)

| Módulo | Ca | Ce | I |
|---|---:|---:|---:|
| src/webparts/objetivosVp/components/Iniciativa/IniciativaDetalle/IniciativaDetalle.tsx | 1 | 40 | 0.98 |
| src/webparts/objetivosVp/components/Tarea/TareaDetalle/TareaDetalle.tsx | 1 | 38 | 0.97 |
| src/webparts/objetivosVp/components/Palanca/PalancaDetalle/PalancaDetalle.tsx | 1 | 28 | 0.97 |
| src/webparts/objetivosVp/components/Palanca/Palancas/Palancas.tsx | 1 | 24 | 0.96 |
| src/webparts/objetivosVp/components/Objetivo/ObjetivoDetalle/ObjetivoDetalle.tsx | 1 | 23 | 0.96 |
| src/webparts/objetivosVp/components/Tarea/TareasBandeja/TareasBandeja.tsx | 1 | 23 | 0.96 |
| src/core/ui/patterns/index.ts | 52 | 20 | 0.28 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativasBandeja/IniciativasBandeja.tsx | 1 | 20 | 0.95 |
| src/core/entities/index.ts | 170 | 19 | 0.10 |
| src/webparts/objetivosVp/components/Tarea/TareaForm/TareaForm.tsx | 1 | 19 | 0.95 |
| src/webparts/objetivosVp/components/Tarea/TareaAvancePanel/TareaAvancePanel.tsx | 1 | 17 | 0.94 |
| src/webparts/objetivosVp/components/Tarea/TareaForm/TareaFormPanel.tsx | 3 | 17 | 0.85 |
| src/core/ui/components/index.ts | 54 | 15 | 0.22 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaForm/IniciativaForm.tsx | 1 | 15 | 0.94 |
| src/webparts/objetivosVp/components/Iniciativa/ResultadoClaveSeguimientoPanel/ResultadoClaveSeguimientoPanel.tsx | 1 | 15 | 0.94 |

Los barrels (`index.ts`) aparecen con Ca alto porque los componentes importan desde `core/entities`, `core/ui/components`, etc. en lugar del archivo concreto. Eso concentra el Ca en el barrel y le baja el Ca a cada archivo individual.

### Validación de la regla de dependencias estables

Regla: si A depende de B, debería cumplirse I(B) <= I(A). Se marca como excepción toda arista donde el módulo del que se depende es **más inestable** que el que depende.

| Resultado | Aristas | % |
|---|---:|---:|
| Cumplen la regla | 1.314 | 91,3 % |
| **Excepciones** | **126** | **8,7 %** |

Excepciones por capa (origen -> destino):

| Capas | Excepciones |
|---|---:|
| core/ui -> core/ui | 46 |
| core/api -> core/api | 25 |
| core/entities -> core/entities | 18 |
| webpart/components -> webpart/components | 18 |
| webpart/components -> core/ui | 8 |
| webpart/components -> core/api | 7 |
| core/utils -> core/utils | 1 |
| core/otros -> core/otros | 1 |
| core/api -> core/entities | 1 |
| webpart/components -> core/entities | 1 |

Lectura de las excepciones:

1. **Barrels (78 de 126).** Al menos uno de los dos extremos es un `index.ts`. Caso típico: `core/ui/components/index.ts` (I 0,22) reexporta `Button/index.ts` (I 0,67), que solo tiene un importador (el barrel padre) y por eso aparece inestable. Lo mismo con `core/entities/index.ts` (I 0,10) reexportando cada entidad (`Tarea.ts` 0,60, `Objetivo.ts` 0,75, etc.). Es un efecto de medir por archivo con barrels, no un acoplamiento real hacia código volátil.
2. **Hooks `useXxxDataSource` -> `XxxDataSource` / `XxxMock` (15).** El hook es muy importado (Ca alto, I bajo) y depende de la implementación SharePoint y del mock, que tienen más dependencias propias (PnP, entidades, utils). Es la inversión clásica que se resolvería con la interfaz `IDatasource` como única dependencia del hook.
3. **`PermisosProvider.tsx` (I 0,28) -> `useCurrentRol.ts` (0,83), `useCurrentUser.ts` (0,44), `AccesoDenegado.tsx` (0,67).** El proveedor de permisos es muy usado (13 consumidores) pero depende de hooks y de una pantalla más inestables.
4. **Contenedores de pantalla (`ObjetivosVp.tsx` 0,94 -> `IniciativaDetalle.tsx` 0,98, `TareaDetalle.tsx` 0,97, etc.) y `XxxFormPanel` -> `XxxForm`.** Diferencias de I menores a 0,2 entre módulos que son todos hojas de UI; impacto práctico bajo.
5. **`useDatasource.ts` (0,14) -> `IDatasource.ts` (0,20)**, `getPresupuestoService.ts` -> `PresupuestoService.ts`/DataSources, `ubicacionUtils.ts` -> `useUbicacionEstrategia.ts`: casos puntuales dentro de `core/api`.

<details>
<summary>Las 126 excepciones (origen, I origen, destino, I destino), ordenadas por diferencia de I</summary>

| Depende (origen) | I | De (destino) | I |
|---|---:|---|---:|
| src/core/api/index.ts | 0.08 | src/core/api/useItemDatasource.ts | 0.80 |
| src/core/ui/components/index.ts | 0.22 | src/core/ui/components/Input/index.ts | 0.89 |
| src/core/entities/index.ts | 0.10 | src/core/entities/Objetivo.ts | 0.75 |
| src/core/entities/index.ts | 0.10 | src/core/entities/Usuario.ts | 0.75 |
| src/core/entities/index.ts | 0.10 | src/core/entities/Iniciativa.ts | 0.75 |
| src/core/entities/index.ts | 0.10 | src/core/entities/ResultadoClave.ts | 0.75 |
| src/core/entities/index.ts | 0.10 | src/core/entities/AvanceTarea.ts | 0.75 |
| src/core/entities/index.ts | 0.10 | src/core/entities/Riesgo.ts | 0.75 |
| src/core/ui/components/index.ts | 0.22 | src/core/ui/components/Checkbox/index.ts | 0.80 |
| src/core/entities/index.ts | 0.10 | src/core/entities/Item.ts | 0.67 |
| src/core/entities/index.ts | 0.10 | src/core/entities/Palanca.ts | 0.67 |
| src/core/entities/index.ts | 0.10 | src/core/entities/Vicepresidencia.ts | 0.67 |
| src/core/entities/index.ts | 0.10 | src/core/entities/Departamento.ts | 0.67 |
| src/core/entities/index.ts | 0.10 | src/core/entities/Gerencia.ts | 0.67 |
| src/core/entities/index.ts | 0.10 | src/core/entities/Area.ts | 0.67 |
| src/core/entities/index.ts | 0.10 | src/core/entities/ComentarioIniciativa.ts | 0.67 |
| src/core/entities/index.ts | 0.10 | src/core/entities/Decision.ts | 0.67 |
| src/core/entities/index.ts | 0.10 | src/core/entities/ComentarioResultadoClave.ts | 0.67 |
| src/webparts/objetivosVp/components/shared/PermisosProvider.tsx | 0.28 | src/core/api/Usuario/useCurrentRol.ts | 0.83 |
| src/core/entities/index.ts | 0.10 | src/core/entities/Tarea.ts | 0.60 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/Notifications/index.ts | 0.75 |
| src/core/ui/components/index.ts | 0.22 | src/core/ui/components/ColorSwatch/index.ts | 0.67 |
| src/core/ui/components/index.ts | 0.22 | src/core/ui/components/Callout/index.ts | 0.67 |
| src/core/ui/components/index.ts | 0.22 | src/core/ui/components/Button/index.ts | 0.67 |
| src/core/ui/components/index.ts | 0.22 | src/core/ui/components/Card/index.ts | 0.67 |
| src/core/ui/components/index.ts | 0.22 | src/core/ui/components/Dropdown/index.ts | 0.67 |
| src/core/ui/components/index.ts | 0.22 | src/core/ui/components/Table/index.ts | 0.67 |
| src/core/ui/components/index.ts | 0.22 | src/core/ui/components/Tooltip/index.ts | 0.67 |
| src/core/ui/components/index.ts | 0.22 | src/core/ui/components/Switch/index.ts | 0.67 |
| src/core/ui/components/index.ts | 0.22 | src/core/ui/components/Slider/index.ts | 0.67 |
| src/core/ui/components/index.ts | 0.22 | src/core/ui/components/PersonaTag/index.ts | 0.67 |
| src/core/ui/components/index.ts | 0.22 | src/core/ui/components/Scrollable/index.ts | 0.67 |
| src/core/ui/components/index.ts | 0.22 | src/core/ui/components/Rating/index.ts | 0.67 |
| src/core/utils/index.ts | 0.08 | src/core/utils/Observer.ts | 0.50 |
| src/core/api/Iniciativa/useIniciativaDataSource.ts | 0.31 | src/core/api/Iniciativa/IniciativaMock.ts | 0.71 |
| src/core/entities/index.ts | 0.10 | src/core/entities/PresupuestoTarea.ts | 0.50 |
| src/core/entities/index.ts | 0.10 | src/core/entities/EjecucionPresupuesto.ts | 0.50 |
| src/core/ui/foundations/index.ts | 0.11 | src/core/ui/foundations/colors/index.ts | 0.50 |
| src/core/ui/foundations/index.ts | 0.11 | src/core/ui/foundations/brand/index.ts | 0.50 |
| src/core/ui/foundations/index.ts | 0.11 | src/core/ui/foundations/images/index.ts | 0.50 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/Header/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/HomeCards/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/Filters/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/Footer/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/ActivityItems/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/AttachmentUpload/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/Chips/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/CommandBar/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/EmptyState/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/Modal/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/Panel/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/PeopleSuggestion/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/Picker/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/Pivot/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/Progress/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/SearchBox/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/Surfaces/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/Tabs/index.ts | 0.67 |
| src/core/ui/patterns/index.ts | 0.28 | src/core/ui/patterns/TableFilters/index.ts | 0.67 |
| src/webparts/objetivosVp/components/shared/PermisosProvider.tsx | 0.28 | src/webparts/objetivosVp/components/Permisos/AccesoDenegado/AccesoDenegado.tsx | 0.67 |
| src/webparts/objetivosVp/components/Objetivo/useObjetivoNames.ts | 0.33 | src/core/api/Gerencia/useGerenciaDataSource.ts | 0.71 |
| src/webparts/objetivosVp/components/Objetivo/useObjetivoNames.ts | 0.33 | src/core/api/Vicepresidencia/useVicepresidenciaDataSource.ts | 0.71 |
| src/core/ui/foundations/icons/index.ts | 0.40 | src/core/ui/foundations/icons/FigmaIcon.tsx | 0.75 |
| src/core/api/ResultadoClave/useResultadoClaveDataSource.ts | 0.38 | src/core/api/ResultadoClave/ResultadoClaveMock.ts | 0.71 |
| src/core/api/PresupuestoTarea/getPresupuestoService.ts | 0.56 | src/core/api/PresupuestoTarea/PresupuestoService.ts | 0.88 |
| src/webparts/objetivosVp/components/shared/UbicacionEstrategia/UbicacionEstrategia.tsx | 0.56 | src/webparts/objetivosVp/components/shared/UbicacionEstrategia/UbicacionEstrategiaPanel/UbicacionEstrategiaPanel.tsx | 0.88 |
| src/core/ui/foundations/index.ts | 0.11 | src/core/ui/foundations/icons/index.ts | 0.40 |
| src/core/api/Objetivo/useObjetivoDataSource.ts | 0.31 | src/core/api/Objetivo/ObjetivoMock.ts | 0.60 |
| src/core/api/ResultadoClave/useResultadoClaveDataSource.ts | 0.38 | src/core/api/ResultadoClave/ResultadoClaveDataSource.ts | 0.67 |
| src/core/api/PresupuestoTarea/getPresupuestoService.ts | 0.56 | src/core/api/EjecucionPresupuesto/EjecucionPresupuestoDataSource.ts | 0.83 |
| src/core/api/Objetivo/useObjetivoDataSource.ts | 0.31 | src/core/api/Objetivo/ObjetivoDataSource.ts | 0.57 |
| src/webparts/objetivosVp/components/shared/UbicacionEstrategia/UbicacionEstrategia.tsx | 0.56 | src/core/api/UbicacionEstrategia/useUbicacionEstrategia.ts | 0.80 |
| src/core/api/Iniciativa/useIniciativaDataSource.ts | 0.31 | src/core/api/Iniciativa/IniciativaDataSource.ts | 0.56 |
| src/webparts/objetivosVp/components/Objetivo/useObjetivoNames.ts | 0.33 | src/core/api/Departamento/useDepartamentoDataSource.ts | 0.56 |
| src/webparts/objetivosVp/components/Objetivo/ObjetivoForm/ObjetivoFormPanel.tsx | 0.73 | src/webparts/objetivosVp/components/Objetivo/ObjetivoForm/ObjetivoForm.tsx | 0.93 |
| src/core/api/Area/useAreaDataSource.ts | 0.56 | src/core/api/Area/AreaMock.ts | 0.75 |
| src/core/api/Departamento/useDepartamentoDataSource.ts | 0.56 | src/core/api/Departamento/DepartamentoMock.ts | 0.75 |
| src/webparts/objetivosVp/components/shared/UbicacionEstrategia/UbicacionEstrategia.tsx | 0.56 | src/webparts/objetivosVp/components/shared/LocationButton/LocationButton.tsx | 0.75 |
| src/webparts/objetivosVp/components/Objetivo/objetivoUtils.ts | 0.09 | src/core/ui/patterns/index.ts | 0.28 |
| src/core/ui/components/index.ts | 0.22 | src/core/ui/components/Avatar/index.ts | 0.40 |
| src/core/ui/layouts/index.ts | 0.50 | src/core/ui/layouts/Nav/index.ts | 0.67 |
| src/webparts/objetivosVp/components/shared/PermisosProvider.tsx | 0.28 | src/core/api/Usuario/useCurrentUser.ts | 0.44 |
| src/webparts/objetivosVp/components/shared/SuccessNotice/SuccessNotice.tsx | 0.13 | src/core/ui/patterns/index.ts | 0.28 |
| src/webparts/objetivosVp/components/shared/UbicacionEstrategia/UbicacionEstrategia.tsx | 0.56 | src/webparts/objetivosVp/components/shared/UbicacionEstrategia/ubicacionUtils.ts | 0.70 |
| src/core/api/Riesgo/useRiesgosTarea.ts | 0.67 | src/core/api/Riesgo/RiesgoService.ts | 0.80 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaForm/IniciativaFormPanel.tsx | 0.81 | src/webparts/objetivosVp/components/Iniciativa/IniciativaForm/IniciativaForm.tsx | 0.94 |
| src/core/api/index.ts | 0.08 | src/core/api/IDatasource.ts | 0.20 |
| src/core/api/Area/useAreaDataSource.ts | 0.56 | src/core/api/Area/AreaDataSource.ts | 0.67 |
| src/core/api/Departamento/useDepartamentoDataSource.ts | 0.56 | src/core/api/Departamento/DepartamentoDataSource.ts | 0.67 |
| src/core/azure/AzureApi.ts | 0.75 | src/core/index.ts | 0.86 |
| src/webparts/objetivosVp/components/Objetivo/ObjetivoForm/ObjetivoFormPanel.tsx | 0.73 | src/webparts/objetivosVp/components/Objetivo/ObjetivoForm/useObjetivoFormMasters.ts | 0.83 |
| src/webparts/objetivosVp/components/shared/UbicacionEstrategia/ubicacionUtils.ts | 0.70 | src/core/api/UbicacionEstrategia/useUbicacionEstrategia.ts | 0.80 |
| src/core/api/Tarea/TareaDataSource.ts | 0.50 | src/core/entities/Tarea.ts | 0.60 |
| src/core/ui/components/Avatar/index.ts | 0.40 | src/core/ui/components/Avatar/Avatar.tsx | 0.50 |
| src/core/ui/foundations/icons/index.ts | 0.40 | src/core/ui/foundations/icons/Icon.tsx | 0.50 |
| src/webparts/objetivosVp/components/Tarea/TareaForm/TareaFormPanel.tsx | 0.85 | src/webparts/objetivosVp/components/Tarea/TareaForm/TareaForm.tsx | 0.95 |
| src/webparts/objetivosVp/components/Iniciativa/iniciativaUtils.ts | 0.19 | src/core/ui/patterns/index.ts | 0.28 |
| src/core/ui/patterns/ActivityItems/index.ts | 0.67 | src/core/ui/patterns/ActivityItems/ActivityItems.tsx | 0.75 |
| src/core/ui/patterns/Filters/index.ts | 0.67 | src/core/ui/patterns/Filters/Filters.tsx | 0.75 |
| src/core/ui/patterns/Header/index.ts | 0.67 | src/core/ui/patterns/Header/Header.tsx | 0.75 |
| src/webparts/objetivosVp/components/shared/HeaderChip/HeaderChip.tsx | 0.20 | src/core/ui/patterns/index.ts | 0.28 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaForm/IniciativaFormPanel.tsx | 0.81 | src/webparts/objetivosVp/components/Iniciativa/IniciativaForm/useIniciativaFormMasters.ts | 0.89 |
| src/webparts/objetivosVp/components/shared/getColorStep.ts | 0.03 | src/core/ui/foundations/index.ts | 0.11 |
| src/core/api/PresupuestoTarea/getPresupuestoService.ts | 0.56 | src/core/api/PresupuestoTarea/PresupuestoTareaDataSource.ts | 0.63 |
| src/webparts/objetivosVp/components/shared/SectionBand/SectionBand.tsx | 0.22 | src/core/ui/patterns/index.ts | 0.28 |
| src/core/api/index.ts | 0.08 | src/core/api/useDatasource.ts | 0.14 |
| src/core/api/useDatasource.ts | 0.14 | src/core/api/IDatasource.ts | 0.20 |
| src/core/api/PresupuestoTarea/usePresupuestoTarea.ts | 0.50 | src/core/api/PresupuestoTarea/getPresupuestoService.ts | 0.56 |
| src/core/api/Tarea/useTareaDataSource.ts | 0.44 | src/core/api/Tarea/TareaDataSource.ts | 0.50 |
| src/core/api/Usuario/useCurrentUser.ts | 0.44 | src/core/api/Usuario/UsuarioDataSource.ts | 0.50 |
| src/webparts/objetivosVp/components/Tarea/tareaUtils.ts | 0.23 | src/core/ui/patterns/index.ts | 0.28 |
| src/core/api/Palanca/usePalancaDataSource.ts | 0.56 | src/core/api/Palanca/PalancaMock.ts | 0.60 |
| src/webparts/objetivosVp/components/Tarea/TareaForm/TareaFormPanel.tsx | 0.85 | src/webparts/objetivosVp/components/Tarea/TareaForm/useTareaFormMasters.ts | 0.89 |
| src/webparts/objetivosVp/components/ObjetivosVp/ObjetivosVp.tsx | 0.94 | src/webparts/objetivosVp/components/Iniciativa/IniciativaDetalle/IniciativaDetalle.tsx | 0.98 |
| src/webparts/objetivosVp/components/ObjetivosVp/ObjetivosVp.tsx | 0.94 | src/webparts/objetivosVp/components/Tarea/TareaDetalle/TareaDetalle.tsx | 0.97 |
| src/core/api/Gerencia/useGerenciaDataSource.ts | 0.71 | src/core/api/Gerencia/GerenciaMock.ts | 0.75 |
| src/core/api/Vicepresidencia/useVicepresidenciaDataSource.ts | 0.71 | src/core/api/Vicepresidencia/VicepresidenciaMock.ts | 0.75 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaDetalle/IniciativaRiesgos/IniciativaRiesgos.tsx | 0.80 | src/webparts/objetivosVp/components/Riesgo/RiesgosTable/RiesgosTable.tsx | 0.83 |
| src/webparts/objetivosVp/components/ObjetivosVp/ObjetivosVp.tsx | 0.94 | src/webparts/objetivosVp/components/Palanca/PalancaDetalle/PalancaDetalle.tsx | 0.97 |
| src/webparts/objetivosVp/components/Iniciativa/ConfirmacionModal/ConfirmacionModal.tsx | 0.25 | src/core/ui/patterns/index.ts | 0.28 |
| src/webparts/objetivosVp/components/ObjetivosVp/ObjetivosVp.tsx | 0.94 | src/webparts/objetivosVp/components/Palanca/Palancas/Palancas.tsx | 0.96 |
| src/webparts/objetivosVp/components/ObjetivosVp/ObjetivosVp.tsx | 0.94 | src/webparts/objetivosVp/components/Objetivo/ObjetivoDetalle/ObjetivoDetalle.tsx | 0.96 |
| src/webparts/objetivosVp/components/ObjetivosVp/ObjetivosVp.tsx | 0.94 | src/webparts/objetivosVp/components/Tarea/TareasBandeja/TareasBandeja.tsx | 0.96 |
| src/core/api/Palanca/usePalancaDataSource.ts | 0.56 | src/core/api/Palanca/PalancaDataSource.ts | 0.57 |
| src/webparts/objetivosVp/components/ObjetivosVp/ObjetivosVp.tsx | 0.94 | src/webparts/objetivosVp/components/Iniciativa/IniciativasBandeja/IniciativasBandeja.tsx | 0.95 |
| src/webparts/objetivosVp/components/Objetivo/objetivoUtils.ts | 0.09 | src/core/entities/index.ts | 0.10 |

</details>

<details>
<summary>Tabla completa Ca / Ce / I de los 387 módulos</summary>

| Módulo | Ca | Ce | I |
|---|---:|---:|---:|
| src/core/actions/Actions.ts | 2 | 1 | 0.33 |
| src/core/api/Area/AreaDataSource.ts | 2 | 4 | 0.67 |
| src/core/api/Area/AreaMock.ts | 1 | 3 | 0.75 |
| src/core/api/Area/IAreaDataSource.ts | 2 | 1 | 0.33 |
| src/core/api/Area/useAreaDataSource.ts | 4 | 5 | 0.56 |
| src/core/api/Area/useItemAreaDataSource.ts | 0 | 3 | 1.00 |
| src/core/api/AvanceTarea/AvanceTareaDataSource.ts | 3 | 4 | 0.57 |
| src/core/api/AvanceTarea/IAvanceTareaDataSource.ts | 1 | 1 | 0.50 |
| src/core/api/AvanceTarea/useAvancesTarea.ts | 1 | 2 | 0.67 |
| src/core/api/AvanceTarea/useAvanceTareaDataSource.ts | 2 | 4 | 0.67 |
| src/core/api/AvanceTarea/useItemAvanceTareaDataSource.ts | 0 | 3 | 1.00 |
| src/core/api/ComentarioIniciativa/ComentarioIniciativaDataSource.ts | 3 | 4 | 0.57 |
| src/core/api/ComentarioIniciativa/ComentarioIniciativaMock.ts | 2 | 5 | 0.71 |
| src/core/api/ComentarioIniciativa/IComentarioIniciativaDataSource.ts | 3 | 1 | 0.25 |
| src/core/api/ComentarioIniciativa/useComentarioIniciativaDataSource.ts | 1 | 5 | 0.83 |
| src/core/api/ComentarioIniciativa/useComentariosIniciativa.ts | 1 | 4 | 0.80 |
| src/core/api/ComentarioIniciativa/useItemComentarioIniciativaDataSource.ts | 0 | 3 | 1.00 |
| src/core/api/ComentarioResultadoClave/ComentarioResultadoClaveDataSource.ts | 3 | 4 | 0.57 |
| src/core/api/ComentarioResultadoClave/ComentarioResultadoClaveMock.ts | 3 | 5 | 0.63 |
| src/core/api/ComentarioResultadoClave/IComentarioResultadoClaveDataSource.ts | 3 | 1 | 0.25 |
| src/core/api/ComentarioResultadoClave/useComentarioResultadoClaveDataSource.ts | 1 | 5 | 0.83 |
| src/core/api/ComentarioResultadoClave/useComentariosResultadoClave.ts | 1 | 4 | 0.80 |
| src/core/api/ComentarioResultadoClave/useItemComentarioResultadoClaveDataSource.ts | 0 | 4 | 1.00 |
| src/core/api/Decision/DecisionDataSource.ts | 3 | 4 | 0.57 |
| src/core/api/Decision/IDecisionDataSource.ts | 2 | 1 | 0.33 |
| src/core/api/Decision/useDecisionDataSource.ts | 0 | 4 | 1.00 |
| src/core/api/Decision/useItemDecisionDataSource.ts | 0 | 3 | 1.00 |
| src/core/api/Departamento/DepartamentoDataSource.ts | 2 | 4 | 0.67 |
| src/core/api/Departamento/DepartamentoMock.ts | 1 | 3 | 0.75 |
| src/core/api/Departamento/IDepartamentoDataSource.ts | 2 | 1 | 0.33 |
| src/core/api/Departamento/useDepartamentoDataSource.ts | 4 | 5 | 0.56 |
| src/core/api/Departamento/useItemDepartamentoDataSource.ts | 0 | 3 | 1.00 |
| src/core/api/EjecucionPresupuesto/EjecucionPresupuestoDataSource.ts | 1 | 5 | 0.83 |
| src/core/api/EjecucionPresupuesto/IEjecucionPresupuestoDataSource.ts | 2 | 1 | 0.33 |
| src/core/api/Email/EmailManager.ts | 1 | 4 | 0.80 |
| src/core/api/Email/IEmailManager.ts | 2 | 0 | 0.00 |
| src/core/api/Email/ISendEmailConfig.ts | 2 | 0 | 0.00 |
| src/core/api/Email/useEmailManager.ts | 0 | 5 | 1.00 |
| src/core/api/Gerencia/GerenciaDataSource.ts | 2 | 4 | 0.67 |
| src/core/api/Gerencia/GerenciaMock.ts | 1 | 3 | 0.75 |
| src/core/api/Gerencia/IGerenciaDataSource.ts | 2 | 1 | 0.33 |
| src/core/api/Gerencia/useGerenciaDataSource.ts | 2 | 5 | 0.71 |
| src/core/api/Gerencia/useItemGerenciaDataSource.ts | 0 | 3 | 1.00 |
| src/core/api/IDatasource.ts | 4 | 1 | 0.20 |
| src/core/api/index.ts | 33 | 3 | 0.08 |
| src/core/api/Iniciativa/IIniciativaDataSource.ts | 4 | 1 | 0.20 |
| src/core/api/Iniciativa/IniciativaDataSource.ts | 4 | 5 | 0.56 |
| src/core/api/Iniciativa/IniciativaMock.ts | 2 | 5 | 0.71 |
| src/core/api/Iniciativa/useIniciativaDataSource.ts | 11 | 5 | 0.31 |
| src/core/api/Iniciativa/useItemIniciativaDataSource.ts | 0 | 3 | 1.00 |
| src/core/api/ItemDatasource.ts | 1 | 4 | 0.80 |
| src/core/api/ItemMock.ts | 1 | 2 | 0.67 |
| src/core/api/lookupFilters.ts | 2 | 0 | 0.00 |
| src/core/api/Objetivo/IObjetivoDataSource.ts | 3 | 1 | 0.25 |
| src/core/api/Objetivo/ObjetivoDataSource.ts | 3 | 4 | 0.57 |
| src/core/api/Objetivo/ObjetivoMock.ts | 2 | 3 | 0.60 |
| src/core/api/Objetivo/useItemObjetivoDataSource.ts | 0 | 3 | 1.00 |
| src/core/api/Objetivo/useObjetivoDataSource.ts | 11 | 5 | 0.31 |
| src/core/api/Palanca/IPalancaDataSource.ts | 3 | 1 | 0.25 |
| src/core/api/Palanca/PalancaDataSource.ts | 3 | 4 | 0.57 |
| src/core/api/Palanca/PalancaMock.ts | 2 | 3 | 0.60 |
| src/core/api/Palanca/useItemPalancaDataSource.ts | 0 | 3 | 1.00 |
| src/core/api/Palanca/usePalancaDataSource.ts | 4 | 5 | 0.56 |
| src/core/api/PresupuestoTarea/getPresupuestoService.ts | 4 | 5 | 0.56 |
| src/core/api/PresupuestoTarea/IPresupuestoService.ts | 4 | 2 | 0.33 |
| src/core/api/PresupuestoTarea/IPresupuestoTareaDataSource.ts | 2 | 1 | 0.33 |
| src/core/api/PresupuestoTarea/presupuestoReglas.ts | 11 | 2 | 0.15 |
| src/core/api/PresupuestoTarea/PresupuestoService.ts | 1 | 7 | 0.88 |
| src/core/api/PresupuestoTarea/PresupuestoTareaDataSource.ts | 3 | 5 | 0.63 |
| src/core/api/PresupuestoTarea/useItemPresupuestoTareaDataSource.ts | 0 | 3 | 1.00 |
| src/core/api/PresupuestoTarea/usePresupuestoIniciativa.ts | 1 | 4 | 0.80 |
| src/core/api/PresupuestoTarea/usePresupuestoTarea.ts | 2 | 2 | 0.50 |
| src/core/api/PresupuestoTarea/usePresupuestoTareaDataSource.ts | 0 | 4 | 1.00 |
| src/core/api/ResultadoClave/IResultadoClaveDataSource.ts | 2 | 1 | 0.33 |
| src/core/api/ResultadoClave/ResultadoClaveDataSource.ts | 2 | 4 | 0.67 |
| src/core/api/ResultadoClave/ResultadoClaveMock.ts | 2 | 5 | 0.71 |
| src/core/api/ResultadoClave/useItemResultadoClaveDataSource.ts | 0 | 4 | 1.00 |
| src/core/api/ResultadoClave/useResultadoClaveDataSource.ts | 8 | 5 | 0.38 |
| src/core/api/Riesgo/IRiesgoDataSource.ts | 2 | 1 | 0.33 |
| src/core/api/Riesgo/IRiesgoService.ts | 8 | 3 | 0.27 |
| src/core/api/Riesgo/RiesgoDataSource.ts | 3 | 4 | 0.57 |
| src/core/api/Riesgo/riesgoReglas.ts | 7 | 2 | 0.22 |
| src/core/api/Riesgo/RiesgoService.ts | 3 | 12 | 0.80 |
| src/core/api/Riesgo/useItemRiesgoDataSource.ts | 0 | 3 | 1.00 |
| src/core/api/Riesgo/useRiesgoDataSource.ts | 0 | 4 | 1.00 |
| src/core/api/Riesgo/useRiesgosIniciativa.ts | 1 | 5 | 0.83 |
| src/core/api/Riesgo/useRiesgosTarea.ts | 1 | 2 | 0.67 |
| src/core/api/Tarea/ITareaDataSource.ts | 3 | 1 | 0.25 |
| src/core/api/Tarea/TareaDataSource.ts | 6 | 6 | 0.50 |
| src/core/api/Tarea/useItemTareaDataSource.ts | 0 | 3 | 1.00 |
| src/core/api/Tarea/useTareaDataSource.ts | 5 | 4 | 0.44 |
| src/core/api/Tarea/useTareasIniciativa.ts | 2 | 2 | 0.50 |
| src/core/api/UbicacionEstrategia/useUbicacionEstrategia.ts | 3 | 12 | 0.80 |
| src/core/api/useDatasource.ts | 18 | 3 | 0.14 |
| src/core/api/useItemDatasource.ts | 1 | 4 | 0.80 |
| src/core/api/Usuario/GrupoRolDataSource.ts | 1 | 3 | 0.75 |
| src/core/api/Usuario/GrupoRolMock.ts | 1 | 3 | 0.75 |
| src/core/api/Usuario/IGrupoRolDataSource.ts | 4 | 1 | 0.20 |
| src/core/api/Usuario/IUsuarioDataSource.ts | 6 | 2 | 0.25 |
| src/core/api/Usuario/IUsuarioRolService.ts | 2 | 2 | 0.50 |
| src/core/api/Usuario/useCurrentRol.ts | 1 | 5 | 0.83 |
| src/core/api/Usuario/useCurrentUser.ts | 5 | 4 | 0.44 |
| src/core/api/Usuario/useItemUsuarioDataSource.ts | 0 | 3 | 1.00 |
| src/core/api/Usuario/useUsuarioDataSource.ts | 2 | 5 | 0.71 |
| src/core/api/Usuario/UsuarioDataSource.ts | 5 | 5 | 0.50 |
| src/core/api/Usuario/UsuarioMock.ts | 9 | 4 | 0.31 |
| src/core/api/Usuario/UsuarioRolService.ts | 1 | 8 | 0.89 |
| src/core/api/Usuario/UsuarioRolServiceMock.ts | 0 | 9 | 1.00 |
| src/core/api/Vicepresidencia/IVicepresidenciaDataSource.ts | 2 | 1 | 0.33 |
| src/core/api/Vicepresidencia/useItemVicepresidenciaDataSource.ts | 0 | 3 | 1.00 |
| src/core/api/Vicepresidencia/useVicepresidenciaDataSource.ts | 2 | 5 | 0.71 |
| src/core/api/Vicepresidencia/VicepresidenciaDataSource.ts | 2 | 4 | 0.67 |
| src/core/api/Vicepresidencia/VicepresidenciaMock.ts | 1 | 3 | 0.75 |
| src/core/azure/AFBackend.ts | 1 | 4 | 0.80 |
| src/core/azure/AzureApi.ts | 1 | 3 | 0.75 |
| src/core/azure/AzureFunctions.ts | 1 | 4 | 0.80 |
| src/core/azure/AzureResponse.ts | 3 | 0 | 0.00 |
| src/core/entities/Area.ts | 1 | 2 | 0.67 |
| src/core/entities/AvanceTarea.ts | 1 | 3 | 0.75 |
| src/core/entities/BaseEntity.ts | 1 | 0 | 0.00 |
| src/core/entities/ComentarioIniciativa.ts | 1 | 2 | 0.67 |
| src/core/entities/ComentarioResultadoClave.ts | 1 | 2 | 0.67 |
| src/core/entities/Decision.ts | 1 | 2 | 0.67 |
| src/core/entities/Departamento.ts | 1 | 2 | 0.67 |
| src/core/entities/EjecucionPresupuesto.ts | 2 | 2 | 0.50 |
| src/core/entities/Email.ts | 4 | 0 | 0.00 |
| src/core/entities/ErrorMsg.ts | 1 | 0 | 0.00 |
| src/core/entities/Gerencia.ts | 1 | 2 | 0.67 |
| src/core/entities/index.ts | 170 | 19 | 0.10 |
| src/core/entities/Iniciativa.ts | 1 | 3 | 0.75 |
| src/core/entities/Item.ts | 1 | 2 | 0.67 |
| src/core/entities/Objetivo.ts | 1 | 3 | 0.75 |
| src/core/entities/Palanca.ts | 1 | 2 | 0.67 |
| src/core/entities/PresupuestoTarea.ts | 2 | 2 | 0.50 |
| src/core/entities/ResultadoClave.ts | 1 | 3 | 0.75 |
| src/core/entities/Riesgo.ts | 1 | 3 | 0.75 |
| src/core/entities/Tarea.ts | 2 | 3 | 0.60 |
| src/core/entities/User.ts | 1 | 0 | 0.00 |
| src/core/entities/Usuario.ts | 1 | 3 | 0.75 |
| src/core/entities/Vicepresidencia.ts | 1 | 2 | 0.67 |
| src/core/index.ts | 1 | 6 | 0.86 |
| src/core/pnp/sp/pnpjs-presets.ts | 21 | 0 | 0.00 |
| src/core/ui/components/Avatar/Avatar.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/Avatar/Avatar.types.ts | 2 | 0 | 0.00 |
| src/core/ui/components/Avatar/index.ts | 3 | 2 | 0.40 |
| src/core/ui/components/Button/Button.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/Button/Button.types.ts | 2 | 0 | 0.00 |
| src/core/ui/components/Button/index.ts | 1 | 2 | 0.67 |
| src/core/ui/components/Callout/Callout.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/Callout/Callout.types.ts | 2 | 0 | 0.00 |
| src/core/ui/components/Callout/index.ts | 1 | 2 | 0.67 |
| src/core/ui/components/Card/Card.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/Card/Card.types.ts | 2 | 0 | 0.00 |
| src/core/ui/components/Card/index.ts | 1 | 2 | 0.67 |
| src/core/ui/components/Checkbox/Checkbox.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/Checkbox/Checkbox.types.ts | 2 | 0 | 0.00 |
| src/core/ui/components/Checkbox/ChoiceGroup.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/Checkbox/ChoiceGroup.types.ts | 2 | 0 | 0.00 |
| src/core/ui/components/Checkbox/index.ts | 1 | 4 | 0.80 |
| src/core/ui/components/ColorSwatch/ColorSwatch.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/ColorSwatch/ColorSwatch.types.ts | 2 | 0 | 0.00 |
| src/core/ui/components/ColorSwatch/index.ts | 1 | 2 | 0.67 |
| src/core/ui/components/Dropdown/Combobox.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/Dropdown/Combobox.types.ts | 2 | 1 | 0.33 |
| src/core/ui/components/Dropdown/Dropdown.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/Dropdown/Dropdown.types.ts | 3 | 0 | 0.00 |
| src/core/ui/components/Dropdown/index.ts | 2 | 4 | 0.67 |
| src/core/ui/components/index.ts | 54 | 15 | 0.22 |
| src/core/ui/components/Input/index.ts | 1 | 8 | 0.89 |
| src/core/ui/components/Input/Input.tsx | 2 | 1 | 0.33 |
| src/core/ui/components/Input/Input.types.ts | 3 | 0 | 0.00 |
| src/core/ui/components/Input/Multiline.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/Input/Multiline.types.ts | 2 | 0 | 0.00 |
| src/core/ui/components/Input/SpinButton.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/Input/SpinButton.types.ts | 2 | 0 | 0.00 |
| src/core/ui/components/Input/TimeInput.tsx | 1 | 2 | 0.67 |
| src/core/ui/components/Input/TimeInput.types.ts | 2 | 1 | 0.33 |
| src/core/ui/components/PersonaTag/index.ts | 1 | 2 | 0.67 |
| src/core/ui/components/PersonaTag/PersonaTag.tsx | 1 | 2 | 0.67 |
| src/core/ui/components/PersonaTag/PersonaTag.types.ts | 2 | 0 | 0.00 |
| src/core/ui/components/Rating/index.ts | 1 | 2 | 0.67 |
| src/core/ui/components/Rating/Rating.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/Rating/Rating.types.ts | 2 | 0 | 0.00 |
| src/core/ui/components/Scrollable/index.ts | 1 | 2 | 0.67 |
| src/core/ui/components/Scrollable/Scrollable.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/Scrollable/Scrollable.types.ts | 2 | 0 | 0.00 |
| src/core/ui/components/Slider/index.ts | 1 | 2 | 0.67 |
| src/core/ui/components/Slider/Slider.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/Slider/Slider.types.ts | 2 | 0 | 0.00 |
| src/core/ui/components/Switch/index.ts | 1 | 2 | 0.67 |
| src/core/ui/components/Switch/Switch.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/Switch/Switch.types.ts | 2 | 0 | 0.00 |
| src/core/ui/components/Table/index.ts | 1 | 2 | 0.67 |
| src/core/ui/components/Table/Table.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/Table/Table.types.ts | 2 | 0 | 0.00 |
| src/core/ui/components/Tooltip/index.ts | 1 | 2 | 0.67 |
| src/core/ui/components/Tooltip/Tooltip.tsx | 1 | 1 | 0.50 |
| src/core/ui/components/Tooltip/Tooltip.types.ts | 2 | 0 | 0.00 |
| src/core/ui/foundations/brand/brandAssets.ts | 2 | 0 | 0.00 |
| src/core/ui/foundations/brand/BrandLogo.tsx | 1 | 1 | 0.50 |
| src/core/ui/foundations/brand/index.ts | 2 | 2 | 0.50 |
| src/core/ui/foundations/colors/colorScales.ts | 1 | 0 | 0.00 |
| src/core/ui/foundations/colors/index.ts | 1 | 1 | 0.50 |
| src/core/ui/foundations/elevation/index.ts | 1 | 0 | 0.00 |
| src/core/ui/foundations/icons/FigmaIcon.tsx | 1 | 3 | 0.75 |
| src/core/ui/foundations/icons/Icon.tsx | 2 | 2 | 0.50 |
| src/core/ui/foundations/icons/Icon.types.ts | 1 | 1 | 0.50 |
| src/core/ui/foundations/icons/iconRegistry.ts | 2 | 1 | 0.33 |
| src/core/ui/foundations/icons/index.ts | 6 | 4 | 0.40 |
| src/core/ui/foundations/icons/sizes.ts | 5 | 0 | 0.00 |
| src/core/ui/foundations/images/imageAssets.ts | 1 | 0 | 0.00 |
| src/core/ui/foundations/images/index.ts | 1 | 1 | 0.50 |
| src/core/ui/foundations/index.ts | 58 | 7 | 0.11 |
| src/core/ui/foundations/spacing/index.ts | 1 | 0 | 0.00 |
| src/core/ui/foundations/typography/index.ts | 1 | 0 | 0.00 |
| src/core/ui/index.ts | 1 | 4 | 0.80 |
| src/core/ui/layouts/index.ts | 1 | 1 | 0.50 |
| src/core/ui/layouts/Nav/index.ts | 1 | 2 | 0.67 |
| src/core/ui/layouts/Nav/Nav.tsx | 1 | 1 | 0.50 |
| src/core/ui/layouts/Nav/Nav.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/ActivityItems/ActivityItems.tsx | 1 | 3 | 0.75 |
| src/core/ui/patterns/ActivityItems/ActivityItems.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/ActivityItems/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/AttachmentUpload/AttachmentUpload.tsx | 1 | 1 | 0.50 |
| src/core/ui/patterns/AttachmentUpload/AttachmentUpload.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/AttachmentUpload/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/Chips/Chips.tsx | 1 | 2 | 0.67 |
| src/core/ui/patterns/Chips/Chips.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/Chips/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/CommandBar/CommandBar.tsx | 1 | 1 | 0.50 |
| src/core/ui/patterns/CommandBar/CommandBar.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/CommandBar/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/EmptyState/EmptyState.tsx | 1 | 1 | 0.50 |
| src/core/ui/patterns/EmptyState/EmptyState.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/EmptyState/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/Filters/Filters.tsx | 1 | 3 | 0.75 |
| src/core/ui/patterns/Filters/Filters.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/Filters/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/Footer/Footer.tsx | 1 | 1 | 0.50 |
| src/core/ui/patterns/Footer/Footer.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/Footer/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/Header/Header.tsx | 1 | 3 | 0.75 |
| src/core/ui/patterns/Header/Header.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/Header/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/HomeCards/HomeCards.tsx | 1 | 1 | 0.50 |
| src/core/ui/patterns/HomeCards/HomeCards.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/HomeCards/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/index.ts | 52 | 20 | 0.28 |
| src/core/ui/patterns/Modal/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/Modal/Modal.tsx | 1 | 1 | 0.50 |
| src/core/ui/patterns/Modal/Modal.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/Notifications/index.ts | 1 | 3 | 0.75 |
| src/core/ui/patterns/Notifications/MessageBar.tsx | 1 | 1 | 0.50 |
| src/core/ui/patterns/Notifications/MessageBar.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/Notifications/Toast.tsx | 1 | 0 | 0.00 |
| src/core/ui/patterns/Panel/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/Panel/Panel.tsx | 1 | 1 | 0.50 |
| src/core/ui/patterns/Panel/Panel.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/PeopleSuggestion/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/PeopleSuggestion/PeopleSuggestion.tsx | 1 | 2 | 0.67 |
| src/core/ui/patterns/PeopleSuggestion/PeopleSuggestion.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/Picker/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/Picker/Picker.tsx | 1 | 1 | 0.50 |
| src/core/ui/patterns/Picker/Picker.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/Pivot/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/Pivot/Pivot.tsx | 1 | 1 | 0.50 |
| src/core/ui/patterns/Pivot/Pivot.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/Progress/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/Progress/Progress.tsx | 1 | 1 | 0.50 |
| src/core/ui/patterns/Progress/Progress.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/SearchBox/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/SearchBox/SearchBox.tsx | 1 | 1 | 0.50 |
| src/core/ui/patterns/SearchBox/SearchBox.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/Surfaces/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/Surfaces/Surfaces.tsx | 1 | 1 | 0.50 |
| src/core/ui/patterns/Surfaces/Surfaces.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/TableFilters/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/TableFilters/TableFilters.tsx | 1 | 2 | 0.67 |
| src/core/ui/patterns/TableFilters/TableFilters.types.ts | 2 | 0 | 0.00 |
| src/core/ui/patterns/Tabs/index.ts | 1 | 2 | 0.67 |
| src/core/ui/patterns/Tabs/Tabs.tsx | 1 | 1 | 0.50 |
| src/core/ui/patterns/Tabs/Tabs.types.ts | 2 | 0 | 0.00 |
| src/core/utils/Constants.ts | 75 | 0 | 0.00 |
| src/core/utils/createReducer.ts | 1 | 0 | 0.00 |
| src/core/utils/Error.ts | 1 | 0 | 0.00 |
| src/core/utils/index.ts | 45 | 4 | 0.08 |
| src/core/utils/Mappers.ts | 44 | 0 | 0.00 |
| src/core/utils/Observer.ts | 1 | 1 | 0.50 |
| src/core/utils/Permisos.ts | 16 | 2 | 0.11 |
| src/core/utils/Utils.ts | 1 | 0 | 0.00 |
| src/webparts/objetivosVp/components/Home/AccessList/AccessButton.tsx | 1 | 1 | 0.50 |
| src/webparts/objetivosVp/components/Home/AccessList/AccessList.tsx | 1 | 4 | 0.80 |
| src/webparts/objetivosVp/components/Home/Home.tsx | 1 | 4 | 0.80 |
| src/webparts/objetivosVp/components/Home/HomeFooter/HomeFooter.tsx | 1 | 2 | 0.67 |
| src/webparts/objetivosVp/components/Home/WelcomeCard/WelcomeCard.tsx | 1 | 2 | 0.67 |
| src/webparts/objetivosVp/components/Iniciativa/ConfirmacionModal/ConfirmacionModal.tsx | 6 | 2 | 0.25 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaDetalle/IniciativaComentario/IniciativaComentario.tsx | 1 | 8 | 0.89 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaDetalle/IniciativaDetalle.tsx | 1 | 40 | 0.98 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaDetalle/IniciativaInfo/IniciativaInfo.tsx | 1 | 8 | 0.89 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaDetalle/IniciativaPresupuesto/IniciativaPresupuesto.tsx | 1 | 8 | 0.89 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaDetalle/IniciativaResultadosClave/IniciativaResultadosClave.tsx | 1 | 8 | 0.89 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaDetalle/IniciativaRiesgos/IniciativaRiesgos.tsx | 1 | 4 | 0.80 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaDetalle/IniciativaTareas/IniciativaTareas.tsx | 1 | 7 | 0.88 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaDetalle/IniciativaTareasIndicadores/IniciativaTareasIndicadores.tsx | 1 | 5 | 0.83 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaEstadoPanel/IniciativaEstadoPanel.tsx | 1 | 13 | 0.93 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaForm/IniciativaForm.tsx | 1 | 15 | 0.94 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaForm/IniciativaFormPanel.tsx | 3 | 13 | 0.81 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaForm/ResultadosClaveBloque/ResultadosClaveBloque.tsx | 1 | 7 | 0.88 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativaForm/useIniciativaFormMasters.ts | 1 | 8 | 0.89 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativasBandeja/IniciativasBandeja.tsx | 1 | 20 | 0.95 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativasBandeja/IniciativasFiltros/IniciativasFiltros.tsx | 1 | 5 | 0.83 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativasBandeja/IniciativasHeader/IniciativasHeader.tsx | 2 | 7 | 0.78 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativasBandeja/IniciativasPaginador/IniciativasPaginador.tsx | 4 | 4 | 0.50 |
| src/webparts/objetivosVp/components/Iniciativa/IniciativasTable/IniciativasTable.tsx | 2 | 10 | 0.83 |
| src/webparts/objetivosVp/components/Iniciativa/iniciativaUtils.ts | 21 | 5 | 0.19 |
| src/webparts/objetivosVp/components/Iniciativa/ResultadoClaveSeguimientoPanel/ResultadoClaveSeguimientoPanel.tsx | 1 | 15 | 0.94 |
| src/webparts/objetivosVp/components/Iniciativa/resultadoClaveUtils.ts | 10 | 5 | 0.33 |
| src/webparts/objetivosVp/components/Objetivo/ObjetivoDetalle/ObjetivoDetalle.tsx | 1 | 23 | 0.96 |
| src/webparts/objetivosVp/components/Objetivo/ObjetivoDetalle/ObjetivoInfo/ObjetivoInfo.tsx | 1 | 9 | 0.90 |
| src/webparts/objetivosVp/components/Objetivo/ObjetivoDetalle/ObjetivoIniciativas/ObjetivoIniciativas.tsx | 1 | 10 | 0.91 |
| src/webparts/objetivosVp/components/Objetivo/objetivoFiltros.ts | 2 | 2 | 0.50 |
| src/webparts/objetivosVp/components/Objetivo/ObjetivoForm/NombreAyuda/NombreAyuda.tsx | 1 | 2 | 0.67 |
| src/webparts/objetivosVp/components/Objetivo/ObjetivoForm/ObjetivoForm.tsx | 1 | 14 | 0.93 |
| src/webparts/objetivosVp/components/Objetivo/ObjetivoForm/ObjetivoFormPanel.tsx | 3 | 8 | 0.73 |
| src/webparts/objetivosVp/components/Objetivo/ObjetivoForm/useObjetivoFormMasters.ts | 1 | 5 | 0.83 |
| src/webparts/objetivosVp/components/Objetivo/ObjetivosFiltros/ObjetivosFiltros.tsx | 1 | 4 | 0.80 |
| src/webparts/objetivosVp/components/Objetivo/ObjetivosTable/ObjetivosTable.tsx | 3 | 9 | 0.75 |
| src/webparts/objetivosVp/components/Objetivo/objetivoUtils.ts | 29 | 3 | 0.09 |
| src/webparts/objetivosVp/components/Objetivo/useObjetivoNames.ts | 10 | 5 | 0.33 |
| src/webparts/objetivosVp/components/ObjetivosVp/ObjetivosVp.tsx | 1 | 15 | 0.94 |
| src/webparts/objetivosVp/components/ObjetivosVp/routes.ts | 13 | 0 | 0.00 |
| src/webparts/objetivosVp/components/Palanca/formatPalancaId.ts | 7 | 0 | 0.00 |
| src/webparts/objetivosVp/components/Palanca/PalancaBreadcrumb/PalancaBreadcrumb.tsx | 4 | 3 | 0.43 |
| src/webparts/objetivosVp/components/Palanca/PalancaDetalle/PalancaDetalle.tsx | 1 | 28 | 0.97 |
| src/webparts/objetivosVp/components/Palanca/PalancaDetalle/PalancaInfo/PalancaInfo.tsx | 1 | 5 | 0.83 |
| src/webparts/objetivosVp/components/Palanca/PalancaForm/PalancaForm.tsx | 2 | 9 | 0.82 |
| src/webparts/objetivosVp/components/Palanca/Palancas/Palancas.tsx | 1 | 24 | 0.96 |
| src/webparts/objetivosVp/components/Palanca/Palancas/PalancasHeader/PalancasHeader.tsx | 1 | 7 | 0.88 |
| src/webparts/objetivosVp/components/Palanca/Palancas/PalancasTable/PalancasTable.tsx | 1 | 8 | 0.89 |
| src/webparts/objetivosVp/components/Permisos/AccesoDenegado/AccesoDenegado.tsx | 1 | 2 | 0.67 |
| src/webparts/objetivosVp/components/Presupuesto/PresupuestoCecosBloque/PresupuestoCecosBloque.tsx | 1 | 8 | 0.89 |
| src/webparts/objetivosVp/components/Presupuesto/PresupuestoEjecucionPanel/PresupuestoEjecucionPanel.tsx | 1 | 15 | 0.94 |
| src/webparts/objetivosVp/components/Presupuesto/PresupuestoHistorialPanel/PresupuestoHistorialPanel.tsx | 1 | 9 | 0.90 |
| src/webparts/objetivosVp/components/Presupuesto/PresupuestoTable/PresupuestoTable.tsx | 2 | 2 | 0.50 |
| src/webparts/objetivosVp/components/Presupuesto/presupuestoUtils.ts | 8 | 2 | 0.20 |
| src/webparts/objetivosVp/components/Riesgo/RiesgoForm/RiesgoForm.tsx | 1 | 7 | 0.88 |
| src/webparts/objetivosVp/components/Riesgo/RiesgoForm/RiesgoFormPanel.tsx | 1 | 15 | 0.94 |
| src/webparts/objetivosVp/components/Riesgo/RiesgosTable/RiesgosTable.tsx | 2 | 10 | 0.83 |
| src/webparts/objetivosVp/components/Riesgo/riesgoUtils.ts | 3 | 3 | 0.50 |
| src/webparts/objetivosVp/components/shared/AppHeader/AppHeader.tsx | 1 | 3 | 0.75 |
| src/webparts/objetivosVp/components/shared/AvanceText/AvanceText.tsx | 6 | 3 | 0.33 |
| src/webparts/objetivosVp/components/shared/BackButton/BackButton.tsx | 6 | 2 | 0.25 |
| src/webparts/objetivosVp/components/shared/DetailFooter/DetailFooter.tsx | 4 | 1 | 0.20 |
| src/webparts/objetivosVp/components/shared/Field/Field.tsx | 11 | 2 | 0.15 |
| src/webparts/objetivosVp/components/shared/FiltrosPanel/FiltrosPanel.tsx | 2 | 3 | 0.60 |
| src/webparts/objetivosVp/components/shared/getColorStep.ts | 29 | 1 | 0.03 |
| src/webparts/objetivosVp/components/shared/HeaderChip/HeaderChip.tsx | 4 | 1 | 0.20 |
| src/webparts/objetivosVp/components/shared/iconButtonStyle.ts | 16 | 0 | 0.00 |
| src/webparts/objetivosVp/components/shared/LocationButton/LocationButton.tsx | 1 | 3 | 0.75 |
| src/webparts/objetivosVp/components/shared/pageTitleStyle.ts | 6 | 2 | 0.25 |
| src/webparts/objetivosVp/components/shared/panelTitle.tsx | 13 | 2 | 0.13 |
| src/webparts/objetivosVp/components/shared/PermisosProvider.tsx | 13 | 5 | 0.28 |
| src/webparts/objetivosVp/components/shared/RefreshButton/RefreshButton.tsx | 2 | 3 | 0.60 |
| src/webparts/objetivosVp/components/shared/SectionBand/SectionBand.tsx | 18 | 5 | 0.22 |
| src/webparts/objetivosVp/components/shared/SuccessNotice/SuccessNotice.tsx | 7 | 1 | 0.13 |
| src/webparts/objetivosVp/components/shared/UbicacionEstrategia/UbicacionEstrategia.tsx | 4 | 5 | 0.56 |
| src/webparts/objetivosVp/components/shared/UbicacionEstrategia/UbicacionEstrategiaPanel/UbicacionEstrategiaPanel.tsx | 1 | 7 | 0.88 |
| src/webparts/objetivosVp/components/shared/UbicacionEstrategia/UbicacionNivel/UbicacionNivel.tsx | 1 | 4 | 0.80 |
| src/webparts/objetivosVp/components/shared/UbicacionEstrategia/ubicacionUtils.ts | 3 | 7 | 0.70 |
| src/webparts/objetivosVp/components/shared/UbicacionPanel/UbicacionPanel.tsx | 0 | 12 | 1.00 |
| src/webparts/objetivosVp/components/shared/UbicacionPanel/ubicacionUtils.ts | 1 | 6 | 0.86 |
| src/webparts/objetivosVp/components/Tarea/TareaAvancePanel/TareaAvancePanel.tsx | 1 | 17 | 0.94 |
| src/webparts/objetivosVp/components/Tarea/TareaDetalle/TareaComentario/TareaComentario.tsx | 1 | 8 | 0.89 |
| src/webparts/objetivosVp/components/Tarea/TareaDetalle/TareaDetalle.tsx | 1 | 38 | 0.97 |
| src/webparts/objetivosVp/components/Tarea/TareaDetalle/TareaInfo/TareaInfo.tsx | 1 | 8 | 0.89 |
| src/webparts/objetivosVp/components/Tarea/TareaDetalle/TareaPresupuesto/TareaPresupuesto.tsx | 1 | 10 | 0.91 |
| src/webparts/objetivosVp/components/Tarea/TareaDetalle/TareaRiesgos/TareaRiesgos.tsx | 1 | 8 | 0.89 |
| src/webparts/objetivosVp/components/Tarea/TareaForm/TareaForm.tsx | 1 | 19 | 0.95 |
| src/webparts/objetivosVp/components/Tarea/TareaForm/TareaFormPanel.tsx | 3 | 17 | 0.85 |
| src/webparts/objetivosVp/components/Tarea/TareaForm/useTareaFormMasters.ts | 1 | 8 | 0.89 |
| src/webparts/objetivosVp/components/Tarea/TareaHistorialPanel/TareaHistorialPanel.tsx | 1 | 9 | 0.90 |
| src/webparts/objetivosVp/components/Tarea/tareaPaginado.ts | 2 | 0 | 0.00 |
| src/webparts/objetivosVp/components/Tarea/TareasBandeja/TareasBandeja.tsx | 1 | 23 | 0.96 |
| src/webparts/objetivosVp/components/Tarea/TareasBandeja/TareasFiltros/TareasFiltros.tsx | 1 | 7 | 0.88 |
| src/webparts/objetivosVp/components/Tarea/TareasTable/TareasTable.tsx | 2 | 10 | 0.83 |
| src/webparts/objetivosVp/components/Tarea/tareaUtils.ts | 17 | 5 | 0.23 |
| src/webparts/objetivosVp/ObjetivosVpWebPart.ts | 0 | 2 | 1.00 |

</details>

---

## 4. Estado global compartido

Se buscó en el AST: declaraciones `let`/`var` a nivel de módulo, propiedades `static` no `readonly`, objetos/arrays/`Map` `const` a nivel de módulo que se muten, singletons, `React.createContext`, y accesos a `window`/`localStorage`/`sessionStorage`/`globalThis`. Las constantes de módulo que no se reasignan ni se mutan (estilos, tablas de transición, mapas de clases, `EMPTY_FILTROS`, etc.) se revisaron y se descartaron.

| Variable | Módulo que la escribe | Módulos que la leen | Tipo |
|---|---|---|---|
| `_sp` (instancia `SPFI` de PnPjs) | `core/pnp/sp/pnpjs-presets.ts` (se asigna en `getSP(context)`, invocado una vez desde `webparts/objetivosVp/ObjetivosVpWebPart.ts` en `onInit`) | 20 módulos vía `getSP()`: `ItemDatasource.ts`, `EmailManager.ts`, `GrupoRolDataSource.ts` y los 17 `XxxDataSource.ts` de `core/api` (Area, AvanceTarea, ComentarioIniciativa, ComentarioResultadoClave, Decision, Departamento, EjecucionPresupuesto, Gerencia, Iniciativa, Objetivo, Palanca, PresupuestoTarea, ResultadoClave, Riesgo, Tarea, Usuario, Vicepresidencia) | `let` de módulo reasignada; singleton implícito. Acoplamiento temporal: si un DataSource se construye antes de `onInit`, recibe `undefined`. |
| `Observable._instance` (singleton) y sus mapas internos `subscriptor` / `observers` | `core/utils/Observer.ts` (crea la instancia); `core/azure/AzureApi.ts` llama `Observable.Instance().Invoke(...)` | Ninguno: no hay ningún `Subscribe` ni `addObserver` en el código. | `static` mutable. Bus de eventos sin suscriptores (código muerto en la práctica). |
| Stores en memoria de los mocks: `areas`, `departamentos`, `gerencias`, `vicepresidencias`, `palancas`, `objetivos`, `iniciativas`, `resultados`, `usuarios`, `comentarios` (x2) | Cada `core/api/Xxx/XxxMock.ts` reasigna su propia variable en `add`/`update`/`delete` | Los hooks que instancian el mock: `useXxxDataSource.ts` de cada entidad, `useItemResultadoClaveDataSource.ts`, `useComentariosIniciativa.ts`, `useComentariosResultadoClave.ts`, `useItemComentarioResultadoClaveDataSource.ts`, `useCurrentUser.ts`, `useCurrentRol.ts`, `UsuarioRolServiceMock.ts`, y `useUbicacionEstrategia.ts` (lee `PalancaMock`, `ObjetivoMock`, `IniciativaMock`) | `let` de módulo. Cada hook hace `new XxxMock()`, pero el array vive en el módulo: todas las instancias comparten y ven los cambios de las demás. Solo activo fuera de SharePoint (workbench local), según `useDatasource.ts`. |
| `localStorage['rolMock']` | Ningún módulo (se setea a mano desde DevTools) | `core/api/Usuario/UsuarioMock.ts` | Estado global del navegador; solo en modo mock. |
| `PermisosContext` (React Context) | `webparts/.../shared/PermisosProvider.tsx` (valor `{ permisos, verificar }` derivado de `useCurrentRol` + `useCurrentUser`) | 13 módulos vía `usePermisos()`: `AccessList`, `AppHeader`, `ObjetivosVp`, `Palancas`, `PalancaDetalle`, `ObjetivoFormPanel`, `IniciativaFormPanel`, `IniciativaEstadoPanel`, `ResultadoClaveSeguimientoPanel`, `TareaForm`, `TareaFormPanel`, `TareaAvancePanel`, `PresupuestoEjecucionPanel` | Estado compartido por árbol de componentes. Sí aparece como import, pero el flujo de datos (quién provee qué valor) no se ve en las llamadas directas. |

No se encontraron: stores tipo Redux/Zustand/MobX, variables exportadas que se reasignen desde otro módulo, ni escrituras sobre `window`/`globalThis`.

**Descartado como estado compartido entre módulos:** contadores `generatedXxxId` (`let` de módulo en `Combobox`, `Dropdown`, `Input`, `Multiline`, `SpinButton`, `Rating`, `Tooltip`, `AttachmentUpload`, `Picker`). Son mutables pero privados del módulo y solo los usa el propio componente para generar ids únicos.

---

## 5. Pruebas automatizadas

| Tipo | Cantidad |
|---|---:|
| Tests unitarios (Jest u otro) | **0** |
| Tests de integración | **0** |
| Tests E2E (Playwright, Cypress, etc.) | **0** |
| **Total de tests automatizados** | **0** |

No existen archivos `*.test.*`, `*.spec.*` ni carpetas `__tests__` en el repo (fuera de `node_modules`). `package.json` incluye `@types/heft-jest` como dependencia de desarrollo (viene de la plantilla SPFx) y el script `p-prdo` ejecuta `heft test`, pero no hay ningún test que correr. Tampoco hay configuración de Playwright ni de Cypress.

### Verificación solo manual (no cuenta como tests automatizados)

Cada feature tiene un `quickstart.md` en `specs/` con escenarios para ejecutar a mano en el workbench de SharePoint (sitio de desarrollo). La única verificación automática que se pide es que `npm run build` (lint + compilación) termine sin errores.

| Feature (spec) | Documento de QA manual | Líneas de escenario en quickstart.md (pasos numerados + filas de tabla, aprox.) |
|---|---|---:|
| 001 Home | `quickstart.md` | 16 |
| 002 Palancas estratégicas | `quickstart.md` | 32 |
| 003 Objetivos | `quickstart.md` | 30 |
| 004 Iniciativas | `quickstart.md` | 66 |
| 005 Pesos de objetivos | `quickstart.md` | 35 |
| 006 Resultados clave y cálculo de avance | `quickstart.md` | 62 |
| 007 Tareas | `quickstart.md` | 48 |
| 008 Ajustes de vistas | `quickstart.md`, `validacion.md` | 33 |
| 009 Ubicación en la estrategia | sin quickstart (solo checklist de requisitos) | 0 |
| 010 Roles y permisos | `quickstart.md` | 85 |
| 011 Riesgos y decisiones | `quickstart.md`, `checklists/riesgos-decisiones.md` | 3 |
| 012 Presupuesto de la tarea por CECO | `quickstart.md` | 50 |
| 013 Avance de iniciativa por interpolación | `quickstart.md` | 13 |

Los `checklists/requirements.md` de cada spec validan la calidad de la especificación, no el comportamiento del código.

Funciones con lógica de negocio pura que hoy solo se verifican a mano y serían candidatas directas a tests unitarios: `getAportePorValor`, `getEstadoResultadoClave`, `getDraftIssues` (`resultadoClaveUtils.ts`), `getFechasIssues`, `matchesTareasFiltros` (`tareaUtils.ts`), `getPresupuestoRuleMessage` (`presupuestoUtils.ts`), reglas de `presupuestoReglas.ts` y `riesgoReglas.ts`, y `getPermisos` (`core/utils/Permisos.ts`).

### Cobertura de comentarios

| Tipo | Líneas con comentario | Líneas solo de comentario | Líneas totales | % (con comentario / total) |
|---|---:|---:|---:|---:|
| TS/TSX | 53 | 51 | 21.009 | **0,3 %** |
| SCSS/CSS | 34 | 34 | 8.455 | **0,4 %** |
| **Total** | **87** | **85** | **29.464** | **0,3 %** |

"Líneas con comentario" incluye las que tienen código y un comentario al final. El código casi no tiene comentarios; buena parte de los existentes son comentarios de la plantilla SPFx/PnP (por ejemplo en `pnpjs-presets.ts`) o código comentado.

---

*Análisis realizado el 30/11/2026 sobre el repo **Objetivos-VP** (rama `013-avance-iniciativa`, commit `03356fb` + árbol de trabajo). Método: script Node.js propio sobre la TypeScript Compiler API (`typescript` 5.8.3: `ts.createSourceFile` para el AST, `ts.resolveModuleName` con el `tsconfig` del proyecto para resolver imports); SCSS/CSS contados con un lexer de comentarios propio. Sin SonarQube ni ESLint.*
