import type { CSSProperties } from 'react';

import { typography } from '../../../../core/ui/foundations';
import { getColorStep } from './getColorStep';

const CREATE_CHILD_COLOR = getColorStep('Tertiary', '900').value;

export const CREATE_CHILD_BUTTON_STYLE: CSSProperties = { fontWeight: typography.weight.bold, backgroundColor: CREATE_CHILD_COLOR, borderColor: CREATE_CHILD_COLOR };
