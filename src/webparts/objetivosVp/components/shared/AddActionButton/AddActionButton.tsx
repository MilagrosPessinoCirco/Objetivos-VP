import * as React from 'react';
import type { CSSProperties } from 'react';

import { Button, Tooltip } from '../../../../../core/ui/components';
import { FigmaIcon } from '../../../../../core/ui/foundations';
import { getColorStep } from '../getColorStep';
import styles from './AddActionButton.module.scss';

export interface IAddActionButtonProps {
	label: string;
	onClick: () => void;
}

const ADD_BUTTON_STYLE: CSSProperties = {
	width: 22,
	minWidth: 22,
	height: 22,
	minHeight: 22,
	padding: 0,
	borderRadius: '50%',
	backgroundColor: getColorStep('Primary', '500').value,
	borderColor: getColorStep('Primary', '500').value
};

const AddActionButton: React.FC<IAddActionButtonProps> = ({ label, onClick }) => (
	<Tooltip content={label}>
		<Button
			iconOnly
			circular
			variant="primary"
			style={ADD_BUTTON_STYLE}
			iconLeft={<FigmaIcon name="add" size="sm" className={styles.boldWhiteIcon} />}
			aria-label={label}
			onClick={onClick}
		/>
	</Tooltip>
);

export default AddActionButton;
