import * as React from 'react';

import { Button, Tooltip } from '../../../../../../core/ui/components';
import { MessageBar } from '../../../../../../core/ui/patterns';
import { FigmaIcon, spacing } from '../../../../../../core/ui/foundations';
import { canCargarPresupuesto } from '../../../../../../core/api/PresupuestoTarea/presupuestoReglas';
import type { IPresupuestoTarea } from '../../../../../../core/api/PresupuestoTarea/presupuestoReglas';
import { Tarea } from '../../../../../../core/entities';
import * as strings from 'ObjetivosVpWebPartStrings';
import { ICON_BUTTON_STYLE } from '../../../shared/iconButtonStyle';
import Field from '../../../shared/Field/Field';
import SectionBand from '../../../shared/SectionBand/SectionBand';
import PresupuestoTable from '../../../Presupuesto/PresupuestoTable/PresupuestoTable';
import { SALDO_NEGATIVO_COLOR, buildCecoRows, formatMonto } from '../../../Presupuesto/presupuestoUtils';
import styles from './TareaPresupuesto.module.scss';
import SpinnerCentrado from '../../../shared/SpinnerCentrado/SpinnerCentrado';

export interface ITareaPresupuestoProps {
	tarea: Tarea;
	presupuesto: IPresupuestoTarea;
	isLoading: boolean;
	error: boolean;
	onRetry: () => void;
	canManage: boolean;
	onEdit: () => void;
	onRegisterEjecucion: () => void;
	onOpenHistory: () => void;
}

const GRID_STYLE: React.CSSProperties = { columnGap: spacing.xxl, rowGap: spacing.md, padding: `0 ${spacing.xs}` };

const TareaPresupuesto: React.FC<ITareaPresupuestoProps> = ({
	tarea,
	presupuesto,
	isLoading,
	error,
	onRetry,
	canManage,
	onEdit,
	onRegisterEjecucion,
	onOpenHistory
}) => {
	const requiereInversion = tarea.RequiereInversion === true;
	const puedeCargar = canManage && canCargarPresupuesto(tarea);
	const isReady = requiereInversion && !isLoading && !error;
	const puedeEditar = puedeCargar && isReady;

	const editAction = puedeEditar && (
		<Tooltip content={strings.Edit}>
			<Button
				iconOnly
				variant="secondary"
				size="small"
				style={ICON_BUTTON_STYLE}
				iconLeft={<FigmaIcon name="editPrimary" />}
				aria-label={strings.Edit}
				onClick={onEdit}
			/>
		</Tooltip>
	);

	const toolbar = (
		<div className={styles.toolbar} style={{ gap: spacing.sm }}>
			{puedeCargar && presupuesto.cecos.length > 0 && (
				<Button variant="secondary" size="small" iconLeft={<FigmaIcon name="addPrimary" />} onClick={onRegisterEjecucion}>
					{strings.PresupuestoRegisterExecution}
				</Button>
			)}
			<Button variant="secondary" size="small" iconLeft={<FigmaIcon name="history" />} onClick={onOpenHistory}>
				{strings.PresupuestoHistory}
			</Button>
		</div>
	);

	const renderDetalle = (): React.ReactNode => {
		if (!requiereInversion) {
			return undefined;
		}
		if (error) {
			return (
				<MessageBar
					type="error"
					message={strings.PresupuestoLoadError}
					actions={<Button variant="secondary" onClick={onRetry}>{strings.TareasRetry}</Button>}
				/>
			);
		}
		if (isLoading) {
			return <SpinnerCentrado />;
		}
		return <PresupuestoTable rows={buildCecoRows(presupuesto)} emptyText={strings.PresupuestoSectionEmpty} toolbar={toolbar} />;
	};

	return (
		<SectionBand title={strings.PresupuestoSection} action={editAction || undefined} collapsible>
			<div className={styles.content} style={{ gap: spacing.lg }}>
				<div className={styles.grid4} style={GRID_STYLE}>
					<Field label={strings.PresupuestoFieldInvestment} value={requiereInversion ? strings.Yes : strings.No} />
					{isReady && <Field label={strings.PresupuestoCardApproved} value={formatMonto(presupuesto.aprobado)} />}
					{isReady && <Field label={strings.PresupuestoCardExecuted} value={formatMonto(presupuesto.ejecutado)} />}
					{isReady && (
						<Field
							label={strings.PresupuestoCardBalance}
							value={formatMonto(presupuesto.saldo)}
							valueColor={presupuesto.saldo < 0 ? SALDO_NEGATIVO_COLOR : undefined}
						/>
					)}
				</div>
				{renderDetalle()}
			</div>
		</SectionBand>
	);
};

export default TareaPresupuesto;
