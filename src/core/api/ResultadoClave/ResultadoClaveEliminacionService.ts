import ComentarioResultadoClaveDataSource from '../ComentarioResultadoClave/ComentarioResultadoClaveDataSource';
import IComentarioResultadoClaveDataSource from '../ComentarioResultadoClave/IComentarioResultadoClaveDataSource';
import { IResultadoClaveEliminacionService, ResultadoClaveMinimoError } from './IResultadoClaveEliminacionService';
import IResultadoClaveDataSource from './IResultadoClaveDataSource';
import ResultadoClaveDataSource from './ResultadoClaveDataSource';

export default class ResultadoClaveEliminacionService implements IResultadoClaveEliminacionService {
	private resultados: IResultadoClaveDataSource;
	private comentarios: IComentarioResultadoClaveDataSource;

	constructor(resultados?: IResultadoClaveDataSource, comentarios?: IComentarioResultadoClaveDataSource) {
		this.resultados = resultados ?? new ResultadoClaveDataSource();
		this.comentarios = comentarios ?? new ComentarioResultadoClaveDataSource();
	}

	public async eliminar(iniciativaId: number, resultadoClaveId: number): Promise<void> {
		const deLaIniciativa = (await this.resultados.getItems()).filter((item) => item.Iniciativa?.Id === iniciativaId);
		if (deLaIniciativa.some((item) => item.Id === resultadoClaveId) && deLaIniciativa.length < 2) {
			throw new ResultadoClaveMinimoError();
		}
		for (const comentario of await this.comentarios.getFilteredItems(resultadoClaveId)) {
			const comentarioId = comentario.Id as number;
			await this.reciclar(
				() => this.comentarios.recycle(comentarioId),
				async () => (await this.comentarios.getFilteredItems(resultadoClaveId)).some((item) => item.Id === comentarioId));
		}
		await this.reciclar(
			() => this.resultados.recycle(resultadoClaveId),
			async () => (await this.resultados.getItems()).some((item) => item.Id === resultadoClaveId));
	}

	private async reciclar(recycle: () => Promise<void>, sigueExistiendo: () => Promise<boolean>): Promise<void> {
		try {
			await recycle();
		}
		catch (error) {
			if (await sigueExistiendo()) {
				throw error;
			}
		}
	}
}
