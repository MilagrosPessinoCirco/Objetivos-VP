import * as React from 'react';

import { Button, Input, Multiline } from '../../../../../core/ui/components';
import { MessageBar, Panel } from '../../../../../core/ui/patterns';
import { spacing } from '../../../../../core/ui/foundations';
import { PresupuestoValidationError } from '../../../../../core/api/PresupuestoTarea/IPresupuestoService';
import { getPresupuestoService } from '../../../../../core/api/PresupuestoTarea/getPresupuestoService';
import {
	PRESUPUESTO_MAX_LENGTH,
	PresupuestoRegla,
	getComentarioIssue,
	getMontoIssue,
	superaAprobado
} from '../../../../../core/api/PresupuestoTarea/presupuestoReglas';
import type { IPresupuestoTarea } from '../../../../../core/api/PresupuestoTarea/presupuestoReglas';
import { Tarea } from '../../../../../core/entities';
import type { IPersonValue } from '../../../../../core/utils/Mappers';
import { assertPermiso, isPermisoDenegadoError } from '../../../../../core/utils/Permisos';
import * as strings from 'ObjetivosVpWebPartStrings';
import { usePermisos } from '../../shared/PermisosProvider';
import { getColorStep } from '../../shared/getColorStep';
import { buildPanelTitle } from '../../shared/panelTitle';
import { formatIdNombre } from '../../Iniciativa/iniciativaUtils';
import { formatTareaId } from '../../Tarea/tareaUtils';
import { getPresupuestoRuleMessage } from '../presupuestoUtils';
import styles from '../../Tarea/TareaForm/TareaForm.module.scss';

export interface IPresupuestoEjecucionPanelProps {
	tarea: Tarea;
	accountable?: IPersonValue;
	presupuesto: IPresupuestoTarea;
	onSaved: (monto: number) => void;
	onCancel: () => void;
}

const AMOUNT_STEP = 0.01;

const ERROR_COLOR = getColorStep('Red', '600').value;

const ruleMessage = (regla: PresupuestoRegla | undefined): string | undefined =>
	regla === undefined ? undefined : getPresupuestoRuleMessage(regla);

const PresupuestoEjecucionPanel: React.FC<IPresupuestoEjecucionPanelProps> = ({ tarea, accountable, presupuesto, onSaved, onCancel }) => {
	const { verificar } = usePermisos();
	const [monto, setMonto] = React.useState<string>('');
	const [comentario, setComentario] = React.useState<string>('');
	const [submitted, setSubmitted] = React.useState<boolean>(false);
	const [isSaving, setIsSaving] = React.useState<boolean>(false);
	const [saveFailed, setSaveFailed] = React.useState<boolean>(false);
	const [permisoDenegado, setPermisoDenegado] = React.useState<boolean>(false);
	const [serviceIssues, setServiceIssues] = React.useState<{ monto?: string; comentario?: string; tarea?: string }>({});

	const montoIssue = getMontoIssue(monto);
	const supera = montoIssue === undefined && superaAprobado(presupuesto, Number(monto.trim()));
	const issues = {
		monto: ruleMessage(montoIssue),
		comentario: ruleMessage(getComentarioIssue(comentario, supera))
	};
	const hasIssues = Object.values(issues).some((issue) => issue !== undefined);
	const shown = (issue: string | undefined, serviceIssue?: string): string | undefined => (submitted ? issue : undefined) ?? serviceIssue;
	const invalid = (issue: string | undefined, extra?: string): string | undefined =>
		[issue ? styles.invalid : undefined, extra].filter(Boolean).join(' ') || undefined;

	const montoError = shown(issues.monto, serviceIssues.monto);
	const comentarioError = shown(issues.comentario, serviceIssues.comentario);

	const save = async (): Promise<void> => {
		setSubmitted(true);
		if (hasIssues) {
			return;
		}
		setIsSaving(true);
		setSaveFailed(false);
		setPermisoDenegado(false);
		setServiceIssues({});
		try {
			assertPermiso((await verificar()).canManagePresupuesto(tarea.Responsable, accountable));
			await getPresupuestoService().registrarEjecucion({ tareaId: tarea.Id as number, monto: Number(monto.trim()), comentario });
			onSaved(Number(monto.trim()));
		}
		catch (error) {
			setIsSaving(false);
			if (error instanceof PresupuestoValidationError) {
				setServiceIssues({
					monto: ruleMessage(error.campos.monto),
					comentario: ruleMessage(error.campos.comentario),
					tarea: ruleMessage(error.campos.tarea)
				});
				return;
			}
			console.error('No se pudo registrar la ejecución de presupuesto.', error);
			setPermisoDenegado(isPermisoDenegadoError(error));
			setSaveFailed(true);
		}
	};

	return (
		<Panel
			open
			className={styles.panel}
			title={buildPanelTitle(strings.PresupuestoRegisterExecution, formatIdNombre(formatTareaId(tarea.Id), tarea.Nombre))}
			onClose={onCancel}
			primaryAction={<Button variant="secondary" onClick={onCancel}>{strings.Cancel}</Button>}
			secondaryAction={
				<Button variant="primary" disabled={isSaving} onClick={save}>
					{strings.Save}
				</Button>
			}
		>
			<div className={styles.panelContent} style={{ gap: spacing.lg, paddingRight: spacing.lg, '--field-error': ERROR_COLOR } as React.CSSProperties}>
				<Input
					type="number"
					step={AMOUNT_STEP}
					label={strings.PresupuestoFieldAmount}
					required
					value={monto}
					className={invalid(montoError)}
					errorMessage={montoError}
					onChange={(event) => {
						setMonto(event.target.value);
						setServiceIssues({});
					}}
				/>
				<Multiline
					label={strings.PresupuestoFieldComment}
					required={supera}
					maxLength={PRESUPUESTO_MAX_LENGTH.comentario}
					value={comentario}
					className={invalid(comentarioError, styles.multiline)}
					errorMessage={comentarioError}
					onChange={(event) => {
						setComentario(event.target.value);
						setServiceIssues({});
					}}
				/>
				{serviceIssues.tarea && <MessageBar type="error" message={serviceIssues.tarea} />}
				{saveFailed && <MessageBar type="error" message={permisoDenegado ? strings.PermisoDenegado : strings.PresupuestoEjecucionSaveError} />}
			</div>
		</Panel>
	);
};

export default PresupuestoEjecucionPanel;
