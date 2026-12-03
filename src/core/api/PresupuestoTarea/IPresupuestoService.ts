import { EjecucionPresupuesto, Tarea } from '../../entities';
import { ICecoInput, IFilaIssues, IPresupuestoTarea, PresupuestoRegla } from './presupuestoReglas';

export type { ICecoInput, IFilaIssues, IPresupuestoTarea } from './presupuestoReglas';

export interface IEjecucionInput {
	tareaId: number;
	cecoId: number;
	monto: number;
	comentario?: string;
}

export interface IMontoEdicion {
	cecoId: number;
	aporte: number;
}

export interface IEjecucionRegistrada {
	ejecucion: EjecucionPresupuesto;
	repartoGuardado: boolean;
}

export type PresupuestoCampo = 'monto' | 'comentario' | 'tarea' | 'aprobado' | 'ceco' | 'tope';

export class PresupuestoValidationError extends Error {
	public readonly campos: Partial<Record<PresupuestoCampo, PresupuestoRegla>>;
	public readonly filas: IFilaIssues[];
	public readonly reglas: PresupuestoRegla[];

	constructor(campos: Partial<Record<PresupuestoCampo, PresupuestoRegla>>, filas: IFilaIssues[] = []) {
		super('El presupuesto no cumple las reglas de negocio y no se guardó.');
		Object.setPrototypeOf(this, PresupuestoValidationError.prototype);
		this.name = 'PresupuestoValidationError';
		this.campos = campos;
		this.filas = filas;
		this.reglas = Object.keys(campos).map((campo) => campos[campo as PresupuestoCampo] as PresupuestoRegla);
	}
}

export class PresupuestoGuardadoError extends Error {
	public readonly causa: unknown;
	public readonly revertido: boolean;

	constructor(causa: unknown, revertido: boolean = true) {
		super(revertido
			? 'No se pudo guardar el presupuesto o leer los datos necesarios para validarlo.'
			: 'No se pudo guardar el presupuesto y no se pudo deshacer lo escrito: los CECO pueden haber quedado cargados a medias.');
		Object.setPrototypeOf(this, PresupuestoGuardadoError.prototype);
		this.name = 'PresupuestoGuardadoError';
		this.causa = causa;
		this.revertido = revertido;
	}
}

export default interface IPresupuestoService {

	getByTarea(tareaId: number): Promise<IPresupuestoTarea>;
	getByTareas(tareas: Tarea[]): Promise<IPresupuestoTarea[]>;
	tienePresupuesto(tareaId: number): Promise<boolean>;
	cargarAprobado(tareaId: number, aprobado: number): Promise<void>;
	crearCecos(tareaId: number, filas: ICecoInput[]): Promise<IPresupuestoTarea>;
	editarMontos(tareaId: number, ediciones: IMontoEdicion[]): Promise<IPresupuestoTarea>;
	registrarEjecucion(input: IEjecucionInput): Promise<IEjecucionRegistrada>;
	eliminarCecos(tareaId: number): Promise<void>;

}
