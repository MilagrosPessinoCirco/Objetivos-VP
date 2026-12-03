import { BaseEntity } from './';
import { IPersonValue, toPersonValue, toDateValue } from '../utils/Mappers';
import { ILookupValue, toLookupValue } from '../utils/Mappers';

export const CAMPO_TAREA = 'Tarea';
export const CAMPO_CECO = 'PresupuestoTarea';

export default class EjecucionPresupuesto extends BaseEntity {
	constructor(item?: any) {
		super(item);
	}

	protected mapItem(item: any): void {
		this.Tarea = toLookupValue(item[CAMPO_TAREA]);
		this.Ceco = toLookupValue(item[CAMPO_CECO]);
		this.Monto = item.Monto ?? undefined;
		this.Comentario = item.Comentario ?? undefined;
		this.Created = toDateValue(item.Created);
		this.Modified = toDateValue(item.Modified);
		this.Author = toPersonValue(item.Author);
		this.Editor = toPersonValue(item.Editor);
	}

	public toListItem(): any {
		return {
			...super.toListItem(),
			[`${CAMPO_TAREA}Id`]: this.Tarea?.Id,
			...(this.Ceco ? { [`${CAMPO_CECO}Id`]: this.Ceco.Id } : {}),
			Monto: this.Monto,
			Comentario: this.Comentario,
		};
	}

	public Tarea?: ILookupValue | undefined;
	public Ceco?: ILookupValue | undefined;
	public Monto?: number | undefined;
	public Comentario?: string | undefined;

	public Created?: Date | null;
	public Modified?: Date | null;
	public Author?: IPersonValue;
	public Editor?: IPersonValue;
}
