const MINIMO_ERROR_NAME = 'ResultadoClaveMinimoError';

export interface IResultadoClaveEliminacionService {
	eliminar(iniciativaId: number, resultadoClaveId: number): Promise<void>;
}

export class ResultadoClaveMinimoError extends Error {
	constructor(message: string = 'La iniciativa debe tener al menos un resultado clave.') {
		super(message);
		this.name = MINIMO_ERROR_NAME;
		Object.setPrototypeOf(this, ResultadoClaveMinimoError.prototype);
	}
}

export const isResultadoClaveMinimoError = (error: unknown): boolean =>
	typeof error === 'object' && error !== null && (error as { name?: string }).name === MINIMO_ERROR_NAME;
