import * as React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { Button, Tooltip } from '../../../../../../core/ui/components';
import { MessageBar } from '../../../../../../core/ui/patterns';
import { FigmaIcon } from '../../../../../../core/ui/foundations';
import { Iniciativa, Objetivo, ResultadoClave } from '../../../../../../core/entities';
import { Utils } from '../../../../../../core/utils';
import * as strings from 'ObjetivosVpWebPartStrings';
import { getIniciativaPath } from '../../../ObjetivosVp/routes';
import { ICON_BUTTON_STYLE } from '../../../shared/iconButtonStyle';
import SectionBand from '../../../shared/SectionBand/SectionBand';
import IniciativaFormPanel from '../../../Iniciativa/IniciativaForm/IniciativaFormPanel';
import IniciativasTable from '../../../Iniciativa/IniciativasTable/IniciativasTable';
import SpinnerCentrado from '../../../shared/SpinnerCentrado/SpinnerCentrado';

export interface IObjetivoIniciativasProps {
	objetivo: Objetivo;
	iniciativas: Iniciativa[];
	resultados: ResultadoClave[];
	ready: boolean;
	error: boolean;
	canCreate: boolean;
	canLoadResultadosClave: boolean;
	canViewPesos?: boolean;
	isFormOpen: boolean;
	onFormOpenChange: (open: boolean) => void;
	onCreated: (iniciativa: Iniciativa) => void;
	onReload: () => void;
}

const ObjetivoIniciativas: React.FC<IObjetivoIniciativasProps> = ({
	objetivo,
	iniciativas,
	resultados,
	ready,
	error,
	canCreate,
	canLoadResultadosClave,
	canViewPesos,
	isFormOpen,
	onFormOpenChange,
	onCreated,
	onReload
}) => {
	const navigate = useNavigate();
	const location = useLocation();

	const delObjetivo = iniciativas.filter((iniciativa) => iniciativa.Objetivo?.Id === objetivo.Id);

	const onSaved = (iniciativa: Iniciativa): void => {
		onFormOpenChange(false);
		onReload();
		onCreated(iniciativa);
	};

	const addAction = canCreate && (
		<Tooltip content={strings.IniciativaAddTooltip}>
			<Button
				iconOnly
				variant="secondary"
				size="small"
				style={ICON_BUTTON_STYLE}
				iconLeft={<FigmaIcon name="addPrimary" />}
				aria-label={strings.IniciativaAddTooltip}
				onClick={() => onFormOpenChange(true)}
			/>
		</Tooltip>
	);

	return (
		<>
			<SectionBand title={Utils.replaceAll(strings.ObjetivoInitiativesSection, '{0}', String(delObjetivo.length))} action={addAction} collapsible>
				{error && <MessageBar type="error" message={strings.IniciativasLoadError} />}
				{!error && !ready && <SpinnerCentrado />}
				{!error && ready && (
					<IniciativasTable
						iniciativas={delObjetivo}
						resultados={resultados}
						variant="objetivo"
						objetivo={objetivo}
						canViewPesos={canViewPesos}
						emptyText={strings.ObjetivoInitiativesEmpty}
						onView={(id) => navigate(getIniciativaPath(id), { state: { from: location.pathname } })}
					/>
				)}
			</SectionBand>
			{isFormOpen && (
				<IniciativaFormPanel
					initialObjetivoId={objetivo.Id}
					canLoadResultadosClave={canLoadResultadosClave}
					onSaved={onSaved}
					onCancel={() => onFormOpenChange(false)}
				/>
			)}
		</>
	);
};

export default ObjetivoIniciativas;
