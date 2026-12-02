import { SPFI } from "@pnp/sp";
import { getSP } from '../../pnp/sp/pnpjs-presets';
import { Lista } from '../../utils/Constants';
import { EjecucionPresupuesto } from "../../entities";
import { CAMPO_TAREA, CAMPO_CECO } from '../../entities/EjecucionPresupuesto';
import IEjecucionPresupuestoDataSource from './IEjecucionPresupuestoDataSource';

const TOP_DEFAULT = 5000;
const EJECUCIONES_POR_TANDA = 40;

export default class EjecucionPresupuestoDataSource implements IEjecucionPresupuestoDataSource {
	private _sp: SPFI;
	public listTitle: string;
	private selectProperties: Array<string> = [
		'Id', 'Title',
		`${CAMPO_TAREA}/Id`, `${CAMPO_TAREA}/Title`,
		`${CAMPO_CECO}/Id`, `${CAMPO_CECO}/Title`,
		'Monto',
		'Comentario',
		'Created', 'Modified',
		'Author/Id', 'Author/Title', 'Author/EMail',
		'Editor/Id', 'Editor/Title', 'Editor/EMail'
	];
	private expand: Array<string> = ['Author', 'Editor', CAMPO_TAREA, CAMPO_CECO];

	constructor() {
		this._sp = getSP();
		this.listTitle = Lista.HistorialPresupuesto;
	}

	public async getItems(): Promise<Array<EjecucionPresupuesto>> {
		const items: any[] = await this._sp.web.lists.getByTitle(this.listTitle).items
			.select(...this.selectProperties)
			.expand(...this.expand)
			.top(TOP_DEFAULT)();
		return items.map(item => new EjecucionPresupuesto(item));
	}

	public async getFilteredItems(tareaId: number): Promise<Array<EjecucionPresupuesto>> {
		const items: any[] = await this._sp.web.lists.getByTitle(this.listTitle).items
			.select(...this.selectProperties)
			.expand(...this.expand)
			.filter(`${CAMPO_TAREA}Id eq ${tareaId}`)
			.top(TOP_DEFAULT)();
		return items.map(item => new EjecucionPresupuesto(item));
	}

	public async getFilteredItemsByTareas(tareaIds: number[]): Promise<Array<EjecucionPresupuesto>> {
		const resultados: EjecucionPresupuesto[] = [];
		for (let inicio = 0; inicio < tareaIds.length; inicio += EJECUCIONES_POR_TANDA) {
			const tanda: number[] = tareaIds.slice(inicio, inicio + EJECUCIONES_POR_TANDA);
			const items: any[] = await this._sp.web.lists.getByTitle(this.listTitle).items
				.select(...this.selectProperties)
				.expand(...this.expand)
				.filter(tanda.map(id => `${CAMPO_TAREA}Id eq ${id}`).join(' or '))
				.top(TOP_DEFAULT)();
			resultados.push(...items.map(item => new EjecucionPresupuesto(item)));
		}
		return resultados;
	}

	public add(item: EjecucionPresupuesto): Promise<EjecucionPresupuesto> {
		const listItem = item.toListItem();
		return this._sp.web.lists.getByTitle(this.listTitle).items.add(listItem).then((result: any) => {
			return this.getById(result.Id ?? result.ID);
		});
	}

	public edit(item: EjecucionPresupuesto): Promise<EjecucionPresupuesto> {
		const listItem = item.toListItem();
		return this._sp.web.lists.getByTitle(this.listTitle).items
			.getById(item.Id as number)
			.update(listItem)
			.then(() => {
				return this.getById(item.Id as number);
			});
	}

	public delete(itemId: number): Promise<void> {
		return this._sp.web.lists.getByTitle(this.listTitle).items
			.getById(itemId)
			.delete();
	}

	public async getById(itemId: number): Promise<EjecucionPresupuesto> {
		return this._sp.web.lists.getByTitle(this.listTitle).items
			.getById(itemId)
			.select(...this.selectProperties)
			.expand(...this.expand)()
			.then(item => new EjecucionPresupuesto(item));
	}

}
