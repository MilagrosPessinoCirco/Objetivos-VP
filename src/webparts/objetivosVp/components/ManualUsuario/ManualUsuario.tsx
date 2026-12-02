import * as React from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import * as strings from 'ObjetivosVpWebPartStrings';
import { getManualPath, HOME_PATH } from '../ObjetivosVp/routes';
import ManualCapitulo from './ManualCapitulo/ManualCapitulo';
import ManualEncabezado from './ManualEncabezado/ManualEncabezado';
import ManualIndice from './ManualIndice/ManualIndice';
import ManualInicio from './ManualInicio/ManualInicio';
import { ManualContexto } from './ManualContexto';
import type { IManualContexto, IManualZoom } from './ManualContexto';
import { MANUAL_ROLES } from './manualContent';
import { getPagina, guardarPreferencia, leerPreferencia, MANUAL_FILTRO_TODOS } from './manualUtils';
import styles from './ManualUsuario.module.scss';

type Tema = 'light' | 'dark';

const CLAVE_TEMA = 'ovp-theme';
const CLAVE_ROL = 'ovp-rol';
const ROLES = MANUAL_ROLES.map((r) => r.rol);
// Distancia al borde superior a partir de la cual una seccion se considera "la que se esta leyendo".
const UMBRAL_SECCION = 140;
const DURACION_DESTELLO = 1600;

const leerTema = (): Tema | undefined => {
	const guardado = leerPreferencia(CLAVE_TEMA);
	return guardado === 'light' || guardado === 'dark' ? guardado : undefined;
};

const getSecciones = (contenido: HTMLElement | null): HTMLElement[] =>
	contenido ? Array.prototype.slice.call(contenido.querySelectorAll('[data-seccion]')) as HTMLElement[] : [];

// Manual de usuario: /manual-de-usuario (inicio), /manual-de-usuario/<pagina> y /manual-de-usuario/<pagina>/<seccion>.
// Es la unica pantalla con estilo propio (el CSS del manual HTML): no usa los componentes del Design System.
const ManualUsuario: React.FC = () => {
	const navigate = useNavigate();
	const [paginaId, seccionId] = (useParams()['*'] ?? '').split('/');
	const pagina = getPagina(paginaId);
	const raizRef = React.useRef<HTMLDivElement>(null);
	const contenidoRef = React.useRef<HTMLElement>(null);
	const progresoRef = React.useRef<HTMLDivElement>(null);
	const buscadorRef = React.useRef<HTMLInputElement>(null);

	const [tema, setTema] = React.useState<Tema | undefined>(leerTema);
	// Rol elegido en las capturas: se aplica a todas las variantes del manual y se recuerda.
	const [rolVariante, setRolVariante] = React.useState<string | undefined>(() => leerPreferencia(CLAVE_ROL));
	// Rol elegido en la portada (resalta la tarjeta y atenua las etapas en las que ese rol no actua).
	const [rolInicio, setRolInicio] = React.useState<string | undefined>(undefined);
	const [filtroMatriz, setFiltroMatriz] = React.useState<string>(MANUAL_FILTRO_TODOS);
	const [menuAbierto, setMenuAbierto] = React.useState<boolean>(false);
	const [zoom, setZoom] = React.useState<IManualZoom | undefined>(undefined);
	const [seccionActiva, setSeccionActiva] = React.useState<string | undefined>(undefined);

	const irA = (destino?: string): void => navigate(getManualPath(destino));

	// Alto que ocupa, por encima del manual, el marco de la pagina (en SharePoint, la barra superior): 100vh lo incluye
	// y la barra lateral y el menu movil lo descuentan con --sp. Fuera de SharePoint vale 0.
	const medirMarco = React.useCallback((): void => {
		const raiz = raizRef.current;
		const encabezado = raiz?.firstElementChild;
		if (raiz && encabezado) raiz.style.setProperty('--sp', `${Math.max(0, Math.round(encabezado.getBoundingClientRect().top))}px`);
	}, []);

	const actualizarLectura = React.useCallback((evento?: Event): void => {
		const raiz = raizRef.current;
		if (!raiz) return;
		medirMarco();
		if (evento) {
			// El scroll puede estar en la ventana o en un contenedor de SharePoint: solo cuenta el que contiene al manual.
			const objetivo = evento.target;
			const esDocumento = objetivo === document;
			if (!esDocumento && !(objetivo instanceof Element && objetivo.contains(raiz))) return;
			const el = esDocumento ? (document.scrollingElement ?? document.documentElement) : objetivo as Element;
			if (progresoRef.current) {
				progresoRef.current.style.width = `${(el.scrollTop / (el.scrollHeight - el.clientHeight || 1)) * 100}%`;
			}
		}
		let actual: string | undefined;
		getSecciones(contenidoRef.current).forEach((titulo) => {
			if (titulo.getBoundingClientRect().top < UMBRAL_SECCION) actual = titulo.getAttribute('data-seccion') ?? undefined;
		});
		setSeccionActiva(actual);
	}, [medirMarco]);

	// Sincroniza con el navegador: atajo Ctrl + K, Esc para cerrar la captura ampliada y scroll (progreso y seccion activa).
	React.useEffect(() => {
		const alScrollear = (e: Event): void => actualizarLectura(e);
		const alTeclear = (e: KeyboardEvent): void => {
			if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
				e.preventDefault();
				buscadorRef.current?.focus();
				buscadorRef.current?.select();
			}
			if (e.key === 'Escape') setZoom(undefined);
		};
		document.addEventListener('scroll', alScrollear, { capture: true, passive: true });
		document.addEventListener('keydown', alTeclear);
		window.addEventListener('resize', medirMarco);
		return () => {
			document.removeEventListener('scroll', alScrollear, true);
			document.removeEventListener('keydown', alTeclear);
			window.removeEventListener('resize', medirMarco);
		};
	}, [actualizarLectura, medirMarco]);

	// Titulo de la pestaña segun la pagina del manual.
	React.useEffect(() => {
		const anterior = document.title;
		document.title = `${pagina ? `${pagina.titulo} — ` : ''}${strings.UserManual} — ${strings.HomeTitle}`;
		return () => { document.title = anterior; };
	}, [pagina]);

	// Al cambiar de pagina o de seccion: cierra el menu movil, desplaza al titulo y lo destaca un instante.
	React.useEffect(() => {
		setMenuAbierto(false);
		const destino = getSecciones(contenidoRef.current).filter((t) => t.getAttribute('data-seccion') === seccionId)[0];
		if (destino) {
			destino.scrollIntoView({ behavior: 'smooth', block: 'start' });
			destino.animate([{ backgroundColor: '#ffe38a66' }, { backgroundColor: 'transparent' }], { duration: DURACION_DESTELLO });
		} else {
			raizRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		}
		contenidoRef.current?.focus({ preventScroll: true });
		actualizarLectura();
	}, [paginaId, seccionId, actualizarLectura]);

	const alternarTema = (): void => {
		const oscuro = tema ? tema === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
		const siguiente: Tema = oscuro ? 'light' : 'dark';
		setTema(siguiente);
		guardarPreferencia(CLAVE_TEMA, siguiente);
	};

	const contexto: IManualContexto = {
		roles: ROLES,
		rolVariante,
		setRolVariante: (rol) => { setRolVariante(rol); guardarPreferencia(CLAVE_ROL, rol); },
		filtroMatriz,
		setFiltroMatriz,
		abrirZoom: setZoom
	};

	return (
		<ManualContexto.Provider value={contexto}>
			<div ref={raizRef} className={styles.manual} data-theme={tema}>
				<ManualEncabezado
					progresoRef={progresoRef}
					buscadorRef={buscadorRef}
					onNavigate={irA}
					onVolver={() => navigate(HOME_PATH)}
					onAlternarMenu={() => setMenuAbierto(!menuAbierto)}
					onAlternarTema={alternarTema}
				/>
				<div className={styles.layout}>
					<ManualIndice paginaId={pagina?.id} seccionActiva={seccionActiva} abierto={menuAbierto} />
					{menuAbierto && <div className={styles.scrim} onClick={() => setMenuAbierto(false)} />}
					<main ref={contenidoRef} className={styles.main} tabIndex={-1}>
						{pagina
							? <ManualCapitulo pagina={pagina} />
							: <ManualInicio rol={rolInicio} onRolChange={setRolInicio} onVerMatriz={setFiltroMatriz} />}
					</main>
				</div>
				{zoom && (
					<div className={styles.lightbox} role="dialog" aria-label={zoom.alt} onClick={() => setZoom(undefined)}>
						<button type="button" className={styles.cerrar} aria-label={strings.ManualClose} onClick={() => setZoom(undefined)}>✕</button>
						<img className={styles.lightboxImagen} src={zoom.src} alt={zoom.alt} />
						<p className={styles.lightboxTexto}>{zoom.alt}</p>
					</div>
				)}
			</div>
		</ManualContexto.Provider>
	);
};

export default ManualUsuario;
