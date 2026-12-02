import { PresupuestoRegla } from '../../../../core/api/PresupuestoTarea/presupuestoReglas';
import type { IDesglosePresupuesto, IPresupuestoTarea } from '../../../../core/api/PresupuestoTarea/presupuestoReglas';
import * as strings from 'ObjetivosVpWebPartStrings';
import { getColorStep } from '../shared/getColorStep';

export type PresupuestoRow = {
	key: string;
	ceco: string;
	aporte: number;
	ejecutado: number;
};

const CENTAVOS_POR_UNIDAD = 100;
const DECIMALES = 2;
const MILES_PATTERN = /\B(?=(\d{3})+(?!\d))/g;
const MILES_SEPARATOR = '.';
const DECIMAL_SEPARATOR = ',';
const NEGATIVE_SIGN = '-';

export const SALDO_NEGATIVO_COLOR = getColorStep('Red', '600').value;

export const formatMonto = (valor: number | undefined): string => {
	const centavos = Math.round(Math.abs(valor ?? 0) * CENTAVOS_POR_UNIDAD);
	const entero = Math.floor(centavos / CENTAVOS_POR_UNIDAD);
	const decimales = String(centavos % CENTAVOS_POR_UNIDAD).padStart(DECIMALES, '0');
	const signo = (valor ?? 0) < 0 && centavos > 0 ? NEGATIVE_SIGN : '';
	return `${strings.PresupuestoMoneda} ${signo}${String(entero).replace(MILES_PATTERN, MILES_SEPARATOR)}${DECIMAL_SEPARATOR}${decimales}`;
};

export const buildCecoRows = (presupuesto: IPresupuestoTarea): PresupuestoRow[] =>
	presupuesto.cecos.map((item) => ({
		key: String(item.item.Id),
		ceco: item.item.CECO ?? '',
		aporte: item.aporte,
		ejecutado: item.ejecutado
	}));

export const buildDesgloseRows = (desglose: IDesglosePresupuesto[]): PresupuestoRow[] =>
	desglose.map((item) => ({ key: item.ceco, ceco: item.ceco, aporte: item.aporte, ejecutado: item.ejecutado }));

export const getPresupuestoRuleMessage = (regla: PresupuestoRegla): string => {
	switch (regla) {
		case PresupuestoRegla.TareaSinInversion:
			return strings.PresupuestoRuleTaskWithoutInvestment;
		case PresupuestoRegla.TareaCancelada:
			return strings.PresupuestoRuleTaskCancelled;
		case PresupuestoRegla.CecoObligatorio:
			return strings.PresupuestoRuleCecoRequired;
		case PresupuestoRegla.CecoRepetido:
			return strings.PresupuestoRuleCecoRepeated;
		case PresupuestoRegla.CecoLargo:
			return strings.PresupuestoRuleCecoTooLong;
		case PresupuestoRegla.AporteObligatorio:
			return strings.PresupuestoRuleAmountRequired;
		case PresupuestoRegla.AporteInvalido:
			return strings.PresupuestoRuleAmountInvalid;
		case PresupuestoRegla.AprobadoInvalido:
			return strings.PresupuestoRuleApprovedInvalid;
		case PresupuestoRegla.AprobadoYaCargado:
			return strings.PresupuestoRuleApprovedAlreadyLoaded;
		case PresupuestoRegla.MontoObligatorio:
			return strings.PresupuestoRuleAmountRequired;
		case PresupuestoRegla.MontoInvalido:
			return strings.PresupuestoRuleAmountInvalid;
		case PresupuestoRegla.ComentarioObligatorio:
			return strings.PresupuestoRuleCommentRequired;
		case PresupuestoRegla.ComentarioLargo:
			return strings.PresupuestoRuleCommentTooLong;
		case PresupuestoRegla.MontosSuperanAprobado:
			return strings.PresupuestoRuleMontosExceedApproved;
		case PresupuestoRegla.AprobadoMenorQueMontos:
			return strings.PresupuestoRuleApprovedBelowMontos;
		case PresupuestoRegla.CecoNoElegido:
			return strings.PresupuestoRuleCecoNotChosen;
		case PresupuestoRegla.TareaSinCecos:
			return strings.PresupuestoSectionEmpty;
	}
};
