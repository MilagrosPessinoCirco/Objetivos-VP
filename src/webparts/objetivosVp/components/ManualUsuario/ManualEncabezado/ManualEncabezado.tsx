import * as React from 'react';
import { Link } from 'react-router-dom';

import { getBrandLogoSource } from '../../../../../core/ui/foundations';
import * as strings from 'ObjetivosVpWebPartStrings';
import { getManualPath } from '../../ObjetivosVp/routes';
import ManualBuscador from '../ManualBuscador/ManualBuscador';
import styles from './ManualEncabezado.module.scss';

export interface IManualEncabezadoProps {
	progresoRef: React.RefObject<HTMLDivElement>;
	buscadorRef: React.RefObject<HTMLInputElement>;
	onNavigate: (destino: string) => void;
	onVolver: () => void;
	onAlternarMenu: () => void;
	onAlternarTema: () => void;
}

const ManualEncabezado: React.FC<IManualEncabezadoProps> = ({ progresoRef, buscadorRef, onNavigate, onVolver, onAlternarMenu, onAlternarTema }) => (
	<header className={styles.top}>
		<div ref={progresoRef} className={styles.progreso} />
		<button type="button" className={`${styles.icon} ${styles.menuBtn}`} aria-label={strings.ManualOpenMenu} onClick={onAlternarMenu}>☰</button>
		<button type="button" className={styles.icon} aria-label={strings.Back} title={strings.Back} onClick={onVolver}>←</button>
		<Link to={getManualPath()} className={styles.brand} aria-label={strings.ManualHomeLink}>
			<span className={styles.brandlogos}>
				<img className={styles.ypf} src={getBrandLogoSource('ypfWhite')} alt="YPF" />
				<img className={styles.p365} src={getBrandLogoSource('plataformas365')} alt={strings.BrandLogoAlt} />
			</span>
			<span className={styles.bdiv} aria-hidden="true" />
			<span className={styles.bt}><b className={styles.btTitulo}>{strings.HomeTitle}</b><small className={styles.btSub}>{strings.UserManual}</small></span>
		</Link>
		<ManualBuscador inputRef={buscadorRef} onNavigate={onNavigate} />
		<button type="button" className={styles.icon} aria-label={strings.ManualToggleTheme} onClick={onAlternarTema}>
			<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
				<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2" />
				<path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
			</svg>
		</button>
	</header>
);

export default ManualEncabezado;
