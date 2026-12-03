import * as React from 'react';
import { Link } from 'react-router-dom';

import { Utils } from '../../../../../core/utils';
import * as strings from 'ObjetivosVpWebPartStrings';
import { getManualPath } from '../../ObjetivosVp/routes';
import ManualTexto from '../ManualTexto/ManualTexto';
import { MANUAL_ACCESOS, MANUAL_ETAPAS, MANUAL_FECHA, MANUAL_INICIO, MANUAL_ROLES, MANUAL_VERSION } from '../manualContent';
import { getPagina, MANUAL_PAGINA_MATRIZ } from '../manualUtils';
import styles from './ManualInicio.module.scss';

export interface IManualInicioProps {
	rol?: string;
	onRolChange: (rol: string | undefined) => void;
	// Se llama al elegir "matriz de permisos" desde el panel del rol: la matriz se abre filtrada por ese rol.
	onVerMatriz: (rol: string) => void;
}

// Las paginas de capitulo se identifican como "c<numero>".
const capituloId = (numero: string): string => `c${numero}`;

const ManualInicio: React.FC<IManualInicioProps> = ({ rol, onRolChange, onVerMatriz }) => {
	const elegido = MANUAL_ROLES.filter((r) => r.rol === rol)[0];

	return (
		<section className={styles.page}>
			<div className={styles.hero}>
				<p className={styles.kicker}>{MANUAL_INICIO.kicker}</p>
				<h1 className={styles.heroTitulo}>{MANUAL_INICIO.titulo}</h1>
				<p className={styles.lead}>{MANUAL_INICIO.bajada}</p>
			</div>

			<h2 className={styles.hh}>{MANUAL_INICIO.tituloRoles}</h2>
			<div className={styles.roles}>
				{MANUAL_ROLES.map((r) => (
					<button
						key={r.rol}
						type="button"
						className={styles.role}
						style={{ borderTop: `4px solid ${r.color}` }}
						aria-pressed={r.rol === rol}
						onClick={() => onRolChange(r.rol === rol ? undefined : r.rol)}
					>
						<b className={styles.roleNombre}>{r.rol}</b>
						<span className={styles.roleResumen}>{r.resumen}</span>
					</button>
				))}
			</div>
			{elegido && (
				<div className={styles.rolepanel}>
					<h3 className={styles.rolepanelTitulo}>{elegido.rol}</h3>
					<p className={styles.p}>{elegido.descripcion}</p>
					<div className={styles.mini}>{strings.ManualYourChapters}</div>
					<div className={styles.acts}>
						{elegido.capitulos.map((n) => <Link key={n} className={styles.act} to={getManualPath(capituloId(n))}>{getPagina(capituloId(n))?.titulo}</Link>)}
					</div>
					<p className={`${styles.p} ${styles.mini}`}>
						<ManualTexto texto={MANUAL_INICIO.pieRol} onLinkClick={(destino) => { if (destino === MANUAL_PAGINA_MATRIZ) onVerMatriz(elegido.rol); }} />
					</p>
				</div>
			)}

			<h2 className={styles.hh}>{MANUAL_INICIO.tituloEtapas}</h2>
			<p className={styles.muted}>{MANUAL_INICIO.notaEtapas}</p>
			<ol className={styles.stages}>
				{MANUAL_ETAPAS.map((e) => (
					<li key={e.capitulo} className={styles.etapa}>
						<Link
							to={getManualPath(capituloId(e.capitulo))}
							className={`${styles.etapaLink} ${rol && e.roles.indexOf(rol) < 0 ? styles.dim : ''}`}
							style={{ '--c': e.color } as React.CSSProperties}
						>
							<b className={styles.etapaTitulo}>{e.titulo}</b>
							<small className={styles.etapaQuien}>{e.quien}</small>
						</Link>
					</li>
				))}
			</ol>

			<h2 className={styles.hh}>{MANUAL_INICIO.tituloAccesos}</h2>
			<div className={styles.quick}>
				{MANUAL_ACCESOS.map((a) => (
					<Link key={a.destino} to={getManualPath(a.destino)} className={styles.acceso}>
						<b>{a.titulo}</b><small className={styles.accesoDescripcion}>{a.descripcion}</small>
					</Link>
				))}
			</div>
			<p className={styles.foot}>{Utils.replaceAll(Utils.replaceAll(strings.ManualVersion, '{0}', MANUAL_VERSION), '{1}', MANUAL_FECHA)} · {MANUAL_INICIO.pie}</p>
		</section>
	);
};

export default ManualInicio;
