import * as React from 'react';

import { Spinner } from '../../../../../core/ui/patterns';
import * as strings from 'ObjetivosVpWebPartStrings';
import styles from './SpinnerCentrado.module.scss';

export interface ISpinnerCentradoProps {
	saving?: boolean;
}

const SpinnerCentrado: React.FC<ISpinnerCentradoProps> = ({ saving }) => (
	<Spinner text={saving ? strings.Saving : strings.Loading} className={styles.centrado} />
);

export default SpinnerCentrado;
