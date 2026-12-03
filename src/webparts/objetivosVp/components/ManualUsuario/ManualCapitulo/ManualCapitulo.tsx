import * as React from 'react';
import { Link } from 'react-router-dom';

import * as strings from 'ObjetivosVpWebPartStrings';
import { getManualPath } from '../../ObjetivosVp/routes';
import ManualBloque from '../ManualBloque/ManualBloque';
import { MANUAL_PAGINAS } from '../manualContent';
import type { IManualPagina } from '../manualTypes';
import styles from './ManualCapitulo.module.scss';

export interface IManualCapituloProps {
	pagina: IManualPagina;
}

const ManualCapitulo: React.FC<IManualCapituloProps> = ({ pagina }) => {
	const indice = MANUAL_PAGINAS.indexOf(pagina);
	const anterior = MANUAL_PAGINAS[indice - 1];
	const siguiente = MANUAL_PAGINAS[indice + 1];

	return (
		<section className={styles.page}>
			<h1 className={styles.h1}>{pagina.titulo}</h1>
			{pagina.bloques.map((bloque, i) => <ManualBloque key={`${pagina.id}-${i}`} bloque={bloque} paginaId={pagina.id} />)}
			<nav className={styles.pn}>
				{anterior
					? <Link to={getManualPath(anterior.id)} className={styles.enlace}><small className={styles.rotulo}>{strings.ManualPrevious}</small>{anterior.titulo}</Link>
					: <span />}
				{siguiente && <Link to={getManualPath(siguiente.id)} className={`${styles.enlace} ${styles.next}`}><small className={styles.rotulo}>{strings.ManualNext}</small>{siguiente.titulo}</Link>}
			</nav>
		</section>
	);
};

export default ManualCapitulo;
