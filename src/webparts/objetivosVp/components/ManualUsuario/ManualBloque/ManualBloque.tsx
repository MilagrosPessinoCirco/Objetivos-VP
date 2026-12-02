import * as React from 'react';
import { Link } from 'react-router-dom';

import * as strings from 'ObjetivosVpWebPartStrings';
import { getManualPath } from '../../ObjetivosVp/routes';
import ManualFigura, { ManualVariantes } from '../ManualFigura/ManualFigura';
import ManualTabla from '../ManualTabla/ManualTabla';
import ManualTexto from '../ManualTexto/ManualTexto';
import { MANUAL_MATRIZ_ID } from '../manualUtils';
import type { ManualBloque as ManualBloqueType, ManualCalloutKind } from '../manualTypes';
import styles from './ManualBloque.module.scss';

export interface IManualBloqueProps {
	bloque: ManualBloqueType;
	paginaId: string;
}

// La nota es el aviso base: no lleva clase propia.
const AVISO_CLASS: Record<ManualCalloutKind, string> = { nota: '', tip: styles.tip, importante: styles.importante, rol: styles.rol, pendiente: styles.pendiente };

const ManualBloque: React.FC<IManualBloqueProps> = ({ bloque, paginaId }) => {
	switch (bloque.type) {
		// data-seccion permite desplazarse a la seccion sin ids globales (puede haber varias instancias del web part).
		case 'h2':
			return (
				<h2 className={styles.h2} data-seccion={bloque.id}>
					<Link className={styles.anchor} to={getManualPath(`${paginaId}/${bloque.id}`)} aria-label={strings.ManualSectionLink}>#</Link>
					{bloque.text}
				</h2>
			);
		case 'h3': return <h3 className={styles.h3}>{bloque.text}</h3>;
		case 'p': return <p className={styles.p}><ManualTexto texto={bloque.content} /></p>;
		case 'ul': return <ul className={styles.ul}>{bloque.items.map((item, i) => <li key={i} className={styles.li}><ManualTexto texto={item} /></li>)}</ul>;
		case 'steps': return <ol className={styles.steps}>{bloque.items.map((item, i) => <li key={i} className={styles.paso}><ManualTexto texto={item} /></li>)}</ol>;
		case 'figure': return <ManualFigura figura={bloque} />;
		case 'rolevar': return <ManualVariantes variantes={bloque.variants} />;
		case 'callout':
			return (
				<aside className={`${styles.callout} ${AVISO_CLASS[bloque.kind]}`}>
					<div className={styles.ct}>{bloque.title}</div>
					{bloque.paragraphs.map((p, i) => <p key={i} className={styles.calloutP}><ManualTexto texto={p} /></p>)}
				</aside>
			);
		case 'table': return <ManualTabla head={bloque.head} rows={bloque.rows} conFiltroDeRol={bloque.id === MANUAL_MATRIZ_ID} />;
		case 'faq':
			return (
				<details className={styles.faq}>
					<summary className={styles.summary}>{bloque.question}</summary>
					<div className={styles.respuesta}>{bloque.answer.map((p, i) => <p key={i} className={styles.p}><ManualTexto texto={p} /></p>)}</div>
				</details>
			);
	}
};

export default ManualBloque;
