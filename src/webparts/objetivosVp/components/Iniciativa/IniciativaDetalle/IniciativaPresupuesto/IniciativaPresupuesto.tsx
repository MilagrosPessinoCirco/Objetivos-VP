import * as React from 'react';

import { Button } from '../../../../../../core/ui/components';
import { MessageBar } from '../../../../../../core/ui/patterns';
import { spacing } from '../../../../../../core/ui/foundations';
import type { IDesglosePresupuesto, IPresupuestoTarea, ITotalesPresupuesto } from '../../../../../../core/api/PresupuestoTarea/presupuestoReglas';
import * as strings from 'ObjetivosVpWebPartStrings';
import Field from '../../../shared/Field/Field';
import SectionBand from '../../../shared/SectionBand/SectionBand';
import PresupuestoTable from '../../../Presupuesto/PresupuestoTable/PresupuestoTable';
import { SALDO_NEGATIVO_COLOR, buildDesgloseRows, formatMonto } from '../../../Presupuesto/presupuestoUtils';
import styles from './IniciativaPresupuesto.module.scss';
import SpinnerCentrado from '../../../shared/SpinnerCentrado/SpinnerCentrado';

export interface IIniciativaPresupuestoProps {
	items: IPresupuestoTarea[];
	totales: ITotalesPresupuesto;
	desglose: IDesglosePresupuesto[];
	isLoading: boolean;
	error: boolean;
	onRetry: () => void;
}

const GRID_STYLE: React.CSSProperties = { columnGap: spacing.xxl, rowGap: spacing.md, padding: `0 ${spacing.xs}` };

const IniciativaPresupuesto: React.FC<IIniciativaPresupuestoProps> = ({ items, totales, desglose, isLoading, error, onRetry }) => {
	const renderContent = (): React.ReactNode => {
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
		if (items.length === 0) {
			return <PresupuestoTable rows={[]} emptyText={strings.PresupuestoIniciativaEmpty} />;
		}
		return (
			<div className={styles.content} style={{ gap: spacing.lg }}>
				<div className={styles.grid3} style={GRID_STYLE}>
					<Field label={strings.PresupuestoCardApproved} value={formatMonto(totales.aprobado)} />
					<Field label={strings.PresupuestoCardExecuted} value={formatMonto(totales.ejecutado)} />
					<Field
						label={strings.PresupuestoCardBalance}
						value={formatMonto(totales.saldo)}
						valueColor={totales.saldo < 0 ? SALDO_NEGATIVO_COLOR : undefined}
					/>
				</div>
				<PresupuestoTable rows={buildDesgloseRows(desglose)} emptyText={strings.PresupuestoIniciativaEmpty} />
			</div>
		);
	};

	return (
		<SectionBand title={strings.PresupuestoIniciativaSection} collapsible defaultCollapsed>
			{renderContent()}
		</SectionBand>
	);
};

export default IniciativaPresupuesto;
