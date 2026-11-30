import { EjecucionPresupuesto } from '../../entities';

export default interface IEjecucionPresupuestoDataSource {

	listTitle: string;

	getItems(): Promise<EjecucionPresupuesto[]>;
	getFilteredItems(tareaId: number): Promise<EjecucionPresupuesto[]>;
	getFilteredItemsByTareas(tareaIds: number[]): Promise<EjecucionPresupuesto[]>;
	add(item: EjecucionPresupuesto): Promise<EjecucionPresupuesto>;
	edit(item: EjecucionPresupuesto): Promise<EjecucionPresupuesto>;
	delete(itemId: number): Promise<void>;
	getById(itemId: number): Promise<EjecucionPresupuesto>;

}
