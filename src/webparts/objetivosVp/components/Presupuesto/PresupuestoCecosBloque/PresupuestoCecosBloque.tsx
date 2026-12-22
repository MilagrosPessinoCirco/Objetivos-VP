import * as React from 'react';
import type { CSSProperties } from 'react';

import { Button, Input, Tooltip } from '../../../../../core/ui/components';
import { FigmaIcon, spacing } from '../../../../../core/ui/foundations';
import type { ICecoPresupuesto } from '../../../../../core/api/PresupuestoTarea/presupuestoReglas';
import { PRESUPUESTO_MAX_LENGTH } from '../../../../../core/api/PresupuestoTarea/presupuestoReglas';
import { Utils } from '../../../../../core/utils';
import * as strings from 'ObjetivosVpWebPartStrings';
import { ICON_BUTTON_STYLE } from '../../shared/iconButtonStyle';
import Field from '../../shared/Field/Field';
import SectionBand from '../../shared/SectionBand/SectionBand';
import formStyles from '../../Tarea/TareaForm/TareaForm.module.scss';
import { formatMonto } from '../presupuestoUtils';
import styles from './PresupuestoCecosBloque.module.scss';

export interface ICecoDraft {
	key: number;
	ceco: string;
	aporte: string;
}

export interface ICecoDraftIssues {
	ceco?: string;
	aporte?: string;
}

export interface IPresupuestoCecosBloqueProps {
	requiereInversion: boolean;
	soloLectura: boolean;
	campoInversion: React.ReactNode;
	drafts: ICecoDraft[];
	issues: ICecoDraftIssues[];
	guardados: ICecoPresupuesto[];
	montosEditados: Record<number, string>;
	montoIssues: Record<number, string | undefined>;
	onMontoChange: (cecoId: number, valor: string) => void;
	aprobado: string;
	aprobadoGuardado: number | undefined;
	aprobadoIssue?: string;
	onAprobadoChange: (aprobado: string) => void;
	onChange: (drafts: ICecoDraft[]) => void;
}

type DraftField = 'ceco' | 'aporte';

const REMOVE_BUTTON_STYLE: CSSProperties = { ...ICON_BUTTON_STYLE, width: 24, minWidth: 24, padding: 0 };
const IMPORTE_STEP = 0.01;

export const createEmptyCecoDraft = (key: number): ICecoDraft => ({ key, ceco: '', aporte: '' });

const PresupuestoCecosBloque: React.FC<IPresupuestoCecosBloqueProps> = ({ requiereInversion, soloLectura, campoInversion, drafts, issues, guardados, montosEditados, montoIssues, onMontoChange, aprobado, aprobadoGuardado, aprobadoIssue, onAprobadoChange, onChange }) => {
	const nextKey = drafts.length === 0 ? 0 : Math.max(...drafts.map((draft) => draft.key)) + 1;

	const update = (key: number, field: DraftField, value: string): void =>
		onChange(drafts.map((draft) => (draft.key === key ? { ...draft, [field]: value } : draft)));

	const invalid = (issue: string | undefined): string | undefined => (issue ? formStyles.invalid : undefined);

	const addAction = (
		<Button variant="secondary" size="small" className={styles.agregar} iconLeft={<FigmaIcon name="addPrimary" />} onClick={() => onChange([...drafts, createEmptyCecoDraft(nextKey)])}>
			{strings.PresupuestoAddCeco}
		</Button>
	);

	const renderGuardados = (): React.ReactNode =>
		guardados.map((guardado, index) => {
			const cecoId = guardado.item.Id as number;
			const issue = montoIssues[cecoId];
			return (
				<div key={cecoId} className={styles.fila} style={{ columnGap: spacing.lg, rowGap: spacing.md }}>
					<Field label={Utils.replaceAll(strings.PresupuestoFieldCeco, '{0}', String(index + 1))} value={guardado.item.CECO ?? ''} />
					{soloLectura
						? <Field label={strings.PresupuestoColumnAmount} value={formatMonto(guardado.aporte)} />
						: (
							<Input
								type="number"
								step={IMPORTE_STEP}
								label={strings.PresupuestoFieldAmount}
								required
								value={montosEditados[cecoId] ?? String(guardado.aporte)}
								className={invalid(issue)}
								errorMessage={issue}
								onChange={(event) => onMontoChange(cecoId, event.target.value)}
							/>
						)}
				</div>
			);
		});

	const renderDrafts = (): React.ReactNode =>
		drafts.map((draft, index) => {
			const draftIssues = issues[index] ?? {};
			const numero = String(guardados.length + index + 1);
			return (
				<div key={draft.key} className={styles.fila} style={{ columnGap: spacing.lg, rowGap: spacing.md }}>
					<Input
						label={Utils.replaceAll(strings.PresupuestoFieldCeco, '{0}', numero)}
						required
						maxLength={PRESUPUESTO_MAX_LENGTH.ceco}
						placeholder={strings.PresupuestoFieldCecoPlaceholder}
						value={draft.ceco}
						className={invalid(draftIssues.ceco)}
						errorMessage={draftIssues.ceco}
						onChange={(event) => update(draft.key, 'ceco', event.target.value)}
					/>
					<Input
						type="number"
						step={IMPORTE_STEP}
						label={strings.PresupuestoFieldAmount}
						placeholder={strings.PresupuestoFieldAmountPlaceholder}
						required
						value={draft.aporte}
						className={invalid(draftIssues.aporte)}
						errorMessage={draftIssues.aporte}
						onChange={(event) => update(draft.key, 'aporte', event.target.value)}
					/>
					<div className={styles.accion}>
						<Tooltip content={Utils.replaceAll(strings.PresupuestoRemoveCeco, '{0}', numero)}>
							<Button
								iconOnly
								variant="secondary"
								size="small"
								style={REMOVE_BUTTON_STYLE}
								iconLeft={<FigmaIcon name="deletePrimary" />}
								aria-label={Utils.replaceAll(strings.PresupuestoRemoveCeco, '{0}', numero)}
								onClick={() => onChange(drafts.filter((item) => item.key !== draft.key))}
							/>
						</Tooltip>
					</div>
				</div>
			);
		});

	const renderAprobado = (): React.ReactNode =>
		aprobadoGuardado !== undefined || soloLectura
			? <Input label={strings.PresupuestoCardApproved} disabled value={formatMonto(aprobadoGuardado ?? 0)} />
			: (
				<Input
					type="number"
					step={IMPORTE_STEP}
					label={strings.PresupuestoFieldApproved}
					placeholder={strings.PresupuestoFieldApprovedPlaceholder}
					value={aprobado}
					className={invalid(aprobadoIssue)}
					errorMessage={aprobadoIssue}
					onChange={(event) => onAprobadoChange(event.target.value)}
				/>
			);

	return (
		<SectionBand title={strings.PresupuestoSection} action={requiereInversion && !soloLectura ? addAction : undefined}>
			<div className={styles.bloques} style={{ gap: spacing.lg }}>
				{campoInversion}
				{requiereInversion && (
					<>
						{renderAprobado()}
						{renderGuardados()}
						{!soloLectura && renderDrafts()}
					</>
				)}
			</div>
		</SectionBand>
	);
};

export default PresupuestoCecosBloque;
