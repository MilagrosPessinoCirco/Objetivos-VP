import * as React from 'react';
import { Link } from 'react-router-dom';

import * as strings from 'ObjetivosVpWebPartStrings';
import { getManualPath } from '../../ObjetivosVp/routes';
import { buscarEnManual } from '../manualUtils';
import styles from './ManualBuscador.module.scss';

export interface IManualBuscadorProps {
	inputRef: React.RefObject<HTMLInputElement>;
	onNavigate: (destino: string) => void;
}

const ManualBuscador: React.FC<IManualBuscadorProps> = ({ inputRef, onNavigate }) => {
	const raiz = React.useRef<HTMLDivElement>(null);
	const [consulta, setConsulta] = React.useState<string>('');
	const [abierto, setAbierto] = React.useState<boolean>(false);
	const [seleccionado, setSeleccionado] = React.useState<number>(-1);
	const resultados = React.useMemo(() => buscarEnManual(consulta), [consulta]);

	// Un clic fuera del buscador cierra la lista de resultados.
	React.useEffect(() => {
		const alHacerClic = (e: MouseEvent): void => {
			if (raiz.current && !raiz.current.contains(e.target as Node)) setAbierto(false);
		};
		document.addEventListener('click', alHacerClic);
		return () => document.removeEventListener('click', alHacerClic);
	}, []);

	// El resultado elegido con el teclado se mantiene a la vista.
	React.useEffect(() => {
		const items = raiz.current ? Array.prototype.slice.call(raiz.current.querySelectorAll('a[data-i]')) as HTMLElement[] : [];
		if (items[seleccionado]) items[seleccionado].scrollIntoView({ block: 'nearest' });
	}, [seleccionado]);

	const alEscribir = (valor: string): void => {
		setConsulta(valor);
		setSeleccionado(-1);
		setAbierto(valor.trim() !== '');
	};

	const alTeclear = (e: React.KeyboardEvent<HTMLInputElement>): void => {
		if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && resultados.length) {
			e.preventDefault();
			setSeleccionado((seleccionado + (e.key === 'ArrowDown' ? 1 : -1) + resultados.length) % resultados.length);
		} else if (e.key === 'Enter' && resultados.length) {
			onNavigate(resultados[Math.max(seleccionado, 0)].destino);
			setAbierto(false);
			e.currentTarget.blur();
		} else if (e.key === 'Escape') {
			setAbierto(false);
			e.currentTarget.blur();
		}
	};

	return (
		<div ref={raiz} className={styles.search}>
			<input
				ref={inputRef}
				className={styles.input}
				type="search"
				placeholder={strings.ManualSearchPlaceholder}
				autoComplete="off"
				aria-label={strings.ManualSearchLabel}
				value={consulta}
				onChange={(e) => alEscribir(e.target.value)}
				onFocus={() => { setSeleccionado(-1); setAbierto(consulta.trim() !== ''); }}
				onKeyDown={alTeclear}
			/>
			{abierto && (
				<div className={styles.results}>
					{resultados.length
						? resultados.map((r, i) => (
							<Link
								key={r.destino}
								to={getManualPath(r.destino)}
								data-i={i}
								className={`${styles.item} ${i === seleccionado ? styles.sel : ''}`}
								onClick={() => { setAbierto(false); setConsulta(''); }}
							>
								<small className={styles.chico}>{r.tituloPagina}</small>
								<b>{r.tituloSeccion}</b>
								<div className={styles.sn}>{r.snippet.map((p, j) => (p.marca ? <mark key={j} className={styles.mark}>{p.texto}</mark> : p.texto))}</div>
							</Link>
						))
						: (
							<div className={styles.item}>
								<b>{strings.ManualSearchNoResults}</b>
								<small className={styles.chico}>{strings.ManualSearchNoResultsHint}</small>
							</div>
						)}
				</div>
			)}
		</div>
	);
};

export default ManualBuscador;
