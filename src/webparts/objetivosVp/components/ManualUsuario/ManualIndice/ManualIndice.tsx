import * as React from 'react';
import { Link } from 'react-router-dom';

import * as strings from 'ObjetivosVpWebPartStrings';
import { getManualPath } from '../../ObjetivosVp/routes';
import { MANUAL_PAGINAS } from '../manualContent';
import { getSecciones } from '../manualUtils';
import type { IManualPagina } from '../manualTypes';
import styles from './ManualIndice.module.scss';

export interface IManualIndiceProps {
	paginaId?: string;
	seccionActiva?: string;
	abierto: boolean;
}

// Barra lateral: capitulos y anexos; el de la pagina actual se despliega con sus secciones.
const ManualIndice: React.FC<IManualIndiceProps> = ({ paginaId, seccionActiva, abierto }) => {
	const fila = (p: IManualPagina): React.ReactNode => {
		const actual = p.id === paginaId;
		const secciones = actual ? getSecciones(p) : [];
		return (
			<React.Fragment key={p.id}>
				<Link to={getManualPath(p.id)} className={`${styles.enlace} ${actual ? styles.on : ''}`}>{p.titulo}</Link>
				{secciones.length > 0 && (
					<div className={styles.sub}>
						{secciones.map((s) => (
							<Link key={s.id} to={getManualPath(`${p.id}/${s.id}`)} className={`${styles.enlace} ${styles.subEnlace} ${s.id === seccionActiva ? styles.on : ''}`}>{s.titulo}</Link>
						))}
					</div>
				)}
			</React.Fragment>
		);
	};

	return (
		<nav className={`${styles.side} ${abierto ? styles.abierto : ''}`} aria-label={strings.ManualChaptersGroup}>
			<Link to={getManualPath()} className={`${styles.enlace} ${paginaId ? '' : styles.on}`}>{strings.ManualHome}</Link>
			<div className={styles.grp}>{strings.ManualChaptersGroup}</div>
			{MANUAL_PAGINAS.filter((p) => !p.anexo).map(fila)}
			<div className={styles.grp}>{strings.ManualAnnexesGroup}</div>
			{MANUAL_PAGINAS.filter((p) => p.anexo).map(fila)}
		</nav>
	);
};

export default ManualIndice;
