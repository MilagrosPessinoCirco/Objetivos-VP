// Texto en linea: texto plano, negrita, enlace a otra pagina o seccion del manual ("c10" o "c10/c10-s2") y etiqueta de color.
export type ManualBadge = 'rojo' | 'amarillo' | 'verde';
export type ManualInline = string | { strong: ManualInline[] } | { link: string; children: ManualInline[] } | { badge: ManualBadge; children: ManualInline[] };
export type ManualTexto = ManualInline[];

export type ManualCalloutKind = 'nota' | 'tip' | 'importante' | 'rol' | 'pendiente';

export interface IManualFigura {
	img: string;
	alt: string;
}

export interface IManualCelda {
	content: ManualTexto;
	tone?: 'si' | 'no';
}

export type ManualBloque =
	| { type: 'h2'; id: string; text: string }
	| { type: 'h3'; text: string }
	| { type: 'p'; content: ManualTexto }
	| { type: 'ul'; items: ManualTexto[] }
	| { type: 'steps'; items: ManualTexto[] }
	| ({ type: 'figure' } & IManualFigura)
	| { type: 'rolevar'; variants: (IManualFigura & { rol: string })[] }
	| { type: 'callout'; kind: ManualCalloutKind; title: string; paragraphs: ManualTexto[] }
	| { type: 'table'; id?: string; head: string[]; rows: IManualCelda[][] }
	| { type: 'faq'; question: string; answer: ManualTexto[] };

export interface IManualPagina {
	id: string;
	titulo: string;
	anexo: boolean;
	bloques: ManualBloque[];
}

// color: hex propio del manual (borde de la tarjeta del rol y de sus botones de captura).
export interface IManualRol {
	rol: string;
	color: string;
	resumen: string;
	descripcion: string;
	capitulos: string[];
}

export interface IManualEtapa {
	titulo: string;
	capitulo: string;
	quien: string;
	color: string;
	roles: string[];
}
