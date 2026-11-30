import { useEffect, useState } from 'react';

import { Tarea } from '../../entities';
import { EstadoTarea } from '../../utils/Constants';
import { IDesglosePresupuesto, IPresupuestoTarea, ITotalesPresupuesto, agruparPorCeco, calcularTotales } from './presupuestoReglas';
import { getPresupuestoService } from './getPresupuestoService';

export interface IPresupuestoIniciativaState {
	items: IPresupuestoTarea[];
	totales: ITotalesPresupuesto;
	desglose: IDesglosePresupuesto[];
	isLoading: boolean;
	error: boolean;
	reload: () => Promise<IPresupuestoTarea[]>;
}

const ID_SEPARATOR = ',';

function usePresupuestoIniciativa(tareas: Tarea[], tareasListas: boolean): IPresupuestoIniciativaState {
	const [items, setItems] = useState<IPresupuestoTarea[]>([]);
	const [isLoading, setIsLoading] = useState<boolean>(true);
	const [error, setError] = useState<boolean>(false);
	const [loadedKey, setLoadedKey] = useState<string | undefined>(undefined);
	const noCanceladas = tareas.filter((tarea) => tarea.Estado !== EstadoTarea.Cancelada);
	const idsKey = noCanceladas.map((tarea) => tarea.Id).join(ID_SEPARATOR);

	const reload = async (): Promise<IPresupuestoTarea[]> => {
		if (noCanceladas.length === 0) {
			setItems([]);
			setError(false);
			setIsLoading(false);
			setLoadedKey(idsKey);
			return [];
		}
		setIsLoading(true);
		setError(false);
		try {
			const loaded = await getPresupuestoService().getByTareas(noCanceladas);
			setItems(loaded);
			setIsLoading(false);
			setLoadedKey(idsKey);
			return loaded;
		}
		catch (loadError) {
			console.error('No se pudo cargar el presupuesto de la iniciativa.', loadError);
			setError(true);
			setIsLoading(false);
			setLoadedKey(idsKey);
			return [];
		}
	};

	useEffect(() => {
		if (tareasListas) {
			reload();
		}
	}, [tareasListas, idsKey]);

	return {
		items,
		totales: calcularTotales(items),
		desglose: agruparPorCeco(items),
		isLoading: isLoading || !tareasListas || loadedKey !== idsKey,
		error,
		reload
	};
}

export default usePresupuestoIniciativa;
