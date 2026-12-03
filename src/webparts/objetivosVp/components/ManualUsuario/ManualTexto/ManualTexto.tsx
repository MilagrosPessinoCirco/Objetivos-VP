import * as React from 'react';
import { Link } from 'react-router-dom';

import { getManualPath } from '../../ObjetivosVp/routes';
import type { ManualInline, ManualTexto as ManualTextoType } from '../manualTypes';
import styles from './ManualTexto.module.scss';

export interface IManualTextoProps {
	texto: ManualTextoType;
	// Se avisa al hacer clic en un enlace interno (el panel de rol lo usa para filtrar la matriz de permisos).
	onLinkClick?: (destino: string) => void;
}

const BADGE_CLASS = { rojo: styles.rojo, amarillo: styles.amarillo, verde: styles.verde };

// Texto en linea del manual: negrita, enlaces internos (navegacion de la SPA) y etiquetas de color.
const ManualTexto: React.FC<IManualTextoProps> = ({ texto, onLinkClick }) => {
	const renderInline = (x: ManualInline, i: number): React.ReactNode => {
		if (typeof x === 'string') return x;
		if ('strong' in x) return <strong key={i}>{x.strong.map(renderInline)}</strong>;
		if ('link' in x) return <Link key={i} className={styles.link} to={getManualPath(x.link)} onClick={() => onLinkClick?.(x.link)}>{x.children.map(renderInline)}</Link>;
		return <span key={i} className={`${styles.badge} ${BADGE_CLASS[x.badge]}`}>{x.children.map(renderInline)}</span>;
	};
	return <>{texto.map(renderInline)}</>;
};

export default ManualTexto;
