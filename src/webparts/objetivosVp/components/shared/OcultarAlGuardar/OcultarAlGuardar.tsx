import * as React from 'react';
import type { CSSProperties } from 'react';

export interface IOcultarAlGuardarProps {
	isSaving: boolean;
}

const VISIBLE_STYLE: CSSProperties = { display: 'contents' };
const HIDDEN_STYLE: CSSProperties = { display: 'contents', visibility: 'hidden' };

const OcultarAlGuardar: React.FC<IOcultarAlGuardarProps> = ({ isSaving, children }) => (
	<div style={isSaving ? HIDDEN_STYLE : VISIBLE_STYLE}>{children}</div>
);

export default OcultarAlGuardar;
