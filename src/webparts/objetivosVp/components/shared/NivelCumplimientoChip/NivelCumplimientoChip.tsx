import * as React from 'react';

import { Chip } from '../../../../../core/ui/patterns';
import { EstadoResultadoClave, getEstadoResultadoClaveChip, getEstadoResultadoClaveLabel } from '../../Iniciativa/resultadoClaveUtils';

export interface INivelCumplimientoChipProps {
	estado: EstadoResultadoClave;
}

const NivelCumplimientoChip: React.FC<INivelCumplimientoChipProps> = ({ estado }) => {
	const chip = getEstadoResultadoClaveChip(estado);
	return <Chip size="small" clickable={false} color={chip.color} style={chip.style} label={getEstadoResultadoClaveLabel(estado)} />;
};

export default NivelCumplimientoChip;
