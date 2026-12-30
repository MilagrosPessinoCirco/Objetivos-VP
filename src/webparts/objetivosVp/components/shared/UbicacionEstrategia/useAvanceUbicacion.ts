import * as React from 'react';

import useIniciativaDataSource from '../../../../../core/api/Iniciativa/useIniciativaDataSource';
import useResultadoClaveDataSource from '../../../../../core/api/ResultadoClave/useResultadoClaveDataSource';
import useVicepresidenciaDataSource from '../../../../../core/api/Vicepresidencia/useVicepresidenciaDataSource';
import { Objetivo } from '../../../../../core/entities';
import { getAvanceObjetivo } from '../../Iniciativa/resultadoClaveUtils';
import { isVpRrii } from '../../Objetivo/objetivoUtils';

export type GetAvanceUbicacion = (objetivoId: number) => number | null | undefined;

const useAvanceUbicacion = (objetivos: Objetivo[]): GetAvanceUbicacion => {
	const [iniciativaState, getIniciativas] = useIniciativaDataSource();
	const [resultadoState, getResultados] = useResultadoClaveDataSource();
	const [vpState, getVps] = useVicepresidenciaDataSource();
	const [ready, setReady] = React.useState<boolean>(false);

	React.useEffect(() => {
		Promise.all([getIniciativas(), getResultados(), getVps()]).then(() => setReady(true));
	}, []);

	return (objetivoId) => {
		if (!ready) {
			return undefined;
		}
		if (iniciativaState.error || resultadoState.error || vpState.error) {
			return null;
		}
		const vp = objetivos.filter((objetivo) => objetivo.Id === objetivoId)[0]?.VP;
		const vpNombre = vpState.items.filter((item) => item.Id === vp?.Id)[0]?.Nombre ?? vp?.Title;
		return isVpRrii(vpNombre) ? getAvanceObjetivo(objetivoId, iniciativaState.items, resultadoState.items) : null;
	};
};

export default useAvanceUbicacion;
