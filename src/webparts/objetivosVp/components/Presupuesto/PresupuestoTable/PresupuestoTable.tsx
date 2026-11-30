import * as React from 'react';

import { Table } from '../../../../../core/ui/components';
import type { ITableColumn } from '../../../../../core/ui/components';
import * as strings from 'ObjetivosVpWebPartStrings';
import { formatMonto } from '../presupuestoUtils';
import type { PresupuestoRow } from '../presupuestoUtils';
import styles from './PresupuestoTable.module.scss';

export interface IPresupuestoTableProps {
	rows: PresupuestoRow[];
	emptyText: string;
	toolbar?: React.ReactNode;
}

const renderAmount = (value: number): React.ReactNode => <span className={styles.amount}>{formatMonto(value)}</span>;

const columns: ITableColumn<PresupuestoRow>[] = [
	{ key: 'ceco', header: strings.PresupuestoColumnCeco },
	{ key: 'aporte', header: strings.PresupuestoColumnContribution, render: (_value, row) => renderAmount(row.aporte) },
	{ key: 'ejecutado', header: strings.PresupuestoColumnExecuted, render: (_value, row) => renderAmount(row.ejecutado) }
];

const PresupuestoTable: React.FC<IPresupuestoTableProps> = ({ rows, emptyText, toolbar }) => (
	<div className={styles.table}>
		<Table<PresupuestoRow> columns={columns} rows={rows} getRowKey={(row) => row.key} emptyText={emptyText} toolbar={toolbar} />
	</div>
);

export default PresupuestoTable;
