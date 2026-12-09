import * as React from 'react';

import { Button } from '../../../../../core/ui/components';
import { ActivityItems, Panel } from '../../../../../core/ui/patterns';
import type { IActivityItem } from '../../../../../core/ui/patterns';
import type { ICecoPresupuesto } from '../../../../../core/api/PresupuestoTarea/presupuestoReglas';
import { EjecucionPresupuesto, Tarea } from '../../../../../core/entities';
import { Utils } from '../../../../../core/utils';
import * as strings from 'ObjetivosVpWebPartStrings';
import { buildPanelTitle } from '../../shared/panelTitle';
import { formatDateTime } from '../../Objetivo/objetivoUtils';
import { formatIdNombre } from '../../Iniciativa/iniciativaUtils';
import { formatTareaId } from '../../Tarea/tareaUtils';
import { formatMonto } from '../presupuestoUtils';
import styles from './PresupuestoHistorialPanel.module.scss';

export interface IPresupuestoHistorialPanelProps {
	tarea: Tarea;
	ejecuciones: EjecucionPresupuesto[];
	cecos: ICecoPresupuesto[];
	onClose: () => void;
}

const PresupuestoHistorialPanel: React.FC<IPresupuestoHistorialPanelProps> = ({ tarea, ejecuciones, cecos, onClose }) => {
	const getSubject = (ejecucion: EjecucionPresupuesto): string => {
		if (!ejecucion.Ceco) {
			return Utils.replaceAll(strings.PresupuestoHistorySubject, '{0}', formatMonto(ejecucion.Monto));
		}
		const nombre = cecos.filter((ceco) => ceco.item.Id === ejecucion.Ceco?.Id)[0]?.item.CECO ?? ejecucion.Ceco.Title;
		return Utils.replaceAll(Utils.replaceAll(strings.PresupuestoHistorySubjectCeco, '{0}', formatMonto(ejecucion.Monto)), '{1}', nombre);
	};

	const items: IActivityItem[] = ejecuciones.map((ejecucion) => ({
		key: String(ejecucion.Id),
		variant: 'comment',
		author: ejecucion.Author?.Title ?? '',
		verb: strings.PresupuestoHistoryVerb,
		subject: getSubject(ejecucion),
		description: ejecucion.Comentario,
		time: formatDateTime(ejecucion.Created)
	}));

	return (
		<Panel
			open
			className={styles.panel}
			title={buildPanelTitle(strings.PresupuestoHistory, formatIdNombre(formatTareaId(tarea.Id), tarea.Nombre))}
			onClose={onClose}
			primaryAction={<Button variant="secondary" onClick={onClose}>{strings.TareaHistoryClose}</Button>}
			secondaryAction={<></>}
		>
			<ActivityItems className={styles.items} items={items} title={strings.PresupuestoHistory} emptyMessage={strings.PresupuestoHistoryEmpty} />
		</Panel>
	);
};

export default PresupuestoHistorialPanel;
