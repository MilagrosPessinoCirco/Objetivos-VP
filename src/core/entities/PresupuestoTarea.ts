import { BaseEntity } from './';
import { IPersonValue, toPersonValue, toDateValue } from '../utils/Mappers';
import { ILookupValue, toLookupValue } from '../utils/Mappers';

export const CAMPO_APORTE = 'PresupuestoAprobado';

export default class PresupuestoTarea extends BaseEntity {
	constructor(item?: any) {
		super(item);
	}

	protected mapItem(item: any): void {
		this.Tarea = toLookupValue(item.Tarea);
		this.CECO = item.CECO ?? undefined;
		this.Aporte = item[CAMPO_APORTE] ?? undefined;
		this.PresupuestoEjecutado = item.PresupuestoEjecutado ?? undefined;
		this.Created = toDateValue(item.Created);
		this.Modified = toDateValue(item.Modified);
		this.Author = toPersonValue(item.Author);
		this.Editor = toPersonValue(item.Editor);
	}

	public toListItem(): any {
		return {
			...super.toListItem(),
			TareaId: this.Tarea?.Id,
			CECO: this.CECO,
			[CAMPO_APORTE]: this.Aporte,
			PresupuestoEjecutado: this.PresupuestoEjecutado,
		};
	}

	public Tarea?: ILookupValue | undefined;
	public CECO?: string | undefined;
	public Aporte?: number | undefined;
	public PresupuestoEjecutado?: number | undefined;

	public Created?: Date | null;
	public Modified?: Date | null;
	public Author?: IPersonValue;
	public Editor?: IPersonValue;
}
