# Contratos de interfaz: Ajustes al presupuesto de la tarea

Fecha: 2026-12-01. Solo lo que cambia respecto de [012/contracts/ui-contracts.md](../../012-presupuesto-tarea/contracts/ui-contracts.md). Contratos entre capas; sin código de implementación. En el código, `Aporte` es el **"Monto"** del CECO en pantalla.

## Dominio y reglas puras (`presupuestoReglas.ts`)

```ts
// Cambia
interface ICecoPresupuesto { item: PresupuestoTarea; aporte: number; ejecutado: number; }   // ejecutado = suma de las ejecuciones de ese CECO (antes: reparto)

enum PresupuestoRegla {
  /* existentes, sin cambios de nombre */
  MontosSuperanAprobado,      // nuevo: la suma de los montos supera el aprobado cargado
  AprobadoMenorQueMontos,     // nuevo: el aprobado que se carga es menor que la suma de los montos
  CecoNoElegido,              // nuevo: ejecución sin CECO o con un CECO que no es de la tarea
  TareaSinCecos               // nuevo: ejecución en una tarea sin CECO cargados
}

// Nuevas
montosSuperanAprobado(aprobado: number | undefined, montos: number[], sumaGuardada?: number): boolean
//   en centavos; sin aprobado: false; igual: false.
//   Excepción A1: con `sumaGuardada` ya por encima del aprobado, devuelve false si la suma de `montos` es <= `sumaGuardada` (baja o mantiene la suma).
ejecutadoPorCeco(cecos: PresupuestoTarea[], ejecuciones: EjecucionPresupuesto[]): number[]   // misma longitud y orden que cecos; centavos exactos

// Eliminadas: repartirEjecutado (y su división larga)

// Cambia el cálculo, no la firma
calcularPresupuesto(tareaId, aprobadoTarea | undefined, cecos, ejecuciones): IPresupuestoTarea
//   cecos[i].ejecutado = ejecutadoPorCeco; ejecutado de la tarea = suma de TODAS las ejecuciones (con o sin CECO); saldo = aprobado − ejecutado
```

`getAporteIssue`, `getFilasIssues`, `getMontoIssue`, `getComentarioIssue`, `superaAprobado`, `canCargarPresupuesto`, `calcularTotales` y `agruparPorCeco` no cambian.

## Entidad y datasource

```ts
// EjecucionPresupuesto
const CAMPO_CECO = 'PresupuestoTarea';                 // búsqueda a "Presupuesto tarea"; no obligatoria
class EjecucionPresupuesto { /* + */ Ceco?: ILookupValue; }   // vacío en las ejecuciones anteriores a esta feature
// toListItem: agrega `${CAMPO_CECO}Id` solo si Ceco está definido

// EjecucionPresupuestoDataSource: select/expand suman `${CAMPO_CECO}/Id` y `${CAMPO_CECO}/Title`. Los filtros siguen siendo por Tarea.
```

## Servicio (`IPresupuestoService`)

```ts
// Cambia
interface IEjecucionInput { tareaId: number; cecoId: number; monto: number; comentario?: string; }   // + cecoId

// Nuevo
interface IMontoEdicion { cecoId: number; aporte: number; }                  // monto nuevo del CECO guardado; el nombre no viaja

type PresupuestoCampo = 'monto' | 'comentario' | 'tarea' | 'aprobado' | 'ceco' | 'tope';   // + ceco, tope

interface IPresupuestoService {
  /* existentes, sin cambios de firma salvo lo indicado */
  cargarAprobado(tareaId, aprobado): Promise<void>;                          // + valida AprobadoMenorQueMontos (campos.aprobado)
  crearCecos(tareaId, nuevos): Promise<IPresupuestoTarea>;                   // + valida el tope con el aprobado y los guardados (campos.tope); sin reparto
  editarMontos(tareaId: number, ediciones: IMontoEdicion[]): Promise<IPresupuestoTarea>;   // nuevo
  registrarEjecucion(input): Promise<IEjecucionRegistrada>;                  // + cecoId
}
```

- `editarMontos`: lee la tarea y los CECO; valida habilitación, que cada `cecoId` pertenezca a la tarea, el monto (`getAporteIssue`; los errores van en `filas`, alineadas con `ediciones`) y el tope (`campos.tope = MontosSuperanAprobado`); si hay error, no escribe nada (`PresupuestoValidationError`). Escribe con `edit` solo `Aporte` de los CECO cuyo monto cambió. No recibe ni modifica el nombre.
- `registrarEjecucion`: además de las reglas de la 012, exige que la tarea tenga CECO (`campos.tarea = TareaSinCecos`) y que `cecoId` sea uno de ellos (`campos.ceco = CecoNoElegido`). Escribe la ejecución con `Ceco` y luego sincroniza `PresupuestoEjecutado` de cada CECO de la tarea con la suma de sus ejecuciones, solo donde difiere. `IEjecucionRegistrada.repartoGuardado` conserva su nombre (false si esa escritura falla; la ejecución queda registrada).
- Orden de escritura de una edición de tarea (lo orquesta `TareaFormPanel`): tarea → `editarMontos` → `crearCecos` → `cargarAprobado`.

## Componentes

| Componente | Cambio de props |
|---|---|
| `PresupuestoCecosBloque` | `guardados` ya no es solo lectura: + `montosEditados: Record<number, string>` (clave = Id del CECO guardado; ausente = sin cambio), + `montoIssues: Record<number, string \| undefined>`, + `onMontoChange(cecoId, valor)`. `issues` de las filas nuevas puede traer el error del tope en `aporte`. `soloLectura` muestra los montos con `Field`. |
| `TareaFormBody` | `onSave(tarea, cecosNuevos, montosEditados: IMontoEdicion[])` (el alta pasa `[]`). Valida en vivo el tope sobre el estado final (D2 del plan). |
| `TareaFormPanel` | `saveEdicion` verifica `canManagePresupuesto` también si hay montos editados y llama a `editarMontos` antes de `crearCecos` y `cargarAprobado`. |
| `PresupuestoEjecucionPanel` | Mismas props. Suma el `Dropdown` de CECO (opciones desde `presupuesto.cecos`, clave = Id) y envía `cecoId`. |
| `PresupuestoHistorialPanel` | + `cecos: ICecoPresupuesto[]` para resolver el nombre del CECO de cada ejecución. |
| `PresupuestoTable` | Sin cambio de props; la columna 2 se rotula "Monto". |
| `TareaPresupuesto` | Sin cambio de props; el botón "Registrar ejecución" no se muestra si `presupuesto.cecos` está vacío. |
| `IniciativaPresupuesto` | Sin cambios. |

## Textos de localización (`loc/mystrings.d.ts` y `loc/en-us.js`)

Español (Argentina), una línea, sin ayudas. Un solo idioma.

| Clave | Cambio | Texto |
|---|---|---|
| `PresupuestoColumnAmount` | **Nueva** (reemplaza `PresupuestoColumnContribution`) | Monto |
| `PresupuestoColumnContribution` | **Se elimina** | — |
| `PresupuestoFieldContribution` | **Se elimina**; el campo usa `PresupuestoFieldAmount` | — (era «Aporte (USD)») |
| `PresupuestoRuleContributionRequired` | **Se elimina**; `AporteObligatorio` usa `PresupuestoRuleAmountRequired` | — |
| `PresupuestoRuleContributionInvalid` | **Se elimina**; `AporteInvalido` usa `PresupuestoRuleAmountInvalid` | — |
| `PresupuestoRuleMontosExceedApproved` | **Nueva** | La suma de los montos no puede superar el presupuesto aprobado. |
| `PresupuestoRuleApprovedBelowMontos` | **Nueva** | El presupuesto aprobado no puede ser menor que la suma de los montos. |
| `PresupuestoRuleCecoNotChosen` | **Nueva** | Elegí el CECO. |
| `PresupuestoHistorySubjectCeco` | **Nueva** | · {0} · CECO {1} |

Se reutilizan: `PresupuestoFieldAmount` («Monto (USD)») para el campo de las filas y de la ejecución, `PresupuestoRuleAmountRequired` y `PresupuestoRuleAmountInvalid`, `PresupuestoColumnCeco` («CECO») como rótulo del selector, `PresupuestoSectionEmpty` para `TareaSinCecos`, `ObjetivoFormSelect` («Seleccionar») como marcador del selector, y `PresupuestoHistorySubject` («· {0}») para las ejecuciones sin CECO. El resto de las claves de la 012 no cambia.

Mapeo en `getPresupuestoRuleMessage`: `MontosSuperanAprobado` → `PresupuestoRuleMontosExceedApproved`; `AprobadoMenorQueMontos` → `PresupuestoRuleApprovedBelowMontos`; `CecoNoElegido` → `PresupuestoRuleCecoNotChosen`; `TareaSinCecos` → `PresupuestoSectionEmpty`; `AporteObligatorio`/`AporteInvalido` → los de Amount.
