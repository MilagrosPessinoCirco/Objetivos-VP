import EjecucionPresupuestoDataSource from '../EjecucionPresupuesto/EjecucionPresupuestoDataSource';
import TareaDataSource from '../Tarea/TareaDataSource';
import IPresupuestoService from './IPresupuestoService';
import PresupuestoService from './PresupuestoService';
import PresupuestoTareaDataSource from './PresupuestoTareaDataSource';

export const getPresupuestoService = (): IPresupuestoService =>
	new PresupuestoService(new PresupuestoTareaDataSource(), new EjecucionPresupuestoDataSource(), new TareaDataSource());
