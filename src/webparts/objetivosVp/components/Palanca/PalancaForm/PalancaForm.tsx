import * as React from 'react';

import { Button, Dropdown, Input, Multiline } from '../../../../../core/ui/components';
import { MessageBar, Panel } from '../../../../../core/ui/patterns';
import { spacing } from '../../../../../core/ui/foundations';
import { Palanca } from '../../../../../core/entities';
import { Utils } from '../../../../../core/utils';
import { isPermisoDenegadoError } from '../../../../../core/utils/Permisos';
import * as strings from 'ObjetivosVpWebPartStrings';
import { buildPanelTitle } from '../../shared/panelTitle';
import ConfirmacionModal from '../../Iniciativa/ConfirmacionModal/ConfirmacionModal';
import { formatPalancaId } from '../formatPalancaId';
import styles from './PalancaForm.module.scss';
import SpinnerCentrado from '../../shared/SpinnerCentrado/SpinnerCentrado';
import OcultarAlGuardar from '../../shared/OcultarAlGuardar/OcultarAlGuardar';

export interface IPalancaFormProps {
	palanca?: Palanca;
	onSave: (palanca: Palanca) => Promise<void>;
	onCancel: () => void;
}

const ACTIVE_KEY = 'si';
const INACTIVE_KEY = 'no';

const PalancaForm: React.FC<IPalancaFormProps> = ({ palanca, onSave, onCancel }) => {
	const [nombre, setNombre] = React.useState<string>(palanca?.Nombre ?? '');
	const [descripcion, setDescripcion] = React.useState<string>(palanca?.Descripcion ?? '');
	const [activa, setActiva] = React.useState<boolean>(palanca ? palanca.Activa === true : true);
	const [submitted, setSubmitted] = React.useState<boolean>(false);
	const [isConfirmOpen, setIsConfirmOpen] = React.useState<boolean>(false);
	const [isSaving, setIsSaving] = React.useState<boolean>(false);
	const [saveFailed, setSaveFailed] = React.useState<boolean>(false);
	const [permisoDenegado, setPermisoDenegado] = React.useState<boolean>(false);

	const nombreError = submitted && nombre.trim() === '' ? strings.RequiredField : undefined;
	const descripcionError = submitted && descripcion.trim() === '' ? strings.RequiredField : undefined;

	const title = buildPanelTitle(
		palanca ? Utils.replaceAll(strings.PalancaFormEditTitle, '{0}', formatPalancaId(palanca.Id)) : strings.PalancaFormNewTitle,
		strings.PalancaFormNote
	);

	const requestSave = (): void => {
		setSubmitted(true);
		if (nombre.trim() !== '' && descripcion.trim() !== '') {
			setIsConfirmOpen(true);
		}
	};

	const save = async (): Promise<void> => {
		const toSave = new Palanca();
		toSave.Id = palanca?.Id;
		toSave.Nombre = nombre.trim();
		toSave.Descripcion = descripcion.trim();
		toSave.Activa = activa;
		setIsSaving(true);
		setSaveFailed(false);
		setPermisoDenegado(false);
		try {
			await onSave(toSave);
		}
		catch (error) {
			setPermisoDenegado(isPermisoDenegadoError(error));
			setSaveFailed(true);
			setIsSaving(false);
			setIsConfirmOpen(false);
		}
	};

	const onActivaChange = (value: string | string[]): void => {
		const key = Array.isArray(value) ? value[0] : value;
		setActiva(key === ACTIVE_KEY);
	};

	return (
		<Panel
			open
			className={styles.panel}
			title={title}
			onClose={onCancel}
			primaryAction={
				<Button variant="secondary" onClick={onCancel}>
					{strings.Cancel}
				</Button>
			}
			secondaryAction={
				<>{isSaving && <SpinnerCentrado saving />}<Button variant="primary" disabled={isSaving} onClick={requestSave}>
					{palanca ? strings.Save : strings.PalancaLoad}
				</Button></>
			}
		>
			<OcultarAlGuardar isSaving={isSaving}>
				<div className={styles.fields} style={{ gap: spacing.lg }}>
					{saveFailed && <MessageBar type="error" message={permisoDenegado ? strings.PermisoDenegado : strings.PalancaSaveError} />}
					<Input
						label={strings.PalancaFormName}
						placeholder={strings.PalancaFormNamePlaceholder}
						required
						value={nombre}
						onChange={(event) => setNombre(event.target.value)}
						errorMessage={nombreError}
					/>
					<Multiline
						className={styles.description}
						label={strings.PalancaFormDescription}
						placeholder={strings.PalancaFormDescriptionPlaceholder}
						required
						value={descripcion}
						onChange={(event) => setDescripcion(event.target.value)}
						errorMessage={descripcionError}
					/>
					<Dropdown
						label={strings.PalancaFormActive}
						required
						options={[
							{ key: ACTIVE_KEY, text: strings.Yes },
							{ key: INACTIVE_KEY, text: strings.No }
						]}
						value={activa ? ACTIVE_KEY : INACTIVE_KEY}
						onChange={onActivaChange}
					/>
				</div>
			</OcultarAlGuardar>
			{isConfirmOpen && (
				<ConfirmacionModal
					title={palanca ? strings.SaveChanges : strings.PalancaNew}
					message={Utils.replaceAll(palanca ? strings.PalancaConfirmEdit : strings.PalancaConfirmCreate, '{0}', nombre.trim())}
					isSaving={isSaving}
					onAccept={save}
					onCancel={() => setIsConfirmOpen(false)}
				/>
			)}
		</Panel>
	);
};

export default PalancaForm;
