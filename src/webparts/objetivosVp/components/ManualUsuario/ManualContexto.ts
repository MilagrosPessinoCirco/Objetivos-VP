import * as React from 'react';

export interface IManualZoom {
	src: string;
	alt: string;
}

// Estado compartido por todo el manual: rol elegido (variante de las capturas), filtro de la matriz y ampliacion de capturas.
export interface IManualContexto {
	roles: string[];
	rolVariante?: string;
	setRolVariante: (rol: string) => void;
	filtroMatriz: string;
	setFiltroMatriz: (rol: string) => void;
	abrirZoom: (zoom: IManualZoom) => void;
}

export const ManualContexto = React.createContext<IManualContexto | undefined>(undefined);

export const useManual = (): IManualContexto => {
	const contexto = React.useContext(ManualContexto);
	if (!contexto) {
		throw new Error('useManual solo puede usarse dentro de ManualUsuario.');
	}
	return contexto;
};
