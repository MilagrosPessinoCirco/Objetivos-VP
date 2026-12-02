import * as React from 'react';

import * as strings from 'ObjetivosVpWebPartStrings';
import { useManual } from '../ManualContexto';
import { MANUAL_IMAGES } from '../manualImages';
import { getColorRol } from '../manualUtils';
import type { IManualFigura } from '../manualTypes';
import styles from './ManualFigura.module.scss';

export interface IManualFiguraProps {
	figura: IManualFigura;
	// Dentro de una variante por rol, la figura no lleva margen propio (lo da el contenedor).
	enVariante?: boolean;
}

const ManualFigura: React.FC<IManualFiguraProps> = ({ figura, enVariante }) => {
	const { abrirZoom } = useManual();
	const src = MANUAL_IMAGES[figura.img];
	const ampliar = (): void => abrirZoom({ src, alt: figura.alt });

	return (
		<figure className={`${styles.figura} ${enVariante ? styles.enVariante : ''}`}>
			<img
				className={styles.imagen}
				src={src}
				alt={figura.alt}
				loading="lazy"
				decoding="async"
				tabIndex={0}
				onClick={ampliar}
				onKeyDown={(e) => { if (e.key === 'Enter') ampliar(); }}
			/>
			<figcaption className={styles.epigrafe}>{figura.alt}</figcaption>
		</figure>
	);
};

export interface IManualVariantesProps {
	variantes: (IManualFigura & { rol: string })[];
}

// Las mismas pantallas segun el rol: una barra de botones elige la variante que se ve en todo el manual.
export const ManualVariantes: React.FC<IManualVariantesProps> = ({ variantes }) => {
	const { rolVariante, setRolVariante } = useManual();
	const activa = variantes.filter((v) => v.rol === rolVariante)[0] ?? variantes[0];

	return (
		<div className={styles.variantes}>
			<div className={styles.rvtabs}>
				<span>{strings.ManualRoleVariant}</span>
				{variantes.map((v) => (
					<button
						key={v.rol}
						type="button"
						className={styles.rvbtn}
						style={{ '--rc': getColorRol(v.rol) } as React.CSSProperties}
						aria-pressed={v.rol === activa.rol}
						onClick={() => setRolVariante(v.rol)}
					>
						{v.rol}
					</button>
				))}
			</div>
			<ManualFigura figura={activa} enVariante />
		</div>
	);
};

export default ManualFigura;
