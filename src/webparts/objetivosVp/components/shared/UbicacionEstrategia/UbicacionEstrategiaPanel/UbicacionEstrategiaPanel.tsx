import * as React from 'react';

import { Button } from '../../../../../../core/ui/components';
import { MessageBar, Panel } from '../../../../../../core/ui/patterns';
import type { TipoEntidad } from '../../../../../../core/api/UbicacionEstrategia/useUbicacionEstrategia';
import { Objetivo } from '../../../../../../core/entities';
import { Utils } from '../../../../../../core/utils';
import * as strings from 'ObjetivosVpWebPartStrings';
import { buildPanelTitle } from '../../panelTitle';
import UbicacionNivel, { UBICACION_COLOR_VARS } from '../UbicacionNivel/UbicacionNivel';
import { formatEntidadId } from '../ubicacionUtils';
import type { INivel } from '../ubicacionUtils';
import useAvanceUbicacion from '../useAvanceUbicacion';
import styles from './UbicacionEstrategiaPanel.module.scss';
import SpinnerCentrado from '../../SpinnerCentrado/SpinnerCentrado';

export interface IUbicacionEstrategiaPanelProps {
	tipo: TipoEntidad;
	id: number;
	niveles?: INivel[];
	objetivos: Objetivo[];
	error: boolean;
	onRetry: () => void;
	onNavigate: (path: string) => void;
	onClose: () => void;
}

const UbicacionEstrategiaPanel: React.FC<IUbicacionEstrategiaPanelProps> = ({ tipo, id, niveles, objetivos, error, onRetry, onNavigate, onClose }) => {
	const getAvance = useAvanceUbicacion(objetivos);

	const renderBody = (): React.ReactNode => {
		if (error) {
			return (
				<MessageBar
					type="error"
					message={strings.UbicacionErrorCarga}
					actions={<Button variant="secondary" onClick={onRetry}>{strings.TareasRetry}</Button>}
				/>
			);
		}
		if (!niveles) {
			return <SpinnerCentrado />;
		}
		return (
			<ol className={styles.ubi} style={UBICACION_COLOR_VARS}>
				{niveles.map((nivel) => <UbicacionNivel key={nivel.key} nivel={nivel} onNavigate={onNavigate} getAvance={getAvance} />)}
			</ol>
		);
	};

	return (
		<Panel
			open
			className={styles.panel}
			title={buildPanelTitle(strings.UbicacionTitulo, Utils.replaceAll(strings.UbicacionSubtitulo, '{0}', formatEntidadId(tipo, id)))}
			onClose={onClose}
			primaryAction={<Button variant="secondary" onClick={onClose}>{strings.TareaHistoryClose}</Button>}
			secondaryAction={<></>}
		>
			{renderBody()}
		</Panel>
	);
};

export default UbicacionEstrategiaPanel;
