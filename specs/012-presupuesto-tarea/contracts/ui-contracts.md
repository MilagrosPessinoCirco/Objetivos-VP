# Contratos de interfaz: Presupuesto de la tarea por CECO

Fecha: 2026-11-27 (modelo corregido). Contratos entre capas (servicio, hooks, componentes y textos). No incluye código de implementación.

## Dominio y reglas puras (`core/api/PresupuestoTarea/presupuestoReglas.ts`)

```ts
interface ICecoPresupuesto { item: PresupuestoTarea; aporte: number; ejecutado: number; }   // ejecutado = reparto calculado
interface IPresupuestoTarea {
  tareaId: number;
  aprobadoCargado: boolean;                  // la tarea tiene PresupuestoAprobado
  cecos: ICecoPresupuesto[];                 // por Id ascendente (orden de alta)
  ejecuciones: EjecucionPresupuesto[];       // más reciente primero
  aprobado: number; ejecutado: number; saldo: number;   // aprobado = el de la tarea (vacío = 0), NO la suma de aportes
}
interface ICecoInput { ceco: string; aporte: number; }
interface IFilaIssues { ceco?: PresupuestoRegla; aporte?: PresupuestoRegla; }
interface ITotalesPresupuesto { aprobado; ejecutado; saldo; }
interface IDesglosePresupuesto { ceco: string; aporte: number; ejecutado: number; }

enum PresupuestoRegla { TareaSinInversion, TareaCancelada, CecoObligatorio, CecoRepetido, CecoLargo,
  AporteObligatorio, AporteInvalido, AprobadoInvalido, AprobadoYaCargado,
  MontoObligatorio, MontoInvalido, ComentarioObligatorio, ComentarioLargo }

normalizarCeco(texto): string                        // recortar, colapsar espacios, minúsculas (solo comparar y agrupar)
recortarCeco(texto): string
getAprobadoIssue(valor)                              // vacío OK; 0, negativo o > 2 decimales: AprobadoInvalido
getFilasIssues(filas: {ceco, aporte}[], guardados?: string[]): IFilaIssues[]   // obligatorio, largo, repetido (entre nuevas y contra guardados), aporte
getMontoIssue(valor) / getComentarioIssue(comentario, supera)
superaAprobado(presupuesto, monto): boolean          // ejecutado + monto > aprobado, en centavos (aprobado vacío: siempre)
canCargarPresupuesto(tarea): boolean                 // RequiereInversion === true y no Cancelada
repartirEjecutado(aportes: number[], ejecutado: number): number[]   // ÚNICA función de reparto (centavos, mayor resto, empate por orden)
calcularPresupuesto(tareaId, aprobadoTarea | undefined, cecos, ejecuciones): IPresupuestoTarea
calcularTotales(presupuestos): ITotalesPresupuesto   // suma el aprobado de cada tarea
agruparPorCeco(presupuestos): IDesglosePresupuesto[]
```

`repartirEjecutado` recibe los aportes en el orden de alta y devuelve una lista de la misma longitud cuya suma (en centavos) es exactamente el ejecutado; sin aportes devuelve `[]`. Cambiar la regla de reparto es cambiar solo esa función.

## Servicio (`IPresupuestoService`)

```ts
interface IEjecucionInput { tareaId: number; monto: number; comentario?: string; }
interface IEjecucionRegistrada { ejecucion: EjecucionPresupuesto; repartoGuardado: boolean; }

class PresupuestoValidationError extends Error {     // no se escribió nada
  campos: Partial<Record<'monto' | 'comentario' | 'tarea' | 'aprobado', PresupuestoRegla>>;
  filas: IFilaIssues[];
  reglas: PresupuestoRegla[];
}
class PresupuestoGuardadoError extends Error {       // falló la escritura o una lectura previa
  causa: unknown;
  revertido: boolean;                                // true si lo escrito en esa llamada se deshizo
}

interface IPresupuestoService {
  getByTarea(tareaId: number): Promise<IPresupuestoTarea>;          // lee la tarea (aprobado), los CECO y el historial
  getByTareas(tareas: Tarea[]): Promise<IPresupuestoTarea[]>;       // descarta Canceladas; usa PresupuestoAprobado de cada tarea; solo tareas con aprobado, CECO o ejecuciones
  tienePresupuesto(tareaId: number): Promise<boolean>;              // aprobado cargado, CECO o ejecuciones (bloquea el cambio a "No")
  cargarAprobado(tareaId: number, aprobado: number): Promise<void>;   // una sola vez; mismo valor = sin efecto; otro valor = AprobadoYaCargado
  crearCecos(tareaId: number, nuevos: ICecoInput[]): Promise<IPresupuestoTarea>;   // agrega solo los nuevos; no toca ni duplica los guardados
  registrarEjecucion(input: IEjecucionInput): Promise<IEjecucionRegistrada>;
  eliminarCecos(tareaId: number): Promise<void>;                    // solo para deshacer un alta
}
```

`cargarAprobado` valida habilitación (tarea con "Sí", no Cancelada) y aprobado > 0, y escribe la columna de la tarea. `crearCecos` agrega solo los CECO **nuevos**: rechaza uno que repite un CECO guardado u otro nuevo, escribe cada nuevo con `PresupuestoEjecutado` repartido desde el historial y, si ya había CECO guardados, recalcula y guarda el reparto de los existentes (efecto esperado). `registrarEjecucion` guarda la ejecución y recalcula y guarda `PresupuestoEjecutado` de cada CECO desde la suma del historial; si esa segunda escritura falla devuelve `repartoGuardado: false` sin error. Si el `add` falla, concilia antes de informar el error; `crearCecos` además deshace los CECO que creó en esa llamada.

## Datasources

```ts
// ITareaDataSource (existe): el select suma CAMPO_APROBADO_TAREA; edit parcial escribe solo PresupuestoAprobado
// IPresupuestoTareaDataSource (existe; modifica): getFilteredItemsByTareas(tareaIds); edit solo de PresupuestoEjecutado; delete solo para deshacer un alta
// IEjecucionPresupuestoDataSource (nuevo): getFilteredItemsByTareas(tareaIds) en tandas de 40 (columna Tarea indexada); add; getById; getFilteredItems; edit/delete sin uso
```

## Hooks

| Hook | Entrada | Salida |
|---|---|---|
| `usePresupuestoTarea(tareaId)` | `number \| undefined` | `{ presupuesto: IPresupuestoTarea, isLoading, error, reload }` |
| `usePresupuestoIniciativa(tareas, tareasListas)` | `Tarea[]`, `boolean` | `{ items: IPresupuestoTarea[], totales, desglose, isLoading, error, reload }` |

## Componentes

| Componente | Props |
|---|---|
| `TareaPresupuesto` | `tarea`, `presupuesto`, `isLoading`, `error`, `onRetry`, `canManage`, `onEdit` (lápiz), `onRegisterEjecucion`, `onOpenHistory` |
| `PresupuestoTable` | `rows: {key, ceco, aporte, ejecutado}[]`, `emptyText`, `toolbar?` (tres columnas: CECO, Aporte, Ejecutado) |
| `PresupuestoCecosBloque` | `aprobado` (texto del campo), `aprobadoGuardado`, `aprobadoIssue`, `onAprobadoChange`, `drafts` (nuevos), `issues`, `guardados` (solo lectura), `onChange` (formulario de la tarea) |
| `PresupuestoEjecucionPanel` | `tarea`, `accountable?`, `presupuesto`, `onSaved`, `onCancel` |
| `PresupuestoHistorialPanel` | `tarea`, `ejecuciones`, `onClose` |
| `IniciativaPresupuesto` | `items`, `totales`, `desglose`, `isLoading`, `error`, `onRetry` |
| `TareaDetalle` (modifica) | prop `canManagePresupuesto` (`permisos.canManagePresupuesto`: Administrador, o responsable/Accountable); abre el `TareaFormPanel` desde el lápiz |
| `TareaFormBody` / `TareaFormPanel` (modifica) | bloque Presupuesto después de las fechas, con "Requiere inversión" debajo del encabezado y en solo lectura sin `canManagePresupuesto`; `onSave(tarea, cecosNuevos)`; la tarea trae `PresupuestoAprobado` |

## Textos de localización

Claves en `loc/mystrings.d.ts` y `loc/en-us.js`. Español (Argentina), una línea, sin ayudas.

| Clave | Texto |
|---|---|
| `PresupuestoSection` | Presupuesto |
| `PresupuestoIniciativaSection` | Presupuesto |
| `PresupuestoFieldInvestment` | Requiere inversión |
| `PresupuestoCardApproved` | Presupuesto aprobado |
| `PresupuestoCardExecuted` | Presupuesto ejecutado |
| `PresupuestoCardBalance` | Saldo |
| `PresupuestoColumnCeco` | CECO |
| `PresupuestoColumnContribution` | Aporte |
| `PresupuestoColumnExecuted` | Ejecutado |
| `PresupuestoRegisterExecution` | Registrar ejecución |
| `PresupuestoHistory` | Historial de presupuesto |
| `PresupuestoHistoryVerb` | registró una ejecución |
| `PresupuestoHistorySubject` | · {0} |
| `PresupuestoHistoryEmpty` | Todavía no hay ejecuciones registradas. |
| `PresupuestoSectionEmpty` | Esta tarea no tiene CECO cargados. |
| `PresupuestoIniciativaEmpty` | Las tareas de esta iniciativa no tienen presupuesto cargado. |
| `PresupuestoLoadError` | No se pudo cargar el presupuesto. |
| `PresupuestoAddCeco` | Agregar CECO |
| `PresupuestoRemoveCeco` | Quitar CECO {0} |
| `PresupuestoFieldCeco` | CECO {0} |
| `PresupuestoFieldCecoPlaceholder` | Ej. 4100123 |
| `PresupuestoFieldContribution` | Aporte (USD) |
| `PresupuestoFieldApproved` | Presupuesto aprobado (USD) |
| `PresupuestoFieldAmount` | Monto (USD) |
| `PresupuestoFieldComment` | Comentario |
| `PresupuestoCecosSaveError` | No se pudo guardar el presupuesto. Intentá de nuevo. |
| `PresupuestoEjecucionSaveError` | No se pudo registrar la ejecución. Intentá de nuevo. |
| `PresupuestoEjecucionCreated` | Se registró la ejecución de {0}. |
| `PresupuestoRuleCecoRequired` | Ingresá el CECO. |
| `PresupuestoRuleCecoRepeated` | Este CECO ya está cargado en la tarea. |
| `PresupuestoRuleCecoTooLong` | El CECO no puede superar los 100 caracteres. |
| `PresupuestoRuleContributionRequired` | Ingresá el aporte. |
| `PresupuestoRuleContributionInvalid` | Ingresá un aporte mayor que 0, con hasta 2 decimales. |
| `PresupuestoRuleApprovedInvalid` | Ingresá un presupuesto aprobado mayor que 0, con hasta 2 decimales. |
| `PresupuestoRuleApprovedAlreadyLoaded` | El presupuesto aprobado ya está cargado y no se puede modificar. |
| `PresupuestoRuleAmountRequired` | Ingresá el monto. |
| `PresupuestoRuleAmountInvalid` | Ingresá un monto mayor que 0, con hasta 2 decimales. |
| `PresupuestoRuleCommentRequired` | Explicá el motivo: la ejecución supera el presupuesto aprobado. |
| `PresupuestoRuleCommentTooLong` | El comentario no puede superar los 500 caracteres. |
| `PresupuestoRuleTaskWithoutInvestment` | La tarea no requiere inversión. |
| `PresupuestoRuleTaskCancelled` | La tarea está cancelada. |
| `PresupuestoInvestmentHasLines` | No se puede cambiar a "No": la tarea tiene presupuesto cargado. |
| `PresupuestoMoneda` | USD |

Se reutilizan: `Yes`, `No`, `Edit`, `Save`, `Cancel`, `PermisoDenegado`, `TareasRetry`, `TareaHistoryClose`.
