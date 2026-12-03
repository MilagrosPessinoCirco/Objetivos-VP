import * as React from 'react';

import { Button } from '../../../../../core/ui/components';
import { BrandLogo, FigmaIcon, spacing } from '../../../../../core/ui/foundations';
import { Utils } from '../../../../../core/utils';
import * as strings from 'ObjetivosVpWebPartStrings';
import { MANUAL_PATH } from '../../ObjetivosVp/routes';
import styles from './HomeFooter.module.scss';

const BRAND_LOGO_HEIGHT: number = 19;

// Abre el manual en una pestaña nueva sobre la misma pagina de SharePoint (ruta del HashRouter).
// Conserva la query de la pagina (en desarrollo, los parametros de debug que cargan el bundle local).
// Utils.openInNewTab valida y sanitiza la URL y abre con noopener noreferrer.
const abrirManual = (): void => {
	Utils.openInNewTab(`${window.location.pathname}${window.location.search}#${MANUAL_PATH}`);
};

const HomeFooter: React.FC = () => {
	return (
		<div className={styles.footer} style={{ marginTop: spacing.lg }}>
			<BrandLogo name="plataformas365" alt={strings.BrandLogoAlt} height={BRAND_LOGO_HEIGHT} />
			<Button variant="secondary" iconRight={<FigmaIcon name="user" size="md" />} onClick={abrirManual}>
				{strings.UserManual}
			</Button>
		</div>
	);
};

export default HomeFooter;
