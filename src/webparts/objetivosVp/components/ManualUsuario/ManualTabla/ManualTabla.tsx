import * as React from 'react';

import * as strings from 'ObjetivosVpWebPartStrings';
import ManualTexto from '../ManualTexto/ManualTexto';
import { useManual } from '../ManualContexto';
import { MANUAL_FILTRO_TODOS } from '../manualUtils';
import type { IManualCelda } from '../manualTypes';
import styles from './ManualTabla.module.scss';

export interface IManualTablaProps {
	head: string[];
	rows: IManualCelda[][];
	// Solo la matriz de permisos: botones para ver una sola columna de rol.
	conFiltroDeRol?: boolean;
}

const ManualTabla: React.FC<IManualTablaProps> = ({ head, rows, conFiltroDeRol }) => {
	const { roles, filtroMatriz, setFiltroMatriz } = useManual();
	const visible = (i: number): boolean => !conFiltroDeRol || filtroMatriz === MANUAL_FILTRO_TODOS || i === 0 || head[i] === filtroMatriz;

	return (
		<>
			{conFiltroDeRol && (
				<div className={styles.chips}>
					{[MANUAL_FILTRO_TODOS, ...roles].map((r) => (
						<button key={r} type="button" className={styles.chip} aria-pressed={r === filtroMatriz} onClick={() => setFiltroMatriz(r)}>{r === MANUAL_FILTRO_TODOS ? strings.ManualAllRoles : r}</button>
					))}
				</div>
			)}
			<div className={styles.tablewrap}>
				<table className={styles.tabla}>
					<thead>
						<tr>{head.map((titulo, i) => visible(i) && <th key={titulo} className={styles.th}>{titulo}</th>)}</tr>
					</thead>
					<tbody>
						{rows.map((fila, r) => (
							<tr key={r}>
								{fila.map((celda, i) => visible(i) && (
									<td key={i} className={`${styles.td} ${celda.tone ? styles[celda.tone] : ''}`}><ManualTexto texto={celda.content} /></td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</>
	);
};

export default ManualTabla;
