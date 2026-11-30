import { EjecucionPresupuesto, PresupuestoTarea, Tarea } from '../../entities';
import { EstadoTarea } from '../../utils/Constants';
import IEjecucionPresupuestoDataSource from '../EjecucionPresupuesto/IEjecucionPresupuestoDataSource';
import ITareaDataSource from '../Tarea/ITareaDataSource';
import IPresupuestoTareaDataSource from './IPresupuestoTareaDataSource';
import IPresupuestoService, {
	IEjecucionInput,
	IEjecucionRegistrada,
	PresupuestoCampo,
	PresupuestoGuardadoError,
	PresupuestoValidationError
} from './IPresupuestoService';
import {
	ICecoInput,
	IPresupuestoTarea,
	PresupuestoRegla,
	calcularPresupuesto,
	getAprobadoIssue,
	getComentarioIssue,
	getFilasIssues,
	getMontoIssue,
	normalizarCeco,
	ordenarCecos,
	recortarCeco,
	repartirEjecutado,
	superaAprobado,
	toCentavos
} from './presupuestoReglas';

type Campos = Partial<Record<PresupuestoCampo, PresupuestoRegla>>;

const TITULO_MAX = 255;

const hasCampos = (campos: Campos): boolean => Object.keys(campos).length > 0;

const getMaxId = (items: Array<{ Id?: number }>): number =>
	items.reduce((maximo, item) => Math.max(maximo, item.Id ?? 0), 0);

const sumarMontos = (ejecuciones: EjecucionPresupuesto[]): number =>
	ejecuciones.reduce((suma, ejecucion) => suma + toCentavos(ejecucion.Monto), 0) / 100;

const leer = async <T>(lectura: () => Promise<T>): Promise<T> => {
	try {
		return await lectura();
	}
	catch (error) {
		throw new PresupuestoGuardadoError(error);
	}
};

const validarHabilitacion = (tarea: Tarea, campos: Campos): void => {
	if (tarea.RequiereInversion !== true) {
		campos.tarea = PresupuestoRegla.TareaSinInversion;
	}
	else if (tarea.Estado === EstadoTarea.Cancelada) {
		campos.tarea = PresupuestoRegla.TareaCancelada;
	}
};

const getTituloEjecucion = (tarea: Tarea, tareaId: number): string => {
	const nombre = (tarea.Nombre ?? '').trim().slice(0, TITULO_MAX);
	return nombre === '' ? String(tareaId) : nombre;
};

export default class PresupuestoService implements IPresupuestoService {

	constructor(
		private readonly cecos: IPresupuestoTareaDataSource,
		private readonly ejecuciones: IEjecucionPresupuestoDataSource,
		private readonly tareas: ITareaDataSource
	) { }

	public async getByTarea(tareaId: number): Promise<IPresupuestoTarea> {
		const [tarea, cecos, ejecuciones] = await Promise.all([
			this.tareas.getById(tareaId),
			this.cecos.getFilteredItems(tareaId),
			this.ejecuciones.getFilteredItemsByTareas([tareaId])
		]);
		return calcularPresupuesto(tareaId, tarea.PresupuestoAprobado, cecos, ejecuciones);
	}

	public async getByTareas(tareas: Tarea[]): Promise<IPresupuestoTarea[]> {
		const tareaIds = tareas.filter((tarea) => tarea.Estado !== EstadoTarea.Cancelada).map((tarea) => tarea.Id as number);
		if (tareaIds.length === 0) {
			return [];
		}
		const [cecos, ejecuciones] = await Promise.all([
			this.cecos.getFilteredItemsByTareas(tareaIds),
			this.ejecuciones.getFilteredItemsByTareas(tareaIds)
		]);
		return tareas
			.filter((tarea) => tarea.Estado !== EstadoTarea.Cancelada)
			.map((tarea) => calcularPresupuesto(
				tarea.Id as number,
				tarea.PresupuestoAprobado,
				cecos.filter((ceco) => ceco.Tarea?.Id === tarea.Id),
				ejecuciones.filter((ejecucion) => ejecucion.Tarea?.Id === tarea.Id)
			))
			.filter((presupuesto) => presupuesto.aprobadoCargado || presupuesto.cecos.length > 0 || presupuesto.ejecuciones.length > 0);
	}

	public async tienePresupuesto(tareaId: number): Promise<boolean> {
		const tarea = await leer(() => this.tareas.getById(tareaId));
		const cecos = await leer(() => this.cecos.getFilteredItems(tareaId));
		const ejecuciones = await leer(() => this.ejecuciones.getFilteredItemsByTareas([tareaId]));
		return tarea.PresupuestoAprobado !== undefined || cecos.length > 0 || ejecuciones.length > 0;
	}

	public async cargarAprobado(tareaId: number, aprobado: number): Promise<void> {
		const tarea = await leer(() => this.tareas.getById(tareaId));
		const campos: Campos = {};
		validarHabilitacion(tarea, campos);
		const issue = getAprobadoIssue(aprobado);
		if (issue) {
			campos.aprobado = issue;
		}
		else if (tarea.PresupuestoAprobado !== undefined) {
			if (toCentavos(tarea.PresupuestoAprobado) === toCentavos(aprobado)) {
				return;
			}
			campos.aprobado = PresupuestoRegla.AprobadoYaCargado;
		}
		if (hasCampos(campos)) {
			throw new PresupuestoValidationError(campos);
		}
		try {
			await this.tareas.edit(Object.assign(new Tarea(), { Id: tareaId, PresupuestoAprobado: aprobado }));
		}
		catch (error) {
			throw new PresupuestoGuardadoError(error);
		}
	}

	public async crearCecos(tareaId: number, nuevos: ICecoInput[]): Promise<IPresupuestoTarea> {
		const tarea = await leer(() => this.tareas.getById(tareaId));
		const guardados = ordenarCecos(await leer(() => this.cecos.getFilteredItems(tareaId)));
		const ejecuciones = await leer(() => this.ejecuciones.getFilteredItemsByTareas([tareaId]));

		const campos: Campos = {};
		validarHabilitacion(tarea, campos);
		const issues = getFilasIssues(
			nuevos.map((fila) => ({ ceco: fila.ceco, aporte: fila.aporte })),
			guardados.map((guardado) => guardado.CECO ?? '')
		);
		if (hasCampos(campos) || issues.some((issue) => issue.ceco !== undefined || issue.aporte !== undefined)) {
			throw new PresupuestoValidationError(campos, issues);
		}

		const aportes = [...guardados.map((guardado) => guardado.Aporte ?? 0), ...nuevos.map((fila) => fila.aporte)];
		const reparto = repartirEjecutado(aportes, sumarMontos(ejecuciones));
		const creados: PresupuestoTarea[] = [];
		try {
			for (let indice = 0; indice < nuevos.length; indice++) {
				const fila = nuevos[indice];
				const ceco = recortarCeco(fila.ceco);
				const ultimoId = getMaxId([...guardados, ...creados]);
				const nuevo = Object.assign(new PresupuestoTarea(), {
					Titulo: ceco,
					Tarea: { Id: tareaId, Title: '' },
					CECO: ceco,
					Aporte: fila.aporte,
					PresupuestoEjecutado: reparto[guardados.length + indice]
				});
				try {
					creados.push(await this.cecos.add(nuevo));
				}
				catch (error) {
					creados.push(await this.conciliarCeco(tareaId, fila, ultimoId, error));
				}
			}
		}
		catch (error) {
			throw await this.deshacerCreados(creados, error);
		}

		const todos = [...guardados, ...creados];
		if (guardados.length > 0 && creados.length > 0) {
			await this.sincronizarReparto(todos, sumarMontos(ejecuciones));
		}
		return calcularPresupuesto(tareaId, tarea.PresupuestoAprobado, todos, ejecuciones);
	}

	public async registrarEjecucion(input: IEjecucionInput): Promise<IEjecucionRegistrada> {
		const tarea = await leer(() => this.tareas.getById(input.tareaId));
		const cecos = await leer(() => this.cecos.getFilteredItems(input.tareaId));
		const existentes = await leer(() => this.ejecuciones.getFilteredItemsByTareas([input.tareaId]));

		const campos: Campos = {};
		validarHabilitacion(tarea, campos);
		const montoIssue = getMontoIssue(input.monto);
		if (montoIssue) {
			campos.monto = montoIssue;
		}
		const supera = !montoIssue && superaAprobado(calcularPresupuesto(input.tareaId, tarea.PresupuestoAprobado, cecos, existentes), input.monto);
		const comentarioIssue = getComentarioIssue(input.comentario, supera);
		if (comentarioIssue) {
			campos.comentario = comentarioIssue;
		}
		if (hasCampos(campos)) {
			throw new PresupuestoValidationError(campos);
		}

		const comentario = (input.comentario ?? '').trim();
		const ultimoId = getMaxId(existentes);
		const nueva = Object.assign(new EjecucionPresupuesto(), {
			Titulo: getTituloEjecucion(tarea, input.tareaId),
			Tarea: { Id: input.tareaId, Title: '' },
			Monto: input.monto,
			Comentario: comentario === '' ? undefined : comentario
		});

		let ejecucion: EjecucionPresupuesto;
		try {
			ejecucion = await this.ejecuciones.add(nueva);
		}
		catch (error) {
			ejecucion = await this.conciliarEjecucion(input, comentario, ultimoId, error);
		}

		let repartoGuardado = true;
		try {
			const historial = await this.ejecuciones.getFilteredItemsByTareas([input.tareaId]);
			repartoGuardado = await this.sincronizarReparto(cecos, sumarMontos(historial));
		}
		catch {
			repartoGuardado = false;
		}
		return { ejecucion, repartoGuardado };
	}

	public async eliminarCecos(tareaId: number): Promise<void> {
		const guardados = await leer(() => this.cecos.getFilteredItems(tareaId));
		try {
			for (const guardado of guardados) {
				await this.cecos.delete(guardado.Id as number);
			}
		}
		catch (error) {
			throw new PresupuestoGuardadoError(error, false);
		}
	}

	private async sincronizarReparto(cecos: PresupuestoTarea[], ejecutado: number): Promise<boolean> {
		const ordenados = ordenarCecos(cecos);
		const reparto = repartirEjecutado(ordenados.map((ceco) => ceco.Aporte ?? 0), ejecutado);
		let sincronizado = true;
		for (let indice = 0; indice < ordenados.length; indice++) {
			const ceco = ordenados[indice];
			if (toCentavos(ceco.PresupuestoEjecutado) !== toCentavos(reparto[indice])) {
				try {
					await this.cecos.edit(Object.assign(new PresupuestoTarea(), { Id: ceco.Id, PresupuestoEjecutado: reparto[indice] }));
				}
				catch {
					sincronizado = false;
				}
			}
		}
		return sincronizado;
	}

	private async deshacerCreados(creados: PresupuestoTarea[], causa: unknown): Promise<PresupuestoGuardadoError> {
		try {
			for (const creado of creados) {
				await this.cecos.delete(creado.Id as number);
			}
			return new PresupuestoGuardadoError(causa, true);
		}
		catch {
			return new PresupuestoGuardadoError(causa, false);
		}
	}

	private async conciliarCeco(tareaId: number, fila: ICecoInput, ultimoId: number, causa: unknown): Promise<PresupuestoTarea> {
		try {
			const releidos = await this.cecos.getFilteredItems(tareaId);
			const escrito = releidos.find((ceco) =>
				(ceco.Id ?? 0) > ultimoId
				&& normalizarCeco(ceco.CECO) === normalizarCeco(fila.ceco)
				&& toCentavos(ceco.Aporte) === toCentavos(fila.aporte));
			if (escrito) {
				return escrito;
			}
		}
		catch {
			throw new PresupuestoGuardadoError(causa);
		}
		throw new PresupuestoGuardadoError(causa);
	}

	private async conciliarEjecucion(input: IEjecucionInput, comentario: string, ultimoId: number, causa: unknown): Promise<EjecucionPresupuesto> {
		try {
			const releidas = await this.ejecuciones.getFilteredItemsByTareas([input.tareaId]);
			const escrita = releidas.find((ejecucion) =>
				(ejecucion.Id ?? 0) > ultimoId
				&& toCentavos(ejecucion.Monto) === toCentavos(input.monto)
				&& (ejecucion.Comentario ?? '').trim() === comentario);
			if (escrita) {
				return escrita;
			}
		}
		catch {
			throw new PresupuestoGuardadoError(causa);
		}
		throw new PresupuestoGuardadoError(causa);
	}
}
