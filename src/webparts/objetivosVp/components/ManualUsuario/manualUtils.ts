import { escapeRegExp } from '@microsoft/sp-lodash-subset';

import { MANUAL_PAGINAS, MANUAL_ROLES } from './manualContent';
import type { IManualPagina, ManualBloque, ManualInline, ManualTexto } from './manualTypes';

// Tabla de la matriz de permisos: es la unica con filtro por rol.
export const MANUAL_MATRIZ_ID = 'matriz';
export const MANUAL_FILTRO_TODOS = 'Todos';
export const MANUAL_PAGINA_MATRIZ = 'a1';

const MAX_RESULTADOS = 12;
const LARGO_SNIPPET = 170;
const CONTEXTO_SNIPPET = 60;
const TOPE_OCURRENCIAS = 6;
const PESO_TITULO = 8;
const LARGO_MINIMO_TERMINO = 2;

export interface IManualSeccion {
	id: string;
	titulo: string;
}

export interface IManualSnippetParte {
	texto: string;
	marca: boolean;
}

export interface IManualResultado {
	destino: string;
	tituloPagina: string;
	tituloSeccion: string;
	snippet: IManualSnippetParte[];
}

interface IIndiceEntrada {
	pagina: IManualPagina;
	seccion?: IManualSeccion;
	texto: string;
	textoNorm: string;
	tituloNorm: string;
}

export const normalizar = (s: string): string => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export const textoPlano = (texto: ManualTexto): string => texto.map((x: ManualInline) => {
	if (typeof x === 'string') return x;
	if ('strong' in x) return textoPlano(x.strong);
	return textoPlano(x.children);
}).join('');

// Texto de un bloque tal como lo concatena el navegador (textContent) en el manual HTML:
// los items de una lista y las filas de una tabla quedan separados por un espacio; las celdas, los avisos y las preguntas, no.
const textoBloque = (b: ManualBloque): string => {
	switch (b.type) {
		case 'h2': case 'h3': return b.text;
		case 'p': return textoPlano(b.content);
		case 'ul': case 'steps': return b.items.map(textoPlano).join(' ');
		case 'figure': case 'rolevar': return '';
		case 'callout': return `${b.title}${b.paragraphs.map(textoPlano).join('')}`;
		case 'table': return `${b.head.join('')} ${b.rows.map((r) => r.map((c) => textoPlano(c.content)).join('')).join(' ')}`;
		case 'faq': return `${b.question}${b.answer.map(textoPlano).join('')}`;
	}
};

export const getPagina = (id: string | undefined): IManualPagina | undefined => MANUAL_PAGINAS.filter((p) => p.id === id)[0];

export const getSecciones = (pagina: IManualPagina): IManualSeccion[] =>
	pagina.bloques.reduce<IManualSeccion[]>((acc, b) => (b.type === 'h2' ? [...acc, { id: b.id, titulo: b.text }] : acc), []);

export const getColorRol = (rol: string): string => {
	const primera = rol.split(' ')[0];
	return MANUAL_ROLES.filter((r) => r.rol === primera)[0]?.color ?? 'var(--blue)';
};

// Una entrada por seccion (h2). El texto previo a la primera seccion genera una sola entrada de pagina,
// con el primer bloque que no sea el titulo, igual que el buscador del manual HTML.
const crearEntrada = (pagina: IManualPagina, seccion: IManualSeccion | undefined, texto: string): IIndiceEntrada => {
	const limpio = texto.replace(/\s+/g, ' ').trim();
	return { pagina, seccion, texto: limpio, textoNorm: normalizar(limpio), tituloNorm: normalizar(`${seccion ? seccion.titulo : pagina.titulo} ${pagina.titulo}`) };
};

const INDICE: IIndiceEntrada[] = MANUAL_PAGINAS.reduce<IIndiceEntrada[]>((indice, pagina) => {
	const entradas: IIndiceEntrada[] = [];
	let seccion: IManualSeccion | undefined;
	let partes: string[] = [];
	let hayEntradaDePagina = false;
	pagina.bloques.forEach((b) => {
		if (b.type === 'h2') {
			if (seccion) entradas.push(crearEntrada(pagina, seccion, partes.join(' ')));
			seccion = { id: b.id, titulo: b.text };
			partes = [];
		} else if (seccion) {
			partes.push(textoBloque(b));
		} else if (!hayEntradaDePagina) {
			hayEntradaDePagina = true;
			entradas.push(crearEntrada(pagina, undefined, textoBloque(b)));
		}
	});
	if (seccion) entradas.push(crearEntrada(pagina, seccion, partes.join(' ')));
	return [...indice, ...entradas];
}, []);

const contar = (texto: string, termino: string): number => texto.split(termino).length - 1;

const crearSnippet = (entrada: IIndiceEntrada, terminos: string[]): IManualSnippetParte[] => {
	const desde = Math.max(0, entrada.textoNorm.indexOf(terminos[0]) - CONTEXTO_SNIPPET);
	const crudo = entrada.texto.slice(desde, desde + LARGO_SNIPPET);
	const patron = new RegExp(`(${terminos.map(escapeRegExp).join('|')})`, 'ig');
	// split con grupo de captura: las posiciones impares son las coincidencias.
	const partes = crudo.split(patron).map((texto, i) => ({ texto, marca: i % 2 === 1 }));
	return [
		...(desde > 0 ? [{ texto: '…', marca: false }] : []),
		...partes.filter((p) => p.texto !== ''),
		{ texto: '…', marca: false }
	];
};

export const buscarEnManual = (consulta: string): IManualResultado[] => {
	const terminos = normalizar(consulta).split(/\s+/).filter((t) => t.length >= LARGO_MINIMO_TERMINO);
	if (!terminos.length) return [];
	return INDICE.reduce<{ entrada: IIndiceEntrada; puntaje: number }[]>((acc, entrada) => {
		let puntaje = 0;
		for (const t of terminos) {
			const enTexto = contar(entrada.textoNorm, t);
			const enTitulo = entrada.tituloNorm.indexOf(t) >= 0;
			if (!enTexto && !enTitulo) return acc;
			puntaje += Math.min(enTexto, TOPE_OCURRENCIAS) + (enTitulo ? PESO_TITULO : 0);
		}
		return [...acc, { entrada, puntaje }];
	}, [])
		.sort((a, b) => b.puntaje - a.puntaje)
		.slice(0, MAX_RESULTADOS)
		.map(({ entrada }) => ({
			destino: entrada.seccion ? `${entrada.pagina.id}/${entrada.seccion.id}` : entrada.pagina.id,
			tituloPagina: entrada.pagina.titulo,
			tituloSeccion: entrada.seccion ? entrada.seccion.titulo : entrada.pagina.titulo,
			snippet: crearSnippet(entrada, terminos)
		}));
};

// Preferencias del manual (tema y rol) en localStorage. Si el almacenamiento no esta disponible
// (navegacion privada, datos bloqueados) el manual funciona igual, sin recordar la eleccion.
export const leerPreferencia = (clave: string): string | undefined => {
	try {
		return window.localStorage.getItem(clave) ?? undefined;
	} catch {
		return undefined;
	}
};

export const guardarPreferencia = (clave: string, valor: string): void => {
	try {
		window.localStorage.setItem(clave, valor);
	} catch {
		return;
	}
};
