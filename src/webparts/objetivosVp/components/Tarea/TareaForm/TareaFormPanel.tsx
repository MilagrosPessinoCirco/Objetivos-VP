import * as React from 'react';

import { Button } from '../../../../../core/ui/components';
import { MessageBar, Panel } from '../../../../../core/ui/patterns';
import { getPresupuestoService } from '../../../../../core/api/PresupuestoTarea/getPresupuestoService';
import type { IMontoEdicion } from '../../../../../core/api/PresupuestoTarea/IPresupuestoService';
import type { ICecoInput } from '../../../../../core/api/PresupuestoTarea/presupuestoReglas';
import usePresupuestoTarea from '../../../../../core/api/PresupuestoTarea/usePresupuestoTarea';
import useAvanceTareaDataSource from '../../../../../core/api/AvanceTarea/useAvanceTareaDataSource';
import useTareaDataSource from '../../../../../core/api/Tarea/useTareaDataSource';
import useTareasIniciativa from '../../../../../core/api/Tarea/useTareasIniciativa';
import { AvanceTarea, Tarea } from '../../../../../core/entities';
import { EstadoTarea } from '../../../../../core/utils/Constants';
import { Utils } from '../../../../../core/utils';
import type { IPersonValue } from '../../../../../core/utils/Mappers';
import { assertPermiso } from '../../../../../core/utils/Permisos';
import * as strings from 'ObjetivosVpWebPartStrings';
import { usePermisos } from '../../shared/PermisosProvider';
import { createInversionError, createTopeError, formatTareaId, getTopeIssue } from '../tareaUtils';
import { TareaFormBody } from './TareaForm';
import useTareaFormMasters from './useTareaFormMasters';
import styles from './TareaForm.module.scss';
import SpinnerCentrado from '../../shared/SpinnerCentrado/SpinnerCentrado';

export interface ITareaFormPanelProps {
	tarea?: Tarea;
	iniciativaFijaId?: number;
	accountable?: IPersonValue;
	onSaved: (tarea: Tarea) => void;
	onCancel: () => void;
}

const buildPrimeraEntrada = (tarea: Tarea): AvanceTarea =>
	Object.assign(new AvanceTarea(), {
		Tarea: { Id: tarea.Id as number, Title: tarea.Nombre ?? '' },
		Avance: 0,
		Estado: EstadoTarea.NoIniciada,
		Comentario: strings.TareaFirstEntryComment
	});

const TareaFormPanel: React.FC<ITareaFormPanelProps> = ({ tarea, iniciativaFijaId, accountable, onSaved, onCancel }) => {
	const { verificar } = usePermisos();
	const masters = useTareaFormMasters();
	const tareas = useTareasIniciativa(undefined);
	const presupuesto = usePresupuestoTarea(tarea?.Id);
	const [, , addTarea, editTarea, deleteTarea] = useTareaDataSource();
	const [, , addEntrada, , deleteEntrada] = useAvanceTareaDataSource();
	const tareaCreada = React.useRef<Tarea | undefined>(undefined);
	const entradaCreada = React.useRef<AvanceTarea | undefined>(undefined);
	const cecosIntentados = React.useRef<boolean>(false);

	const deshacerAlta = async (): Promise<void> => {
		if (cecosIntentados.current) {
			await getPresupuestoService().eliminarCecos(tareaCreada.current?.Id as number);
			cecosIntentados.current = false;
		}
		if (entradaCreada.current) {
			await deleteEntrada(entradaCreada.current.Id as number);
			entradaCreada.current = undefined;
		}
		await deleteTarea(tareaCreada.current?.Id as number);
		tareaCreada.current = undefined;
	};

	const saveEdicion = async (toSave: Tarea, cecos: ICecoInput[], montos: IMontoEdicion[]): Promise<void> => {
		const permisos = await verificar();
		assertPermiso(permisos.canUpdateTarea(tarea?.Responsable, accountable));
		if (toSave.RequiereInversion !== (tarea?.RequiereInversion === true) || toSave.PresupuestoAprobado !== undefined || cecos.length > 0 || montos.length > 0) {
			assertPermiso(permisos.canManagePresupuesto(tarea?.Responsable, accountable));
		}
		if (tarea?.RequiereInversion === true && toSave.RequiereInversion === false && await getPresupuestoService().tienePresupuesto(tarea.Id as number)) {
			throw createInversionError(strings.PresupuestoInvestmentHasLines);
		}
		const cambios = {
			Id: tarea?.Id,
			Nombre: toSave.Nombre,
			Descripcion: toSave.Descripcion,
			QueHabilita: toSave.QueHabilita,
			Responsable: toSave.Responsable,
			Area: toSave.Area,
			Prioridad: toSave.Prioridad ?? null,
			FechaInicio: toSave.FechaInicio,
			FechaCompromiso: toSave.FechaCompromiso,
			RequiereInversion: toSave.RequiereInversion
		};
		await editTarea(Object.assign(new Tarea(), cambios));
		if (montos.length > 0) {
			await getPresupuestoService().editarMontos(tarea?.Id as number, montos);
		}
		if (cecos.length > 0) {
			await getPresupuestoService().crearCecos(tarea?.Id as number, cecos);
		}
		if (toSave.PresupuestoAprobado !== undefined && tarea?.PresupuestoAprobado === undefined) {
			await getPresupuestoService().cargarAprobado(tarea?.Id as number, toSave.PresupuestoAprobado);
		}
		onSaved(Object.assign(new Tarea(), cambios));
	};

	const save = async (toSave: Tarea, cecos: ICecoInput[]): Promise<void> => {
		const [permisos, frescas] = await Promise.all([
			verificar(),
			tareaCreada.current ? Promise.resolve<Tarea[] | undefined>(undefined) : tareas.reload(toSave.Iniciativa?.Id)
		]);
		assertPermiso(permisos.canCreateTarea);
		if (toSave.RequiereInversion === true) {
			const accountableIniciativa = masters.iniciativas.filter((item) => item.Id === toSave.Iniciativa?.Id)[0]?.Accountable;
			assertPermiso(permisos.canManagePresupuesto(toSave.Responsable, accountableIniciativa));
		}
		if (!tareaCreada.current && frescas) {
			const topeIssue = getTopeIssue(frescas);
			if (topeIssue) {
				throw createTopeError(topeIssue);
			}
			toSave.FechaUltimaActualizacion = new Date();
			tareaCreada.current = await addTarea(toSave);
		}
		const creada = tareaCreada.current as Tarea;
		try {
			const crearEntrada = async (): Promise<void> => {
				if (!entradaCreada.current) {
					entradaCreada.current = await addEntrada(buildPrimeraEntrada(creada));
				}
			};
			const crearCecos = async (): Promise<void> => {
				if (cecos.length > 0) {
					if (cecosIntentados.current) {
						await getPresupuestoService().eliminarCecos(creada.Id as number);
					}
					cecosIntentados.current = true;
					await getPresupuestoService().crearCecos(creada.Id as number, cecos);
				}
			};
			const resultados = await Promise.all([crearEntrada, crearCecos].map(async (paso) => {
				try {
					await paso();
					return undefined;
				}
				catch (pasoError) {
					return { pasoError };
				}
			}));
			const fallo = resultados.filter((resultado) => resultado !== undefined)[0];
			if (fallo) {
				throw fallo.pasoError;
			}
		}
		catch (saveError) {
			const rethrow = (): never => {
				throw saveError;
			};
			return deshacerAlta().then(rethrow, rethrow);
		}
		onSaved(creada);
	};

	if (masters.error || presupuesto.error || !masters.ready || presupuesto.isLoading) {
		return (
			<Panel
				open
				className={styles.panel}
				title={tarea ? Utils.replaceAll(strings.TareaFormEditTitle, '{0}', formatTareaId(tarea.Id)) : strings.TareaNew}
				onClose={onCancel}
				primaryAction={<Button variant="secondary" onClick={onCancel}>{strings.Cancel}</Button>}
				secondaryAction={<Button variant="primary" disabled>{tarea ? strings.SaveChanges : strings.TareaNew}</Button>}
			>
				{masters.error || presupuesto.error ? <MessageBar type="error" message={strings.ObjetivoFormLoadError} /> : <SpinnerCentrado />}
			</Panel>
		);
	}

	return (
		<TareaFormBody
			iniciativas={masters.iniciativas}
			objetivos={masters.objetivos}
			areas={masters.areas}
			usuarios={masters.usuarios}
			currentUser={masters.currentUser}
			tarea={tarea}
			presupuesto={tarea ? presupuesto.presupuesto : undefined}
			iniciativaFijaId={iniciativaFijaId}
			onSave={tarea ? saveEdicion : save}
			onCancel={onCancel}
		/>
	);
};

export default TareaFormPanel;
