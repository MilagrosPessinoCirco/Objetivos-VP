import { useEffect, useState } from 'react';

import { IPresupuestoTarea, calcularPresupuesto } from './presupuestoReglas';
import { getPresupuestoService } from './getPresupuestoService';

export interface IPresupuestoTareaState {
	presupuesto: IPresupuestoTarea;
	isLoading: boolean;
	error: boolean;
	reload: () => Promise<IPresupuestoTarea | undefined>;
}

const SIN_TAREA = 0;

function usePresupuestoTarea(tareaId: number | undefined): IPresupuestoTareaState {
	const [presupuesto, setPresupuesto] = useState<IPresupuestoTarea>(calcularPresupuesto(tareaId ?? SIN_TAREA, undefined, [], []));
	const [isLoading, setIsLoading] = useState<boolean>(tareaId !== undefined);
	const [error, setError] = useState<boolean>(false);

	const reload = async (): Promise<IPresupuestoTarea | undefined> => {
		if (tareaId === undefined) {
			return undefined;
		}
		setIsLoading(true);
		setError(false);
		try {
			const loaded = await getPresupuestoService().getByTarea(tareaId);
			setPresupuesto(loaded);
			setIsLoading(false);
			return loaded;
		}
		catch (loadError) {
			console.error('No se pudo cargar el presupuesto de la tarea.', loadError);
			setError(true);
			setIsLoading(false);
			return undefined;
		}
	};

	useEffect(() => {
		reload();
	}, [tareaId]);

	return { presupuesto, isLoading, error, reload };
}

export default usePresupuestoTarea;
