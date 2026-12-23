import * as React from 'react';
import type { CSSProperties } from 'react';

import { Button, Table, Tooltip } from '../../../../../core/ui/components';
import type { ITableColumn } from '../../../../../core/ui/components';
import { Chip } from '../../../../../core/ui/patterns';
import { FigmaIcon, spacing } from '../../../../../core/ui/foundations';
import { Iniciativa, Objetivo, ResultadoClave } from '../../../../../core/entities';
import { Utils } from '../../../../../core/utils';
import * as strings from 'ObjetivosVpWebPartStrings';
import AvanceText from '../../shared/AvanceText/AvanceText';
import NivelCumplimientoChip from '../../shared/NivelCumplimientoChip/NivelCumplimientoChip';
import { ICON_BUTTON_STYLE } from '../../shared/iconButtonStyle';
import { isVpRrii } from '../../Objetivo/objetivoUtils';
import { formatAccountable, formatIniciativaId, formatObjetivoLabel, formatPeso, getEstadoIniciativaChipColor, getPesosIniciativa } from '../iniciativaUtils';
import { getAvanceIniciativa, getNivelIniciativa, getNivelIniciativaProyectado } from '../resultadoClaveUtils';
import styles from './IniciativasTable.module.scss';

export interface IIniciativasTableProps {
	iniciativas: Iniciativa[];
	resultados: ResultadoClave[];
	variant: 'bandeja' | 'objetivo';
	objetivos?: Objetivo[];
	objetivo?: Objetivo;
	canViewPesos?: boolean;
	todasLasIniciativas?: Iniciativa[];
	emptyText: string;
	onView: (id: number) => void;
}

type IniciativaRow = {
	id: string;
	nombre: string;
	objetivo: string;
	accountable: string;
	peso: string;
	estado: string;
	iniciativa: Iniciativa;
};

const ID_WIDTH = 70;
const WEIGHT_WIDTH = 70;
const PROGRESS_WIDTH = 90;
const NIVEL_WIDTH = 128;
const STATUS_WIDTH = 104;
const ACTIONS_WIDTH = 48;
const ACTION_BUTTON_STYLE: CSSProperties = { ...ICON_BUTTON_STYLE, width: 24, minWidth: 24, padding: 0 };

const byId = (a: Iniciativa, b: Iniciativa): number => (a.Id ?? 0) - (b.Id ?? 0);

const IniciativasTable: React.FC<IIniciativasTableProps> = ({ iniciativas, resultados, variant, objetivos, objetivo, canViewPesos, todasLasIniciativas, emptyText, onView }) => {
	const findObjetivo = (iniciativa: Iniciativa): Objetivo | undefined =>
		(objetivos ?? []).filter((item) => item.Id === iniciativa.Objetivo?.Id)[0];

	const objetivoText = (iniciativa: Iniciativa): string => {
		const found = findObjetivo(iniciativa);
		const base = found ? formatObjetivoLabel(found) : iniciativa.Objetivo?.Title ?? '';
		if (!canViewPesos || !found) {
			return base;
		}
		const delObjetivo = (todasLasIniciativas ?? iniciativas).filter((item) => item.Objetivo?.Id === iniciativa.Objetivo?.Id);
		const enObjetivo = getPesosIniciativa(iniciativa, delObjetivo, found).enObjetivo;
		return enObjetivo === undefined ? base : `${base} (${formatPeso(enObjetivo)}%)`;
	};

	const isRrii = (iniciativa: Iniciativa): boolean =>
		isVpRrii((variant === 'bandeja' ? findObjetivo(iniciativa) : objetivo)?.VP?.Title);

	const resultadosDe = (iniciativa: Iniciativa): ResultadoClave[] =>
		resultados.filter((resultado) => resultado.Iniciativa?.Id === iniciativa.Id);

	const renderAvance = (row: IniciativaRow): React.ReactNode =>
		isRrii(row.iniciativa)
			? <AvanceText value={getAvanceIniciativa(resultadosDe(row.iniciativa))} />
			: strings.AvanceNotApplicable;

	const renderNivelActual = (row: IniciativaRow): React.ReactNode =>
		isRrii(row.iniciativa)
			? <NivelCumplimientoChip estado={getNivelIniciativa(resultadosDe(row.iniciativa))} />
			: strings.AvanceNotApplicable;

	const renderNivelProyectado = (row: IniciativaRow): React.ReactNode =>
		isRrii(row.iniciativa)
			? <NivelCumplimientoChip estado={getNivelIniciativaProyectado(resultadosDe(row.iniciativa))} />
			: strings.AvanceNotApplicable;

	const pesoText = (iniciativa: Iniciativa): string => {
		const enObjetivo = getPesosIniciativa(iniciativa, iniciativas, objetivo).enObjetivo;
		return enObjetivo === undefined ? '' : `${formatPeso(enObjetivo)}%`;
	};

	const rows: IniciativaRow[] = iniciativas.slice().sort(byId).map((iniciativa) => ({
		id: formatIniciativaId(iniciativa.Id),
		nombre: iniciativa.Nombre ?? '',
		objetivo: variant === 'bandeja' ? objetivoText(iniciativa) : '',
		accountable: formatAccountable(iniciativa),
		peso: variant === 'objetivo' ? pesoText(iniciativa) : '',
		estado: iniciativa.Estado ?? '',
		iniciativa
	}));

	const renderEstado = (row: IniciativaRow): React.ReactNode => (
		<Chip size="small" clickable={false} color={getEstadoIniciativaChipColor(row.iniciativa.Estado)} label={row.estado} />
	);

	const renderActions = (row: IniciativaRow): React.ReactNode => (
		<div className={styles.actions} style={{ gap: spacing.xs }}>
			<Tooltip content={strings.IniciativaViewTooltip}>
				<Button
					iconOnly
					variant="secondary"
					size="small"
					style={ACTION_BUTTON_STYLE}
					iconLeft={<FigmaIcon name="chevronCirclePrimary" />}
					aria-label={Utils.replaceAll(strings.IniciativaViewAriaLabel, '{0}', row.id)}
					onClick={() => onView(row.iniciativa.Id as number)}
				/>
			</Tooltip>
		</div>
	);

	const idColumn: ITableColumn<IniciativaRow> = { key: 'id', header: strings.ObjetivoColumnId, width: ID_WIDTH };
	const nameColumn: ITableColumn<IniciativaRow> = { key: 'nombre', header: strings.IniciativaColumnName };
	const objectiveColumn: ITableColumn<IniciativaRow> = { key: 'objetivo', header: canViewPesos ? strings.ObjetivoColumnNameWeight : strings.ObjetivoColumnName };
	const accountableColumn: ITableColumn<IniciativaRow> = { key: 'accountable', header: strings.IniciativaAccountable };
	const progressColumn: ITableColumn<IniciativaRow> = { key: 'avance', header: strings.ObjetivoColumnProgress, width: PROGRESS_WIDTH, render: (_value, row) => renderAvance(row) };
	const currentResultColumn: ITableColumn<IniciativaRow> = { key: 'resultadoActual', header: strings.ObjetivoColumnCurrentResult, width: NIVEL_WIDTH, render: (_value, row) => renderNivelActual(row) };
	const projectedColumn: ITableColumn<IniciativaRow> = { key: 'proyectado', header: strings.ObjetivoColumnProjected, width: NIVEL_WIDTH, render: (_value, row) => renderNivelProyectado(row) };
	const weightColumn: ITableColumn<IniciativaRow> = { key: 'peso', header: strings.ObjetivoColumnWeight, width: WEIGHT_WIDTH };
	const statusColumn: ITableColumn<IniciativaRow> = { key: 'estado', header: strings.ObjetivoColumnStatus, width: STATUS_WIDTH, render: (_value, row) => renderEstado(row) };
	const actionsColumn: ITableColumn<IniciativaRow> = { key: 'acciones', header: strings.ObjetivoColumnView, width: ACTIONS_WIDTH, render: (_value, row) => renderActions(row) };

	const showWeight = variant === 'objetivo' && canViewPesos === true && isVpRrii(objetivo?.VP?.Title);
	const columns: ITableColumn<IniciativaRow>[] = variant === 'bandeja'
		? [idColumn, nameColumn, objectiveColumn, accountableColumn, progressColumn, statusColumn, actionsColumn]
		: showWeight
			? [idColumn, nameColumn, accountableColumn, progressColumn, currentResultColumn, projectedColumn, weightColumn, statusColumn, actionsColumn]
			: [idColumn, nameColumn, accountableColumn, progressColumn, currentResultColumn, projectedColumn, statusColumn, actionsColumn];

	return <Table<IniciativaRow> columns={columns} rows={rows} getRowKey={(row) => row.id} emptyText={emptyText} />;
};

export default IniciativasTable;
