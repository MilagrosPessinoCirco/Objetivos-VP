import { EjecucionPresupuesto, PresupuestoTarea, Tarea } from '../../entities';
import { EstadoTarea } from '../../utils/Constants';

export enum PresupuestoRegla {
	TareaSinInversion = 'TareaSinInversion',
	TareaCancelada = 'TareaCancelada',
	CecoObligatorio = 'CecoObligatorio',
	CecoRepetido = 'CecoRepetido',
	CecoLargo = 'CecoLargo',
	AporteObligatorio = 'AporteObligatorio',
	AporteInvalido = 'AporteInvalido',
	AprobadoInvalido = 'AprobadoInvalido',
	AprobadoYaCargado = 'AprobadoYaCargado',
	MontoObligatorio = 'MontoObligatorio',
	MontoInvalido = 'MontoInvalido',
	ComentarioObligatorio = 'ComentarioObligatorio',
	ComentarioLargo = 'ComentarioLargo',
	MontosSuperanAprobado = 'MontosSuperanAprobado',
	AprobadoMenorQueMontos = 'AprobadoMenorQueMontos',
	CecoNoElegido = 'CecoNoElegido',
	TareaSinCecos = 'TareaSinCecos'
}

export interface ICecoInput {
	ceco: string;
	aporte: number;
}

export interface IFilaIssues {
	ceco?: PresupuestoRegla;
	aporte?: PresupuestoRegla;
}

export interface ICecoPresupuesto {
	item: PresupuestoTarea;
	aporte: number;
	ejecutado: number;
}

export interface ITotalesPresupuesto {
	aprobado: number;
	ejecutado: number;
	saldo: number;
}

export interface IPresupuestoTarea extends ITotalesPresupuesto {
	tareaId: number;
	aprobadoCargado: boolean;
	cecos: ICecoPresupuesto[];
	ejecuciones: EjecucionPresupuesto[];
}

export interface IDesglosePresupuesto {
	ceco: string;
	aporte: number;
	ejecutado: number;
}

export const PRESUPUESTO_MAX_LENGTH = {
	ceco: 100,
	comentario: 500
};

const CENTAVOS_POR_UNIDAD = 100;
const IMPORTE_PATTERN = /^\d+(\.\d{1,2})?$/;

export const toCentavos = (importe: number | undefined): number => Math.round((importe ?? 0) * CENTAVOS_POR_UNIDAD);

const toImporte = (centavos: number): number => centavos / CENTAVOS_POR_UNIDAD;

const isVacio = (valor: string | number | undefined | null): boolean =>
	valor === undefined || valor === null || (typeof valor === 'string' && valor.trim() === '');

const parseImporte = (valor: string | number): number => {
	const texto = typeof valor === 'number' ? String(valor) : valor.trim();
	if (!IMPORTE_PATTERN.test(texto)) {
		return NaN;
	}
	const importe = Number(texto);
	return Number.isSafeInteger(toCentavos(importe)) ? importe : NaN;
};

export const recortarCeco = (ceco: string): string => ceco.trim();

export const normalizarCeco = (ceco: string | undefined): string =>
	(ceco ?? '').trim().replace(/\s+/g, ' ').toLowerCase();

const getImporteIssue = (
	valor: string | number | undefined | null,
	obligatorio: PresupuestoRegla,
	invalido: PresupuestoRegla
): PresupuestoRegla | undefined => {
	if (isVacio(valor)) {
		return obligatorio;
	}
	const importe = parseImporte(valor as string | number);
	return Number.isNaN(importe) || importe === 0 ? invalido : undefined;
};

export const getMontoIssue = (monto: string | number | undefined | null): PresupuestoRegla | undefined =>
	getImporteIssue(monto, PresupuestoRegla.MontoObligatorio, PresupuestoRegla.MontoInvalido);

export const getAprobadoIssue = (aprobado: string | number | undefined | null): PresupuestoRegla | undefined => {
	if (isVacio(aprobado)) {
		return undefined;
	}
	const importe = parseImporte(aprobado as string | number);
	return Number.isNaN(importe) || importe === 0 ? PresupuestoRegla.AprobadoInvalido : undefined;
};

export const getAporteIssue = (aporte: string | number | undefined | null): PresupuestoRegla | undefined =>
	getImporteIssue(aporte, PresupuestoRegla.AporteObligatorio, PresupuestoRegla.AporteInvalido);

export const getFilasIssues = (
	filas: Array<{ ceco: string; aporte: string | number }>,
	guardados: string[] = []
): IFilaIssues[] => {
	const vistos = guardados.map((ceco) => normalizarCeco(ceco));
	return filas.map((fila) => {
		const issues: IFilaIssues = {};
		const normalizado = normalizarCeco(fila.ceco);
		if (isVacio(fila.ceco)) {
			issues.ceco = PresupuestoRegla.CecoObligatorio;
		}
		else if (recortarCeco(fila.ceco).length > PRESUPUESTO_MAX_LENGTH.ceco) {
			issues.ceco = PresupuestoRegla.CecoLargo;
		}
		else if (vistos.indexOf(normalizado) !== -1) {
			issues.ceco = PresupuestoRegla.CecoRepetido;
		}
		if (!isVacio(fila.ceco)) {
			vistos.push(normalizado);
		}
		const aporteIssue = getAporteIssue(fila.aporte);
		if (aporteIssue) {
			issues.aporte = aporteIssue;
		}
		return issues;
	});
};

export const getComentarioIssue = (comentario: string | undefined, superaAprobado: boolean): PresupuestoRegla | undefined => {
	if ((comentario ?? '').trim().length > PRESUPUESTO_MAX_LENGTH.comentario) {
		return PresupuestoRegla.ComentarioLargo;
	}
	if (superaAprobado && isVacio(comentario)) {
		return PresupuestoRegla.ComentarioObligatorio;
	}
	return undefined;
};

export const superaAprobado = (presupuesto: ITotalesPresupuesto, monto: number): boolean =>
	toCentavos(presupuesto.ejecutado) + toCentavos(monto) > toCentavos(presupuesto.aprobado);

export const canCargarPresupuesto = (tarea: Tarea): boolean =>
	tarea.RequiereInversion === true && tarea.Estado !== EstadoTarea.Cancelada;

export const ordenarCecos = (cecos: PresupuestoTarea[]): PresupuestoTarea[] =>
	[...cecos].sort((a, b) => (a.Id as number) - (b.Id as number));

export const ordenarEjecuciones = (ejecuciones: EjecucionPresupuesto[]): EjecucionPresupuesto[] =>
	[...ejecuciones].sort((a, b) => {
		const porFecha = (b.Created?.getTime() ?? 0) - (a.Created?.getTime() ?? 0);
		return porFecha !== 0 ? porFecha : (b.Id as number) - (a.Id as number);
	});

export const montosSuperanAprobado = (aprobado: number | undefined, montos: number[], sumaGuardada?: number): boolean => {
	if (aprobado === undefined) {
		return false;
	}
	const suma = montos.reduce((total, monto) => total + toCentavos(monto), 0);
	const tope = toCentavos(aprobado);
	if (suma <= tope) {
		return false;
	}
	return !(sumaGuardada !== undefined && toCentavos(sumaGuardada) > tope && suma <= toCentavos(sumaGuardada));
};

export const ejecutadoPorCeco = (cecos: PresupuestoTarea[], ejecuciones: EjecucionPresupuesto[]): number[] =>
	cecos.map((ceco) => toImporte(ejecuciones
		.filter((ejecucion) => ejecucion.Ceco?.Id === ceco.Id)
		.reduce((suma, ejecucion) => suma + toCentavos(ejecucion.Monto), 0)));

export const calcularPresupuesto = (
	tareaId: number,
	aprobadoTarea: number | undefined,
	cecos: PresupuestoTarea[],
	ejecuciones: EjecucionPresupuesto[]
): IPresupuestoTarea => {
	const ordenados = ordenarCecos(cecos);
	const aprobado = toCentavos(aprobadoTarea);
	const ejecutado = ejecuciones.reduce((suma, ejecucion) => suma + toCentavos(ejecucion.Monto), 0);
	const porCeco = ejecutadoPorCeco(ordenados, ejecuciones);
	return {
		tareaId,
		aprobadoCargado: aprobadoTarea !== undefined,
		cecos: ordenados.map((item, indice) => ({ item, aporte: toImporte(toCentavos(item.Aporte)), ejecutado: porCeco[indice] })),
		ejecuciones: ordenarEjecuciones(ejecuciones),
		aprobado: toImporte(aprobado),
		ejecutado: toImporte(ejecutado),
		saldo: toImporte(aprobado - ejecutado)
	};
};

export const calcularTotales = (presupuestos: IPresupuestoTarea[]): ITotalesPresupuesto => {
	const aprobado = presupuestos.reduce((suma, item) => suma + toCentavos(item.aprobado), 0);
	const ejecutado = presupuestos.reduce((suma, item) => suma + toCentavos(item.ejecutado), 0);
	return { aprobado: toImporte(aprobado), ejecutado: toImporte(ejecutado), saldo: toImporte(aprobado - ejecutado) };
};

export const agruparPorCeco = (presupuestos: IPresupuestoTarea[]): IDesglosePresupuesto[] => {
	const cecos = presupuestos
		.reduce<ICecoPresupuesto[]>((todos, presupuesto) => todos.concat(presupuesto.cecos), [])
		.sort((a, b) => (a.item.Id as number) - (b.item.Id as number));
	const grupos = new Map<string, ICecoPresupuesto[]>();
	cecos.forEach((ceco) => {
		const clave = normalizarCeco(ceco.item.CECO);
		grupos.set(clave, [...(grupos.get(clave) ?? []), ceco]);
	});
	return Array.from(grupos.values()).map((grupo) => ({
		ceco: recortarCeco(grupo[0].item.CECO ?? ''),
		aporte: toImporte(grupo.reduce((suma, ceco) => suma + toCentavos(ceco.aporte), 0)),
		ejecutado: toImporte(grupo.reduce((suma, ceco) => suma + toCentavos(ceco.ejecutado), 0))
	}));
};
