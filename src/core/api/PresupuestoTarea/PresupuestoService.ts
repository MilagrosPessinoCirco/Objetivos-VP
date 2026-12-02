import { EjecucionPresupuesto, PresupuestoTarea, Tarea } from '../../entities';
import { EstadoTarea } from '../../utils/Constants';
import IEjecucionPresupuestoDataSource from '../EjecucionPresupuesto/IEjecucionPresupuestoDataSource';
import ITareaDataSource from '../Tarea/ITareaDataSource';
import IPresupuestoTareaDataSource from './IPresupuestoTareaDataSource';
import IPresupuestoService, {
	IEjecucionInput,
	IEjecucionRegistrada,
	IMontoEdicion,
	PresupuestoCampo,
	PresupuestoGuardadoError,
	PresupuestoValidationError
} from './IPresupuestoService';
import {
	ICecoInput,
	IPresupuestoTarea,
	PresupuestoRegla,
	calcularPresupuesto,
	ejecutadoPorCeco,
	getAporteIssue,
	getAprobadoIssue,
	getComentarioIssue,
	getFilasIssues,
	getMontoIssue,
	IFilaIssues,
	montosSuperanAprobado,
	normalizarCeco,
	ordenarCecos,
	recortarCeco,
	superaAprobado,
	toCentavos
} from './presupuestoReglas';

type Campos = Partial<Record<PresupuestoCampo, PresupuestoRegla>>;

const TITULO_MAX = 255;
const CENTAVOS_POR_UNIDAD = 100;

const hasCampos = (campos: Campos): boolean => Object.keys(campos).length > 0;

const sumarAportes = (cecos: PresupuestoTarea[]): number =>
	cecos.reduce((suma, ceco) => suma + toCentavos(ceco.Aporte), 0) / CENTAVOS_POR_UNIDAD;

const getMaxId = (items: Array<{ Id?: number }>): number =>
	items.reduce((maximo, item) => Math.max(maximo, item.Id ?? 0), 0);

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
		const [tarea, cecos, ejecuciones] = await leer(() => Promise.all([
			this.tareas.getById(tareaId),
			this.cecos.getFilteredItems(tareaId),
			this.ejecuciones.getFilteredItemsByTareas([tareaId])
		]));
		return tarea.PresupuestoAprobado !== undefined || cecos.length > 0 || ejecuciones.length > 0;
	}

	public async cargarAprobado(tareaId: number, aprobado: number): Promise<void> {
		const [tarea, guardados] = await leer(() => Promise.all([
			this.tareas.getById(tareaId),
			this.cecos.getFilteredItems(tareaId)
		]));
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
		if (!hasCampos(campos) && tarea.PresupuestoAprobado === undefined) {
			if (montosSuperanAprobado(aprobado, guardados.map((ceco) => ceco.Aporte ?? 0))) {
				campos.aprobado = PresupuestoRegla.AprobadoMenorQueMontos;
			}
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
		const [tarea, cecosLeidos, ejecuciones] = await leer(() => Promise.all([
			this.tareas.getById(tareaId),
			this.cecos.getFilteredItems(tareaId),
			this.ejecuciones.getFilteredItemsByTareas([tareaId])
		]));
		const guardados = ordenarCecos(cecosLeidos);

		const campos: Campos = {};
		validarHabilitacion(tarea, campos);
		const yaCargado = (fila: ICecoInput): boolean => guardados.some((guardado) =>
			normalizarCeco(guardado.CECO) === normalizarCeco(fila.ceco) && toCentavos(guardado.Aporte) === toCentavos(fila.aporte));
		const pendientes = nuevos.filter((fila) => !yaCargado(fila));
		const issuesPendientes = getFilasIssues(
			pendientes.map((fila) => ({ ceco: fila.ceco, aporte: fila.aporte })),
			guardados.map((guardado) => guardado.CECO ?? '')
		);
		let siguiente = 0;
		const issues: IFilaIssues[] = nuevos.map((fila) => (yaCargado(fila) ? {} : issuesPendientes[siguiente++]));
		if (hasCampos(campos) || issues.some((issue) => issue.ceco !== undefined || issue.aporte !== undefined)) {
			throw new PresupuestoValidationError(campos, issues);
		}
		const montos = [...guardados.map((guardado) => guardado.Aporte ?? 0), ...pendientes.map((fila) => fila.aporte)];
		if (pendientes.length > 0 && montosSuperanAprobado(tarea.PresupuestoAprobado, montos, sumarAportes(guardados))) {
			throw new PresupuestoValidationError(
				{ tope: PresupuestoRegla.MontosSuperanAprobado },
				nuevos.map((): IFilaIssues => ({ aporte: PresupuestoRegla.MontosSuperanAprobado }))
			);
		}

		const creados: PresupuestoTarea[] = [];
		try {
			for (const fila of pendientes) {
				const ceco = recortarCeco(fila.ceco);
				const ultimoId = getMaxId([...guardados, ...creados]);
				const nuevo = Object.assign(new PresupuestoTarea(), {
					Titulo: ceco,
					Tarea: { Id: tareaId, Title: '' },
					CECO: ceco,
					Aporte: fila.aporte,
					PresupuestoEjecutado: 0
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
		return calcularPresupuesto(tareaId, tarea.PresupuestoAprobado, todos, ejecuciones);
	}

	public async registrarEjecucion(input: IEjecucionInput): Promise<IEjecucionRegistrada> {
		const [tarea, cecos, existentes] = await leer(() => Promise.all([
			this.tareas.getById(input.tareaId),
			this.cecos.getFilteredItems(input.tareaId),
			this.ejecuciones.getFilteredItemsByTareas([input.tareaId])
		]));

		const campos: Campos = {};
		validarHabilitacion(tarea, campos);
		if (cecos.length === 0) {
			campos.tarea = PresupuestoRegla.TareaSinCecos;
		}
		else if (input.cecoId === undefined || !cecos.some((ceco) => ceco.Id === input.cecoId)) {
			campos.ceco = PresupuestoRegla.CecoNoElegido;
		}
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
			Ceco: { Id: input.cecoId as number, Title: '' },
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
			repartoGuardado = await this.sincronizarEjecutado(cecos, historial);
		}
		catch {
			repartoGuardado = false;
		}
		return { ejecucion, repartoGuardado };
	}

	public async editarMontos(tareaId: number, ediciones: IMontoEdicion[]): Promise<IPresupuestoTarea> {
		const [tarea, cecosLeidos, ejecuciones] = await leer(() => Promise.all([
			this.tareas.getById(tareaId),
			this.cecos.getFilteredItems(tareaId),
			this.ejecuciones.getFilteredItemsByTareas([tareaId])
		]));
		const guardados = ordenarCecos(cecosLeidos);

		const campos: Campos = {};
		validarHabilitacion(tarea, campos);
		const filas: IFilaIssues[] = ediciones.map((edicion) => {
			if (!guardados.some((guardado) => guardado.Id === edicion.cecoId)) {
				campos.ceco = PresupuestoRegla.CecoNoElegido;
			}
			const issue = getAporteIssue(edicion.aporte);
			return issue ? { aporte: issue } : {};
		});
		if (hasCampos(campos) || filas.some((fila) => fila.aporte !== undefined)) {
			throw new PresupuestoValidationError(campos, filas);
		}

		const montos = guardados.map((guardado) =>
			ediciones.filter((edicion) => edicion.cecoId === guardado.Id)[0]?.aporte ?? guardado.Aporte ?? 0);
		if (montosSuperanAprobado(tarea.PresupuestoAprobado, montos, sumarAportes(guardados))) {
			throw new PresupuestoValidationError(
				{ tope: PresupuestoRegla.MontosSuperanAprobado },
				ediciones.map((): IFilaIssues => ({ aporte: PresupuestoRegla.MontosSuperanAprobado }))
			);
		}

		const editados: PresupuestoTarea[] = [];
		try {
			for (const guardado of guardados) {
				const edicion = ediciones.filter((item) => item.cecoId === guardado.Id)[0];
				if (edicion && toCentavos(edicion.aporte) !== toCentavos(guardado.Aporte)) {
					editados.push(await this.cecos.edit(Object.assign(new PresupuestoTarea(), { Id: guardado.Id, Aporte: edicion.aporte })));
				}
				else {
					editados.push(guardado);
				}
			}
		}
		catch (error) {
			throw new PresupuestoGuardadoError(error);
		}
		return calcularPresupuesto(tareaId, tarea.PresupuestoAprobado, editados, ejecuciones);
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

	private async sincronizarEjecutado(cecos: PresupuestoTarea[], ejecuciones: EjecucionPresupuesto[]): Promise<boolean> {
		const ordenados = ordenarCecos(cecos);
		const porCeco = ejecutadoPorCeco(ordenados, ejecuciones);
		const resultados = await Promise.all(ordenados.map(async (ceco, indice): Promise<boolean> => {
			if (toCentavos(ceco.PresupuestoEjecutado) === toCentavos(porCeco[indice])) {
				return true;
			}
			try {
				await this.cecos.edit(Object.assign(new PresupuestoTarea(), { Id: ceco.Id, PresupuestoEjecutado: porCeco[indice] }));
				return true;
			}
			catch {
				return false;
			}
		}));
		return resultados.every((sincronizado) => sincronizado);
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
				&& ejecucion.Ceco?.Id === input.cecoId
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
