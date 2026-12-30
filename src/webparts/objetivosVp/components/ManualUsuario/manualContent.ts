// Contenido del manual de usuario. Es la fuente unica del manual: se edita aca.
// Los textos en linea admiten negrita ({ strong }), enlaces a otra pagina del manual ({ link }) y etiquetas de color ({ badge }).
import type { IManualEtapa, IManualPagina, IManualRol, ManualTexto } from './manualTypes';

export const MANUAL_VERSION: string = 'v1.1';
export const MANUAL_FECHA: string = '02/12/2026';

export const MANUAL_INICIO = {
	kicker: "Aplicación de planificación y seguimiento de la estrategia de la VP RRII",
	titulo: 'Manual de usuario',
	bajada: "Aprendé a cargar palancas, objetivos, iniciativas, resultados clave y tareas, y a seguir su avance. Elegí tu rol para ver solo lo que te toca, o recorré el flujo completo.",
	tituloRoles: '¿Cuál es tu rol?',
	tituloEtapas: 'Cómo se baja la estrategia',
	notaEtapas: "Cada etapa lleva a su capítulo. Al elegir un rol, se atenúan las etapas en las que ese rol no actúa.",
	tituloAccesos: 'Accesos rápidos',
	pieRol: [
		'Antes de empezar leé los capítulos ', { link: 'c2', children: ['2. Conceptos básicos'] }, ' y ', { link: 'c3', children: ['3. Recorrido por las pantallas'] },
		'. Para ver qué podés hacer con tu rol: ', { link: 'a1', children: ['matriz de permisos'] }, '.'
	] as ManualTexto,
	pie: 'Las capturas corresponden al sitio de desarrollo y muestran datos de prueba.'
};

export const MANUAL_ROLES: IManualRol[] = [
	{"rol":"Visualizador","color":"#5C5C5C","resumen":"Consultás toda la información.","descripcion":"Ves, buscás y filtrás palancas, objetivos, iniciativas, resultados clave, tareas, riesgos y presupuesto. No cargás ni editás datos.","capitulos":["3"]},
	{"rol":"Usuario","color":"#0180AA","resumen":"Cargás iniciativas y tareas; actualizás las tuyas.","descripcion":"Cargás iniciativas y tareas. Editás las iniciativas de las que sos Accountable y actualizás las tareas de las que sos responsable: avance, riesgos y presupuesto.","capitulos":["6","7","8","9","10"]},
	{"rol":"CargadorObjetivo","color":"#5B00AB","resumen":"Cargás objetivos y gestionás iniciativas y tareas.","descripcion":"Cargás los objetivos aprobados por el comité y gestionás cualquier iniciativa y tarea. El presupuesto solo lo cargás en tareas de las que sos responsable o Accountable.","capitulos":["5","6","7","8","9","10"]},
	{"rol":"Administrador","color":"#AB5600","resumen":"Administrás palancas, objetivos y todo lo demás.","descripcion":"Tenés todos los permisos: palancas, carga y edición de objetivos con sus pesos, iniciativas, resultados clave, tareas, riesgos y presupuesto.","capitulos":["4","5","6","7","8","9","10"]}
];

export const MANUAL_ETAPAS: IManualEtapa[] = [
	{"titulo":"Definir palancas","capitulo":"4","quien":"Administrador","color":"#AB5600","roles":["Administrador"]},
	{"titulo":"Cargar objetivos","capitulo":"5","quien":"CargadorObjetivo · Administrador","color":"#5B00AB","roles":["CargadorObjetivo","Administrador"]},
	{"titulo":"Cargar iniciativas","capitulo":"6","quien":"Usuario · CargadorObjetivo · Administrador","color":"#0180AA","roles":["Usuario","CargadorObjetivo","Administrador"]},
	{"titulo":"Seguir resultados clave","capitulo":"7","quien":"Accountable · CargadorObjetivo · Administrador","color":"#0180AA","roles":["Usuario","CargadorObjetivo","Administrador"]},
	{"titulo":"Cargar tareas y avance","capitulo":"8","quien":"Responsable · CargadorObjetivo · Administrador","color":"#0180AA","roles":["Usuario","CargadorObjetivo","Administrador"]},
	{"titulo":"Gestionar riesgos","capitulo":"9","quien":"Responsable · CargadorObjetivo · Administrador","color":"#0180AA","roles":["Usuario","CargadorObjetivo","Administrador"]},
	{"titulo":"Presupuesto de la tarea","capitulo":"10","quien":"Responsable · Administrador","color":"#00802B","roles":["Usuario","CargadorObjetivo","Administrador"]}
];

export const MANUAL_ACCESOS: { titulo: string; descripcion: string; destino: string }[] = [
	{ titulo: 'Primeros pasos', descripcion: 'Qué es la aplicación y cómo se usa', destino: 'c1' },
	{ titulo: 'Cómo usar la interfaz', descripcion: 'Paneles, confirmaciones y mensajes', destino: 'c1/c1-s5' },
	{ titulo: 'Cómo se calcula el avance', descripcion: 'Resultados clave, iniciativas y objetivos', destino: 'c2/c2-s4' },
	{ titulo: 'Matriz de permisos', descripcion: 'Qué podés hacer según tu rol', destino: 'a1' },
	{ titulo: 'Preguntas frecuentes', descripcion: 'Respuestas a las dudas más comunes', destino: 'c11/c11-s3' },
	{ titulo: 'Mensajes de la aplicación', descripcion: 'Confirmaciones, avisos y errores', destino: 'c11/c11-s1' },
	{ titulo: 'Glosario', descripcion: 'Términos usados en la aplicación', destino: 'a2' },
	{ titulo: 'Próximamente', descripcion: 'Funciones que todavía no están disponibles', destino: 'a3' }
];

export const MANUAL_PAGINAS: IManualPagina[] = [
	{
		id: 'c1',
		titulo: "1. Introducción",
		anexo: false,
		bloques: [
			{"type":"h2","id":"c1-s1","text":"1.1 Para qué sirve la aplicación"},
			{"type":"p","content":[{"strong":["Gestión de Objetivos VP RRII"]}," es la aplicación con la que la Vicepresidencia de Relaciones Institucionales baja su estrategia a la gestión diaria. Reemplaza el seguimiento mensual en planillas."]},
			{"type":"ul","items":[["El comité define ",{"strong":["palancas estratégicas"]}," y ",{"strong":["objetivos"]},"."],["Cada objetivo se lleva adelante con ",{"strong":["iniciativas"]},", que se miden con ",{"strong":["resultados clave"]},"."],["Las iniciativas se ejecutan con ",{"strong":["tareas"]},", que tienen avance, riesgos y presupuesto."]]},
			{"type":"p","content":["Toda persona con rol ve toda la información de la aplicación. La información confidencial no se carga en la plataforma."]},
			{"type":"h2","id":"c1-s2","text":"1.2 A quién está dirigido este manual"},
			{"type":"p","content":["A todas las personas que usan la aplicación, con cualquiera de sus cuatro roles: ",{"strong":["Visualizador"]},", ",{"strong":["Usuario"]},", ",{"strong":["CargadorObjetivo"]}," y ",{"strong":["Administrador"]},". En la página de inicio del manual podés elegir tu rol para ver los capítulos que te corresponden."]},
			{"type":"h2","id":"c1-s3","text":"1.3 Cómo está organizado"},
			{"type":"ul","items":[[{"strong":["Capítulos 1 a 3:"]}," qué es la aplicación, los conceptos que necesitás conocer y un recorrido por las pantallas. Conviene leerlos primero."],[{"strong":["Capítulos 4 a 10:"]}," cómo hacer cada tarea, en el orden en que se baja la estrategia: palancas, objetivos, iniciativas, resultados clave, tareas, riesgos y presupuesto."],[{"strong":["Capítulo 11:"]}," mensajes de la aplicación y preguntas frecuentes."],[{"strong":["Anexos:"]}," matriz de permisos por rol, glosario y funciones que todavía no están disponibles."]]},
			{"type":"h2","id":"c1-s4","text":"1.4 Convenciones de este manual"},
			{"type":"ul","items":[["Los nombres de botones, pantallas y campos se escriben entre comillas, tal como aparecen en la aplicación: “Cargar tarea”."],["Los pasos numerados indican el orden en que tenés que hacer las cosas."],["Hacé clic en cualquier captura para verla ampliada."]]},
			{"type":"callout","kind":"nota","title":"Nota","paragraphs":[["Información adicional para entender mejor una función."]]},
			{"type":"callout","kind":"tip","title":"Consejo","paragraphs":[["Una forma más rápida o segura de hacer algo."]]},
			{"type":"callout","kind":"importante","title":"Importante","paragraphs":[["Algo que no se puede deshacer o que conviene revisar antes de confirmar."]]},
			{"type":"callout","kind":"rol","title":"Según tu rol","paragraphs":[["Indica qué roles pueden hacer la acción descripta."]]},
			{"type":"callout","kind":"pendiente","title":"Próximamente","paragraphs":[["Una función prevista que todavía no está disponible."]]},
			{"type":"h2","id":"c1-s5","text":"1.5 Cómo usar la interfaz"},
			{"type":"p","content":["Todas las pantallas comparten los mismos elementos:"]},
			{"type":"ul","items":[[{"strong":["Encabezado:"]}," muestra el nombre de la aplicación y tu rol (por ejemplo, “ADMINISTRADOR”)."],[{"strong":["“Volver”:"]}," regresa a la pantalla desde la que llegaste. En los detalles, el botón “Cancelar” del pie hace lo mismo."],[{"strong":["Migas de pan"]}," (en los detalles): muestran dónde estás, por ejemplo “Inicio › Palancas › palanca › objetivo › iniciativa”. Cada nivel es un enlace."],[{"strong":["Buscador:"]}," filtra la lista por ID o por nombre, sin distinguir mayúsculas."],[{"strong":["Actualizar"]}," (flecha circular): vuelve a leer los datos. Al terminar aparece “La vista se ha actualizado correctamente.”."],[{"strong":["“Filtros”:"]}," abre un panel lateral para acotar la lista. “Aplicar” aplica los criterios, “Limpiar” los quita y la X cierra el panel sin aplicar."],[{"strong":["Solapas:"]}," separan vistas de una misma lista. Cada solapa muestra entre paréntesis su total."],[{"strong":["Secciones plegables"]}," (en los detalles): la flecha de cada banda expande o contrae la sección. El lápiz de la banda abre la edición de esa sección."],[{"strong":["Paginador:"]}," las listas largas se muestran de a 10 filas, con “Mostrando X–Y de N”."]]},
			{"type":"h3","text":"Paneles, confirmaciones y mensajes"},
			{"type":"p","content":["Las altas y ediciones se hacen en un ",{"strong":["panel lateral"]}," que se abre a la derecha. Los campos obligatorios llevan un asterisco rojo."]},
			{"type":"steps","items":[["Completá los campos y presioná el botón de guardar del pie del panel."],["Si falta algún dato, el panel marca los campos en rojo con el motivo, por ejemplo “Este campo es obligatorio.”. Todavía no se guardó nada."],["Si los datos están bien, aparece una ",{"strong":["confirmación"]}," que explica qué va a pasar. Presioná “Aceptar” para guardar o “Cancelar” para volver al panel sin perder lo que cargaste."],["Al guardar, la aplicación muestra un mensaje de éxito, por ejemplo «La tarea \"Firma de contrato\" se ha cargado correctamente.»."]]},
			{"type":"figure","img":"administrador/validacion-errores","alt":"Panel “Cargar tarea” con los campos obligatorios marcados en rojo al intentar guardar sin completarlos."},
			{"type":"callout","kind":"tip","title":"Consejo","paragraphs":[["Si una operación falla, la aplicación lo avisa en una línea y el panel conserva lo que ingresaste. Podés volver a intentarlo sin cargar todo de nuevo: el reintento no duplica el registro."]]},
			{"type":"h2","id":"c1-s6","text":"1.6 Acceso a la aplicación sin rol asignado"},
			{"type":"p","content":["Para usar la aplicación tenés que pertenecer a uno de los cuatro grupos de SharePoint que definen los roles. Mientras se obtiene tu rol se ve un indicador de carga."]},
			{"type":"ul","items":[["Si no tenés rol, ves una pantalla con un candado y el mensaje ",{"strong":["“No tenés acceso a esta aplicación.”"]},". No ves la página principal, el menú ni datos, aunque entres por un enlace directo."],["Si falla la lectura de tus permisos, el mensaje es ",{"strong":["“No se pudieron cargar tus permisos.”"]},"."]]},
			{"type":"figure","img":"sin-rol/acceso-denegado","alt":"Pantalla “No tenés acceso a esta aplicación.”, con un candado, que ve quien no pertenece a ningún grupo de la aplicación."},
			{"type":"p","content":["En ambos casos, pedile acceso al Administrador de la aplicación."]}
		]
	},
	{
		id: 'c2',
		titulo: "2. Conceptos básicos",
		anexo: false,
		bloques: [
			{"type":"h2","id":"c2-s1","text":"2.1 Cómo se organiza la estrategia"},
			{"type":"p","content":["La información se carga siempre de arriba hacia abajo. No existen elementos sueltos: cada uno cuelga del nivel superior."]},
			{"type":"table","head":["Nivel","Qué es","Datos clave"],"rows":[[{"content":[{"strong":["Palanca estratégica"]}," (PAL-n)"]},{"content":["Gran línea de la estrategia de la VP RRII. Agrupa objetivos."]},{"content":["Nombre, descripción, activa o inactiva. No tiene estado ni avance."]}],[{"content":[{"strong":["Objetivo"]}," (OBJ-nn)"]},{"content":["Meta aprobada por el comité. Pertenece a una VP, un departamento y una gerencia."]},{"content":["Si es de la VP RRII: palanca, duración, pesos y fechas. Tiene avance."]}],[{"content":[{"strong":["Iniciativa"]}," (INI-nn)"]},{"content":["Principal unidad de gestión. Pertenece a un solo objetivo y tiene un único Accountable."]},{"content":["Fechas, áreas, estado, comentario ejecutivo. Hasta 20 tareas no canceladas."]}],[{"content":[{"strong":["Resultado clave"]}," (KR-nn)"]},{"content":["Indicador que mide la iniciativa. Solo en iniciativas de objetivos de la VP RRII."]},{"content":["Tipo, unidad, mínimo, meta, máximo, valor actual y proyectado."]}],[{"content":[{"strong":["Tarea"]}," (TAR-nn)"]},{"content":["Acción concreta dentro de una iniciativa, asignada a un responsable."]},{"content":["Avance %, estado, historial de avance, riesgos y presupuesto."]}],[{"content":[{"strong":["Riesgo"]}," (RSK-nn)"]},{"content":["Problema que puede afectar una tarea."]},{"content":["Estado y, si hace falta, una decisión con fecha límite."]}],[{"content":[{"strong":["Presupuesto"]}]},{"content":["Inversión de una tarea, repartida en centros de costo (CECO)."]},{"content":["Aprobado, monto por CECO, ejecuciones y saldo."]}]]},
			{"type":"h3","text":"Objetivos de la VP RRII y de otras VP"},
			{"type":"p","content":["Además de los objetivos propios, se cargan ",{"strong":["objetivos de otras VP"]}," para colgarles las iniciativas en las que colabora la VP RRII. Estos objetivos no tienen palanca, pesos, fechas ni avance, y sus iniciativas no llevan resultados clave: en las columnas de avance muestran “—”."]},
			{"type":"h2","id":"c2-s2","text":"2.2 Roles y quién hace qué"},
			{"type":"p","content":["Cada persona tiene un único rol. Si pertenece a varios grupos, vale el de más permisos: Administrador › CargadorObjetivo › Usuario › Visualizador."]},
			{"type":"table","head":["Rol","Para quién","Qué puede hacer"],"rows":[[{"content":[{"strong":["Visualizador"]}]},{"content":["El VP."]},{"content":["Ver, buscar y filtrar toda la información. No carga ni edita nada."]}],[{"content":[{"strong":["Usuario"]}]},{"content":["Personas que gestionan iniciativas y tareas."]},{"content":["Cargar iniciativas y tareas. Editar las iniciativas de las que es Accountable y actualizar las tareas de las que es responsable (o de las iniciativas de las que es Accountable)."]}],[{"content":[{"strong":["CargadorObjetivo"]}]},{"content":["Referentes de cada departamento."]},{"content":["Todo lo del Usuario sobre cualquier iniciativa o tarea, más cargar objetivos. Ve los pesos de las iniciativas."]}],[{"content":[{"strong":["Administrador"]}]},{"content":["Responsables de la aplicación."]},{"content":["Todo lo anterior, más palancas, edición de objetivos y sus pesos, y el acceso “ABM”."]}]]},
			{"type":"callout","kind":"nota","title":"Nota","paragraphs":[["Las acciones que tu rol no puede hacer ",{"strong":["no se muestran"]},": no ves el botón, en lugar de verlo deshabilitado. Al guardar, la aplicación vuelve a verificar el permiso; si ya no lo tenés, ves “No tenés permiso para realizar esta acción.”. El detalle completo está en el ",{"link":"a1","children":["Anexo A"]},"."]]},
			{"type":"h2","id":"c2-s3","text":"2.3 Estados"},
			{"type":"h3","text":"Objetivo"},
			{"type":"p","content":["No iniciada (estado inicial), En curso, Finalizado cumplido y Finalizado incumplido. Se cambia a mano desde la edición del objetivo, sin restricciones de orden."]},
			{"type":"h3","text":"Iniciativa"},
			{"type":"p","content":["No iniciada, En curso, Frenada, Finalizada y Cancelada. Cualquier estado puede pasar a cualquier otro con “Cambiar estado”. El estado no se calcula a partir de las tareas. Las iniciativas no se eliminan: se cancelan."]},
			{"type":"h3","text":"Tarea"},
			{"type":"table","head":["Estado","Se pueden editar los datos","Se puede registrar avance","Puede pasar a"],"rows":[[{"content":["No iniciada"]},{"content":["Sí"]},{"content":["Sí"]},{"content":["En curso, Cancelada"]}],[{"content":["En curso"]},{"content":["Sí"]},{"content":["Sí"]},{"content":["Frenada, Finalizada, Cancelada"]}],[{"content":["Frenada"]},{"content":["Sí"]},{"content":["Sí"]},{"content":["En curso, Cancelada"]}],[{"content":["Finalizada"]},{"content":["Sí"]},{"content":["Solo para reabrir"]},{"content":["En curso"]}],[{"content":["Cancelada"]},{"content":["No"]},{"content":["No"]},{"content":["—"]}]]},
			{"type":"h3","text":"Riesgo"},
			{"type":"p","content":["Activo (al cargarse), Escalado y Resuelto. Un riesgo Activo puede pasar a Escalado o a Resuelto; uno Escalado, solo a Resuelto. No hay reaperturas: un riesgo Resuelto queda en solo lectura."]},
			{"type":"h3","text":"Resultado clave"},
			{"type":"table","head":["Estado","Cuándo","Aporte al avance"],"rows":[[{"content":["Sin dato"]},{"content":["No tiene valor actual cargado."]},{"content":["0 %"]}],[{"content":["No cumple"]},{"content":["Valor actual menor que el mínimo."]},{"content":["0 %"]}],[{"content":["Mínimo"]},{"content":["Valor actual entre el mínimo y la meta (sin llegar a la meta)."]},{"content":["60 %"]}],[{"content":["Meta"]},{"content":["Valor actual entre la meta y el máximo (sin llegar al máximo)."]},{"content":["80 %"]}],[{"content":["Máximo"]},{"content":["Valor actual igual o mayor que el máximo."]},{"content":["100 %"]}]]},
			{"type":"h2","id":"c2-s4","text":"2.4 Cómo se calcula el avance"},
			{"type":"p","content":["El avance se calcula solo, a partir de los valores actuales de los resultados clave. ",{"strong":["Las tareas no influyen en el avance de la iniciativa."]}]},
			{"type":"h3","text":"Aporte de cada resultado clave"},
			{"type":"table","head":["Valor actual","Aporte"],"rows":[[{"content":["Sin valor, o menor que el mínimo"]},{"content":["0 %"]}],[{"content":["Igual o mayor que el mínimo, sin llegar a la meta"]},{"content":["60 %"]}],[{"content":["Igual o mayor que la meta, sin llegar al máximo"]},{"content":["80 %"]}],[{"content":["Igual o mayor que el máximo"]},{"content":["100 %"]}]]},
			{"type":"p","content":["El aporte no se prorratea entre niveles: solo puede ser 0 %, 60 %, 80 % o 100 %. El mismo criterio se aplica al valor proyectado."]},
				{"type":"p","content":[{"strong":["Ejemplo:"]}," con mínimo 8, meta 10 y máximo 12, los valores 7, 8, 9, 10, 11, 12 y 15 aportan 0 %, 60 %, 60 %, 80 %, 80 %, 100 % y 100 %."]},
			{"type":"h3","text":"Avance de la iniciativa y del objetivo"},
			{"type":"ul","items":[[{"strong":["Iniciativa:"]}," promedio simple del aporte de sus resultados clave (todos pesan igual). Una iniciativa de la VP RRII sin resultados clave muestra 0 %."],[{"strong":["Objetivo:"]}," promedio simple del avance de sus iniciativas no canceladas. Sin iniciativas no canceladas, 0 %."]]},
			{"type":"p","content":[{"strong":["Ejemplo:"]}," una iniciativa con dos resultados clave que aportan 80 % y 100 % tiene 90 %. Si su objetivo tiene además iniciativas con 80 % y 70 %, el objetivo tiene 80 %."]},
			{"type":"h3","text":"Colores"},
			{"type":"p","content":[{"badge":"rojo","children":["Menos de 60 %"]}," rojo · ",{"badge":"amarillo","children":["De 60 % a menos de 80 %"]}," amarillo · ",{"badge":"verde","children":["80 % o más"]}," verde. Los mismos colores se usan para el avance de las tareas."]},
			{"type":"callout","kind":"nota","title":"Nota","paragraphs":[["Los porcentajes se muestran como números enteros, pero el color se decide con el valor exacto. Por eso un avance de 59,6 % se ve como “60 %” en rojo."]]},
			{"type":"h3","text":"% de cumplimiento"},
			{"type":"p","content":["La columna “Cumplim.” de los resultados clave muestra el aporte de cada uno al avance: 0 %, 60 %, 80 % o 100 %, según el nivel que alcanzó su valor actual."]},
			{"type":"h2","id":"c2-s5","text":"2.5 Pesos"},
			{"type":"ul","items":[[{"strong":["Peso del objetivo en el departamento"]}," y ",{"strong":["peso del objetivo para el VP:"]}," los define el comité y se cargan en el objetivo. La aplicación no valida que sumen 100 %."],[{"strong":["Peso de la iniciativa en el objetivo:"]}," 100 % dividido la cantidad de iniciativas no canceladas del objetivo. Las canceladas no tienen peso."],[{"strong":["Peso de la iniciativa en el departamento:"]}," peso en el objetivo × peso del objetivo en el departamento ÷ 100. Por ejemplo, 25 % × 40 % = 10 %."],[{"strong":["Peso de cada resultado clave:"]}," 100 % dividido la cantidad de resultados clave de la iniciativa."]]},
			{"type":"callout","kind":"rol","title":"Según tu rol","paragraphs":[["Los pesos de las iniciativas solo los ven CargadorObjetivo y Administrador. Visualizador y Usuario ven la columna “Objetivo” en lugar de “Objetivo (peso)”."]]}
		]
	},
	{
		id: 'c3',
		titulo: "3. Recorrido por las pantallas",
		anexo: false,
		bloques: [
			{"type":"h2","id":"c3-s1","text":"3.1 Pantalla principal (Home)"},
			{"type":"p","content":["Al ingresar ves la tarjeta de bienvenida y los accesos a las funciones de la aplicación."]},
			{"type":"rolevar","variants":[{"rol":"Administrador","img":"administrador/home","alt":"Pantalla principal con el rol Administrador: tarjeta de bienvenida y cinco accesos."},{"rol":"CargadorObjetivo","img":"cargadorobjetivo/home","alt":"Pantalla principal con el rol CargadorObjetivo: cuatro accesos, sin “ABM”."},{"rol":"Usuario","img":"usuario/home","alt":"Pantalla principal con el rol Usuario: cuatro accesos, sin “ABM”."},{"rol":"Visualizador","img":"visualizador/home","alt":"Pantalla principal con el rol Visualizador: cuatro accesos, sin “ABM”."}]},
			{"type":"ul","items":[[{"strong":["“Mis tareas”:"]}," abre la bandeja de tareas, en la solapa de las tareas de las que sos responsable."],[{"strong":["“Mis iniciativas”:"]}," abre la bandeja de iniciativas, en la solapa de las iniciativas de las que sos Accountable."],[{"strong":["“Palancas y objetivos”:"]}," abre la Galería de palancas estratégicas."],[{"strong":["“Tablero VP”"]}," y ",{"strong":["“ABM”"]}," (este último, solo para el Administrador): todavía no están disponibles."],[{"strong":["“Manual de usuario”:"]}," abre este manual en una pestaña nueva."]]},
			{"type":"callout","kind":"pendiente","title":"Próximamente","paragraphs":[["“Tablero VP” y “ABM” todavía no llevan a ninguna pantalla. Ver ",{"link":"a3","children":["Anexo C"]},"."]]},
			{"type":"h2","id":"c3-s2","text":"3.2 Galería de palancas estratégicas"},
			{"type":"p","content":["Desde “Palancas y objetivos” se abre la Galería. Muestra el resumen “N palancas activas · N objetivos” y cuatro solapas."]},
			{"type":"rolevar","variants":[{"rol":"Administrador","img":"administrador/palancas-todas","alt":"Galería de palancas estratégicas, solapa “Todas las palancas”."},{"rol":"CargadorObjetivo","img":"cargadorobjetivo/palancas-todas","alt":"Galería de palancas con el rol CargadorObjetivo: sin “Nueva palanca” ni lápiz de edición en las filas."},{"rol":"Usuario","img":"usuario/palancas-todas","alt":"Galería de palancas con el rol Usuario: solo consulta, sin “Nueva palanca” ni “Cargar objetivo”."},{"rol":"Visualizador","img":"visualizador/palancas-todas","alt":"Galería de palancas con el rol Visualizador: solo consulta."}]},
			{"type":"ul","items":[[{"strong":["“Todas las palancas”:"]}," las palancas activas, con ID, nombre, descripción y cantidad de objetivos. La flecha de la izquierda despliega sus objetivos; el lápiz edita la palanca (solo Administrador) y la flecha azul abre su detalle."],[{"strong":["“Todos los objetivos”:"]}," los objetivos de la VP RRII y de otras VP en una sola lista."],[{"strong":["“Objetivos de la VP RRII”:"]}," los objetivos marcados como de la VP RRII, con sus columnas “Peso” y “Peso VP”."],[{"strong":["“Objetivos de otras VP”"]},"."]]},
			{"type":"figure","img":"administrador/palancas-expandida","alt":"Palanca desplegada: sus objetivos se listan debajo de la fila, con peso, avance y estado."},
			{"type":"figure","img":"administrador/palancas-objetivos-vp","alt":"Solapa “Objetivos de la VP RRII”, con las columnas Peso, Peso VP y Avance."},
			{"type":"figure","img":"administrador/palancas-todos-objetivos","alt":"Solapa “Todos los objetivos”: los de otras VP muestran “—” en Palanca."},
			{"type":"h3","text":"Filtros"},
			{"type":"p","content":["El panel “Filtros” permite acotar por VP, Palanca, Departamento, Gerencia (limitada al departamento elegido), Estado y Año. Los filtros se mantienen al cambiar de solapa."]},
			{"type":"figure","img":"administrador/palancas-filtros","alt":"Panel de filtros de la Galería de palancas."},
			{"type":"callout","kind":"nota","title":"Nota — Filtro por año","paragraphs":[["Un objetivo cumple el filtro si el año elegido está entre su año de inicio y su año de compromiso. Un objetivo Permanente cumple desde su año de inicio en adelante. Los objetivos de otras VP quedan afuera cuando filtrás por Palanca o por Año."]]},
			{"type":"h2","id":"c3-s3","text":"3.3 Detalle de la palanca"},
			{"type":"p","content":["Muestra la “Información general” de la palanca y la lista de sus objetivos con su peso, avance y estado. El “+” de “Objetivos de la palanca” carga un objetivo en esta palanca (solo CargadorObjetivo y Administrador)."]},
			{"type":"rolevar","variants":[{"rol":"Administrador","img":"administrador/palanca-detalle","alt":"Detalle de la palanca PAL-6 con sus objetivos."},{"rol":"CargadorObjetivo","img":"cargadorobjetivo/palanca-detalle","alt":"Detalle de la palanca con el rol CargadorObjetivo: sin “Editar” en el pie, con “+” para cargar objetivos."},{"rol":"Usuario","img":"usuario/palanca-detalle","alt":"Detalle de la palanca con el rol Usuario: sin “Editar” ni “+” para cargar objetivos."},{"rol":"Visualizador","img":"visualizador/palanca-detalle","alt":"Detalle de la palanca con el rol Visualizador: solo consulta."}]},
			{"type":"h2","id":"c3-s4","text":"3.4 Detalle del objetivo"},
			{"type":"p","content":["El encabezado muestra el ID, el nombre, el estado y el avance. Debajo, las secciones “Información del objetivo”, “Planificación” e “Iniciativas”. En los objetivos de la VP RRII, “Información del objetivo” incluye el resultado actual y el resultado proyectado."]},
			{"type":"rolevar","variants":[{"rol":"Administrador","img":"administrador/objetivo-detalle","alt":"Detalle del objetivo OBJ-15 con información, planificación e iniciativas."},{"rol":"CargadorObjetivo","img":"cargadorobjetivo/objetivo-detalle","alt":"Detalle del objetivo con el rol CargadorObjetivo: sin “Editar” en el pie."},{"rol":"Usuario","img":"usuario/objetivo-detalle","alt":"Detalle del objetivo con el rol Usuario: la tabla de iniciativas no muestra la columna Peso."},{"rol":"Visualizador","img":"visualizador/objetivo-detalle","alt":"Detalle del objetivo con el rol Visualizador: sin la columna Peso ni el “+” para cargar iniciativas."}]},
			{"type":"ul","items":[["“¿Es objetivo de la VP RRII?” se muestra como “Sí · peso en la VP: 50 %” o “No”."],["Para objetivos de otras VP no hay avance ni sección de planificación, y las migas no tienen nivel de palanca."],["El botón “Cargar iniciativa” del pie o el “+” de la sección “Iniciativas” cargan una iniciativa para este objetivo."]]},
			{"type":"callout","kind":"rol","title":"Según tu rol","paragraphs":[["“Editar” aparece en el pie del detalle de la palanca y del objetivo solo para el Administrador. El CargadorObjetivo ve los mismos datos y puede cargar objetivos desde el “+” e iniciativas desde el “+” o desde “Cargar iniciativa”, pero no editarlos. El Usuario y el Visualizador no ven la columna “Peso” en la tabla de iniciativas del objetivo, y el Visualizador tampoco ve el “+” ni el botón “Cargar iniciativa”."]]},
			{"type":"h2","id":"c3-s5","text":"3.5 Bandeja de iniciativas"},
			{"type":"p","content":["Desde “Mis iniciativas” se abre la bandeja, con dos solapas: ",{"strong":["“Mis iniciativas”"]}," (de las que sos Accountable) y ",{"strong":["“Todas”"]},"."]},
			{"type":"rolevar","variants":[{"rol":"Administrador","img":"administrador/iniciativas-todas","alt":"Bandeja de iniciativas, solapa “Todas”."},{"rol":"Usuario","img":"usuario/iniciativas-todas","alt":"Bandeja de iniciativas con el rol Usuario: la columna “Objetivo” no muestra el peso."},{"rol":"Visualizador","img":"visualizador/iniciativas-todas","alt":"Bandeja de iniciativas con el rol Visualizador: sin “Cargar iniciativa” y con la columna “Objetivo” sin peso."}]},
			{"type":"ul","items":[[{"strong":["Columnas:"]}," ID, Iniciativa, Objetivo (peso), Accountable, Avance, Estado y Ver."],[{"strong":["Filtros:"]}," VP, Departamento, Objetivo, Accountable, Estado y Año."],["Las iniciativas de objetivos de otras VP muestran “—” en Avance."]]},
			{"type":"callout","kind":"rol","title":"Según tu rol","paragraphs":[["CargadorObjetivo y Administrador ven la columna “Objetivo (peso)”. Usuario y Visualizador ven “Objetivo”, sin el peso. “Cargar iniciativa” aparece para todos los roles salvo Visualizador."]]},
			{"type":"figure","img":"administrador/iniciativas-filtros","alt":"Panel de filtros de la bandeja de iniciativas."},
			{"type":"h2","id":"c3-s6","text":"3.6 Detalle de la iniciativa"},
			{"type":"rolevar","variants":[{"rol":"Administrador","img":"administrador/iniciativa-detalle-completo","alt":"Detalle de la iniciativa INI-10 con todas sus secciones expandidas."},{"rol":"Usuario","img":"usuario/iniciativa-detalle-completo","alt":"Detalle de una iniciativa de otra persona con el rol Usuario: sin los pesos de la iniciativa, sin lápices de seguimiento y con solo “Cargar tarea” en el pie."},{"rol":"Usuario (Accountable)","img":"usuario/iniciativa-detalle-propia","alt":"Detalle de la iniciativa INI-11, de la que el Usuario es Accountable: puede editarla, cambiar el estado, registrar el seguimiento y cargar tareas."},{"rol":"Visualizador","img":"visualizador/iniciativa-detalle-propia","alt":"Detalle de la iniciativa INI-11 con el rol Visualizador: aunque sea su Accountable, solo consulta; el pie tiene únicamente “Cancelar”."}]},
			{"type":"ul","items":[[{"strong":["“Información de la iniciativa”:"]}," objetivo, Accountable, áreas, estado, fechas, peso en el objetivo y en el departamento, y descripción."],[{"strong":["“Resultados clave”:"]}," mínimo, meta, máximo, peso, valor actual, proyectado, cumplimiento y estado de cada uno. El lápiz de la columna Seguimiento registra el seguimiento."],[{"strong":["“Comentario ejecutivo”:"]}," el último comentario de la iniciativa."],[{"strong":["“Indicadores de las tareas”:"]}," cuántas tareas hay en cada estado, riesgos activos y escalados, y decisiones pendientes."],[{"strong":["“Presupuesto”:"]}," totales y desglose por CECO de sus tareas no canceladas."],[{"strong":["“Tareas (N de 10 no canceladas)”"]}," y ",{"strong":["“Riesgos de sus tareas”"]},"."],[{"strong":["Pie:"]}," “Cancelar”, “Editar”, “Cambiar estado” y “Cargar tarea”."]]},
			{"type":"callout","kind":"rol","title":"Según tu rol","paragraphs":[["El Usuario no ve los pesos de la iniciativa. Sobre las iniciativas de las que es ",{"strong":["Accountable"]}," ve “Editar”, “Cambiar estado”, los lápices de seguimiento de los resultados clave y del comentario ejecutivo; sobre las demás, solo “Cargar tarea”. Elegí “Usuario (Accountable)” arriba de la captura para ver ese caso."],["El Visualizador solo consulta, aunque figure como Accountable: no ve ningún botón de acción."]]},
			{"type":"callout","kind":"nota","title":"Nota","paragraphs":[["Al entrar, las secciones “Comentario ejecutivo”, “Presupuesto” y “Riesgos de sus tareas” aparecen contraídas. Usá la flecha de cada banda para expandirlas."]]},
			{"type":"h2","id":"c3-s7","text":"3.7 Bandeja de tareas"},
			{"type":"p","content":["Desde “Mis tareas” se abre la bandeja, con las solapas ",{"strong":["“Mis tareas”"]}," (de las que sos responsable) y ",{"strong":["“Todas”"]},", y subsolapas por estado: En curso (la inicial), Frenadas, No iniciadas, Finalizadas y Canceladas."]},
			{"type":"rolevar","variants":[{"rol":"Administrador","img":"administrador/tareas-mis","alt":"Bandeja de tareas, solapa “Mis tareas”, subsolapa “En curso”."},{"rol":"Visualizador","img":"visualizador/tareas-mis","alt":"Bandeja de tareas con el rol Visualizador: sin “Cargar tarea”."}]},
			{"type":"ul","items":[[{"strong":["Columnas:"]}," ID, Tarea, Iniciativa, Responsable, Compromiso, Actualizada, Avance, Estado y Ver."],[{"strong":["Filtros:"]}," VP, Departamento, Objetivo, Iniciativa, Responsable y Año. El estado se elige con las subsolapas."]]},
			{"type":"callout","kind":"rol","title":"Según tu rol","paragraphs":[["“Cargar tarea” y “Cargar iniciativa” aparecen en las bandejas para todos los roles salvo Visualizador."]]},
			{"type":"figure","img":"administrador/tareas-filtros","alt":"Panel de filtros de la bandeja de tareas."},
			{"type":"h2","id":"c3-s8","text":"3.8 Detalle de la tarea"},
			{"type":"rolevar","variants":[{"rol":"Administrador","img":"administrador/tarea-detalle-completo","alt":"Detalle de la tarea TAR-08 con información, comentario ejecutivo, presupuesto y riesgos."},{"rol":"CargadorObjetivo","img":"cargadorobjetivo/tarea-detalle-completo","alt":"Detalle de la tarea con el rol CargadorObjetivo, sin ser responsable ni Accountable: sin “Registrar ejecución” en Presupuesto."},{"rol":"Usuario","img":"usuario/tarea-detalle-completo","alt":"Detalle de una tarea de otra persona con el rol Usuario: solo consulta, con “Historial de avance” y “Historial de presupuesto”."},{"rol":"Usuario (responsable)","img":"usuario/tarea-detalle-propia","alt":"Detalle de la tarea TAR-09, de la que el Usuario es responsable: puede editarla, registrar el avance y cargar riesgos."},{"rol":"Visualizador","img":"visualizador/tarea-detalle-propia","alt":"Detalle de la tarea TAR-09 con el rol Visualizador: aunque sea su responsable, solo consulta; el pie tiene únicamente “Cancelar” e “Historial de avance”."}]},
			{"type":"ul","items":[[{"strong":["“Información de la tarea”:"]}," iniciativa, objetivo, responsable, áreas, prioridad, fechas y descripción."],[{"strong":["“Comentario ejecutivo”:"]}," el último, con su fecha y autor."],[{"strong":["“Presupuesto”:"]}," aprobado, ejecutado, saldo, CECO y los botones “Registrar ejecución” e “Historial de presupuesto”."],[{"strong":["“Riesgos”:"]}," los riesgos de la tarea, ordenados Escalado, Activo y Resuelto."],[{"strong":["Pie:"]}," “Cancelar”, “Editar”, “Registrar avance”, “Cargar riesgo” e “Historial de avance”."]]},
			{"type":"callout","kind":"rol","title":"Según tu rol","paragraphs":[["El CargadorObjetivo ve “Editar” y “Registrar avance” en cualquier tarea, pero “Registrar ejecución” del presupuesto solo si es el responsable de la tarea o el Accountable de su iniciativa. En la captura de CargadorObjetivo la tarea es de otra persona, por eso el botón no aparece."],["El Usuario ve “Editar”, “Registrar avance”, “Cargar riesgo” y los lápices solo si es el ",{"strong":["responsable"]}," de la tarea o el Accountable de su iniciativa. En otro caso solo consulta: “Historial de avance” e “Historial de presupuesto”. Elegí “Usuario (responsable)” arriba de la captura para ver ese caso."],["El Visualizador solo consulta, aunque sea el responsable de la tarea."]]},
			{"type":"h2","id":"c3-s9","text":"3.9 Ubicación en la estrategia"},
			{"type":"p","content":["El botón violeta ",{"strong":["“Ubicación en la estrategia”"]},", en los detalles de palanca, objetivo, iniciativa y tarea, muestra el recorrido completo desde la palanca hasta las tareas. Cada elemento es un enlace."]},
			{"type":"figure","img":"administrador/ubicacion-estrategia","alt":"Panel “Ubicación en la estrategia” de la iniciativa INI-10."},
			{"type":"p","content":["Cada nivel muestra hasta 3 elementos, con “y N más” para ver el resto. Un nivel vacío dice “Sin elementos cargados”. El panel se cierra con “Cerrar”, la X, la tecla Esc o un clic afuera. En el nivel “Objetivo”, debajo de cada objetivo se muestra su avance, el mismo que en las demás pantallas; si es de otra VP o no se pudo cargar, se muestra “—”."]}
		]
	},
	{
		id: 'c4',
		titulo: "4. Palancas estratégicas",
		anexo: false,
		bloques: [
			{"type":"callout","kind":"nota","title":"Nota — Resumen","paragraphs":[[{"strong":["Quién actúa:"]}," Administrador."],[{"strong":["Cuándo:"]}," cuando el comité define o modifica una palanca."],[{"strong":["Resultado:"]}," la palanca queda disponible para asociarle objetivos."]]},
			{"type":"h2","id":"c4-s1","text":"4.1 Cargar una palanca"},
			{"type":"steps","items":[["En la Galería de palancas, presioná ",{"strong":["“Nueva palanca”"]},"."],["Completá ",{"strong":["Nombre"]}," y ",{"strong":["Descripción"]},". ",{"strong":["Activa"]}," viene en “Sí”."],["Presioná ",{"strong":["“Guardar”"]}," y confirmá con “Aceptar”: «Estás por agregar la palanca \"[nombre]\". ¿Querés continuar?»."]]},
			{"type":"figure","img":"administrador/palanca-nueva","alt":"Panel “Nueva palanca”."},
			{"type":"h2","id":"c4-s2","text":"4.2 Editar una palanca"},
			{"type":"p","content":["Desde el lápiz de la fila en la Galería, o desde el botón ",{"strong":["“Editar”"]}," del detalle de la palanca. Al guardar se pide confirmación: «Estás por guardar los cambios de la palanca \"[nombre]\". ¿Querés continuar?»."]},
			{"type":"figure","img":"administrador/palanca-editar","alt":"Panel “Editar palanca” sobre el detalle de la palanca."},
			{"type":"h2","id":"c4-s3","text":"4.3 Inactivar una palanca"},
			{"type":"p","content":["Las palancas no se eliminan: se marcan como inactivas. Editá la palanca y elegí ",{"strong":["Activa = “No”"]},". Una palanca inactiva deja de aparecer en la Galería y en los formularios de objetivos."]},
			{"type":"callout","kind":"importante","title":"Importante","paragraphs":[["Una palanca inactiva no se puede reactivar desde la aplicación. Si lo necesitás, hay que hacerlo directamente en la lista de SharePoint."]]},
			{"type":"callout","kind":"rol","title":"Según tu rol","paragraphs":[["Solo el Administrador ve “Nueva palanca”, el lápiz de la fila y “Editar” en el detalle."]]}
		]
	},
	{
		id: 'c5',
		titulo: "5. Objetivos",
		anexo: false,
		bloques: [
			{"type":"callout","kind":"nota","title":"Nota — Resumen","paragraphs":[[{"strong":["Quién actúa:"]}," CargadorObjetivo y Administrador cargan; solo el Administrador edita."],[{"strong":["Cuándo:"]}," cuando el comité aprueba un objetivo."],[{"strong":["Resultado:"]}," el objetivo queda listo para cargarle iniciativas."]]},
			{"type":"h2","id":"c5-s1","text":"5.1 Cargar un objetivo"},
			{"type":"steps","items":[["En la Galería de palancas, presioná ",{"strong":["“Cargar objetivo”"]},". Desde el detalle de una palanca, el “+” de la sección de objetivos abre el mismo panel con la palanca ya elegida."],["Elegí la ",{"strong":["VP"]},". Es el primer campo y define qué datos se piden."],["Elegí ",{"strong":["Departamento"]}," y ",{"strong":["Gerencia"]}," (la lista de gerencias se filtra por el departamento)."],["Escribí el ",{"strong":["Nombre del objetivo"]}," (hasta 255 caracteres) y la ",{"strong":["Descripción"]},". El ícono “?” junto al nombre abre la guía de redacción."],["Elegí el ",{"strong":["Estado"]}," (viene en “No iniciada”)."],["Si la VP es la VP RRII, completá la sección ",{"strong":["“Planificación (VP RRII)”"]}," (ver 5.2)."],["Presioná ",{"strong":["“Guardar”"]}," y confirmá."]]},
			{"type":"figure","img":"administrador/objetivo-cargar","alt":"Panel “Cargar objetivo” con la VP RRII elegida y la sección Planificación."},
			{"type":"callout","kind":"importante","title":"Importante","paragraphs":[["La confirmación avisa: «Estás por cargar el objetivo aprobado en el comité. Una vez guardado, sólo el Administrador podrá modificarlo. ¿Querés continuar?». Revisá bien los datos antes de aceptar."]]},
			{"type":"h2","id":"c5-s2","text":"5.2 Planificación (solo VP RRII)"},
			{"type":"table","head":["Campo","Regla"],"rows":[[{"content":["Palanca"]},{"content":["Obligatorio. Solo se ofrecen palancas activas."]}],[{"content":["Duración"]},{"content":["Anual, Plurianual o Permanente."]}],[{"content":["Cantidad de años"]},{"content":["2, 3, 4 o 5. Solo aparece y es obligatorio si la duración es Plurianual."]}],[{"content":["Peso del objetivo en el Departamento (%)"]},{"content":["Obligatorio, de 0 a 100."]}],[{"content":["¿Es objetivo de la VP RRII?"]},{"content":["Interruptor, apagado por defecto. Marca los objetivos que cuentan para el VP."]}],[{"content":["Peso del objetivo para el VP (%)"]},{"content":["Obligatorio solo con el interruptor encendido, de 1 a 100. Si no: “Ingresá un valor entre 1 y 100.”."]}],[{"content":["Fecha de inicio y Fecha de compromiso"]},{"content":["La de compromiso no puede ser anterior a la de inicio."]}]]},
			{"type":"callout","kind":"nota","title":"Nota — Objetivos de otras VP","paragraphs":[["Si elegís otra VP, el departamento se llama “Departamento que colabora” y no se piden palanca, pesos ni fechas."]]},
			{"type":"h2","id":"c5-s3","text":"5.3 Editar un objetivo"},
			{"type":"p","content":["Desde el botón ",{"strong":["“Editar”"]}," del pie del detalle, o desde el lápiz de las secciones “Información del objetivo” y “Planificación”. En la edición la VP se ve en solo lectura."]},
			{"type":"figure","img":"administrador/objetivo-editar","alt":"Panel “Editar objetivo OBJ-15” con todos sus campos."},
			{"type":"p","content":["La confirmación avisa: «Estás por modificar el objetivo. Todo cambio requiere el visto bueno del VP. ¿Querés continuar?»."]},
			{"type":"callout","kind":"rol","title":"Según tu rol","paragraphs":[["CargadorObjetivo y Administrador ven “Cargar objetivo”. Solo el Administrador puede editar un objetivo, sus pesos y la marca “¿Es objetivo de la VP RRII?”. Los objetivos no se eliminan."]]}
		]
	},
	{
		id: 'c6',
		titulo: "6. Iniciativas",
		anexo: false,
		bloques: [
			{"type":"callout","kind":"nota","title":"Nota — Resumen","paragraphs":[[{"strong":["Quién actúa:"]}," Usuario, CargadorObjetivo y Administrador."],[{"strong":["Cuándo:"]}," cuando se define cómo se va a llevar adelante un objetivo."],[{"strong":["Resultado:"]}," la iniciativa queda cargada con sus resultados clave y lista para recibir tareas."]]},
			{"type":"h2","id":"c6-s1","text":"6.1 Cargar una iniciativa"},
			{"type":"steps","items":[["Presioná ",{"strong":["“Cargar iniciativa”"]}," en la bandeja de iniciativas. En el detalle de un objetivo, usá ese mismo botón del pie o el “+” de la sección “Iniciativas” (el objetivo ya viene elegido)."],["Elegí el ",{"strong":["Objetivo"]},". Se muestra como “ID · nombre”."],["Completá ",{"strong":["Nombre de la iniciativa"]}," (hasta 255 caracteres) y ",{"strong":["Descripción / impacto esperado"]},"."],["Elegí el ",{"strong":["Accountable"]},": una sola persona. Por defecto sos vos."],["Opcionalmente, elegí las ",{"strong":["Áreas involucradas"]},"."],["Elegí ",{"strong":["Fecha de inicio"]}," y ",{"strong":["Fecha de compromiso"]},". Tienen que estar dentro de las fechas del objetivo."],["Si el objetivo es de la VP RRII, cargá al menos un ",{"strong":["resultado clave"]}," (ver 6.2)."],["Presioná ",{"strong":["“Cargar iniciativa”"]}," y confirmá: «Estás por cargar la iniciativa. ¿Querés continuar?»."]]},
			{"type":"figure","img":"administrador/iniciativa-cargar","alt":"Panel “Cargar iniciativa” con el bloque de resultados clave."},
			{"type":"callout","kind":"nota","title":"Nota","paragraphs":[["Al cargar no se piden Estado ni Peso: la iniciativa nace en “No iniciada” y su peso se calcula solo."]]},
			{"type":"h2","id":"c6-s2","text":"6.2 Resultados clave de la iniciativa"},
			{"type":"p","content":["El bloque “Resultados clave” aparece solo si el objetivo es de la VP RRII. Cada resultado clave tiene:"]},
			{"type":"ul","items":[[{"strong":["Nombre"]}," (hasta 100 caracteres)."],[{"strong":["Tipo de medición:"]}," Cantidad, Porcentaje, Moneda o Indicador."],[{"strong":["Unidad"]}," (texto libre, hasta 20 caracteres), por ejemplo “estaciones”."],[{"strong":["Mínimo, Meta y Máximo:"]}," tiene que cumplirse Mínimo ≤ Meta ≤ Máximo, y el Máximo debe ser mayor que 0."]]},
			{"type":"p","content":["El “+” de la banda agrega otro resultado clave. Solo podés quitar los que todavía no se guardaron, y nunca el primero. Los guardados se pueden eliminar si la iniciativa tiene más de uno; solo pueden hacerlo el Administrador y el Accountable. No hay límite de cantidad. Al crearse, su valor proyectado toma el valor de la meta."]},
			{"type":"h2","id":"c6-s3","text":"6.3 Editar una iniciativa"},
			{"type":"p","content":["Desde el botón ",{"strong":["“Editar”"]}," del pie del detalle o el lápiz de “Información de la iniciativa”. El objetivo se ve en solo lectura: una iniciativa no puede cambiar de objetivo. Si hace falta, cancelala y cargá una nueva."]},
			{"type":"figure","img":"administrador/iniciativa-editar","alt":"Panel “Editar iniciativa” con sus resultados clave."},
			{"type":"h2","id":"c6-s4","text":"6.4 Cambiar el estado y el comentario ejecutivo"},
			{"type":"steps","items":[["En el detalle de la iniciativa, presioná ",{"strong":["“Cambiar estado”"]}," (o el lápiz de “Comentario ejecutivo”)."],["Elegí el nuevo ",{"strong":["Estado"]}," y escribí el ",{"strong":["Comentario ejecutivo"]},"."],["Confirmá: «Estás por cambiar el estado de la iniciativa \"[nombre]\" de [actual] a [nuevo]. ¿Querés continuar?»."]]},
			{"type":"figure","img":"administrador/iniciativa-cambiar-estado","alt":"Panel “Cambiar estado de la iniciativa”."},
			{"type":"p","content":["Se muestra siempre el último comentario ejecutivo; los anteriores quedan guardados como historial."]},
			{"type":"callout","kind":"rol","title":"Según tu rol","paragraphs":[["Cualquier rol salvo Visualizador puede cargar iniciativas. Editar, cambiar el estado y el comentario: CargadorObjetivo y Administrador sobre cualquier iniciativa; el Usuario, solo si es su Accountable. Si un Usuario carga una iniciativa y pone a otra persona como Accountable, después no puede editarla."]]}
		]
	},
	{
		id: 'c7',
		titulo: "7. Seguimiento de resultados clave",
		anexo: false,
		bloques: [
			{"type":"callout","kind":"nota","title":"Nota — Resumen","paragraphs":[[{"strong":["Quién actúa:"]}," el Accountable de la iniciativa, CargadorObjetivo y Administrador."],[{"strong":["Cuándo:"]}," cada vez que hay un nuevo valor del indicador."],[{"strong":["Resultado:"]}," se actualizan el estado del resultado clave y el avance de la iniciativa, del objetivo y de la palanca."]]},
			{"type":"h2","id":"c7-s1","text":"7.1 Registrar el seguimiento"},
			{"type":"steps","items":[["En el detalle de la iniciativa, sección “Resultados clave”, presioná el lápiz de la columna ",{"strong":["Seguimiento"]}," (“Registrar seguimiento”)."],["Revisá los datos de referencia: “Unidad · tipo” y “Mínimo · Meta · Máximo”."],["Cargá el ",{"strong":["Valor actual"]}," y el ",{"strong":["Valor proyectado al 31/12"]}," (obligatorio)."],["Opcionalmente, completá ",{"strong":["Fuente"]}," (hasta 100 caracteres), ",{"strong":["Evidencia (link)"]}," y ",{"strong":["Comentario"]}," (hasta 500 caracteres)."],["Presioná ",{"strong":["“Guardar”"]},". No hay confirmación previa; aparece «El resultado clave \"[nombre]\" se ha actualizado correctamente.»."]]},
			{"type":"figure","img":"administrador/rc-seguimiento","alt":"Panel “Seguimiento del resultado clave”."},
			{"type":"h2","id":"c7-s2","text":"7.2 Reglas del seguimiento"},
			{"type":"ul","items":[["Si borrás el valor actual, el resultado clave vuelve a “Sin dato” y aporta 0 %."],["El aporte cambia solo cuando el valor cruza un nivel (mínimo, meta o máximo). Si el nuevo valor queda en el mismo tramo que el anterior, el avance no se mueve aunque el valor haya mejorado."],["La evidencia es un link de hasta 255 caracteres, solo de sharepoint.com, office.com, microsoft.com, powerbi.com, outlook.com u onedrive.com. Si no: «Ingresá un link de SharePoint u Office 365.»."],["El comentario viene precargado con el último, con su fecha y autor."],["Se puede registrar seguimiento en cualquier estado de la iniciativa."],["El valor proyectado se guarda, pero el avance proyectado todavía no se muestra en ninguna pantalla."]]},
			{"type":"callout","kind":"tip","title":"Consejo","paragraphs":[["Después de guardar, mirá el “Avance” del encabezado de la iniciativa: se recalcula con el nuevo valor según las reglas de ",{"link":"c2/c2-s4","children":["2.4 Cómo se calcula el avance"]},"."]]}
		]
	},
	{
		id: 'c8',
		titulo: "8. Tareas",
		anexo: false,
		bloques: [
			{"type":"callout","kind":"nota","title":"Nota — Resumen","paragraphs":[[{"strong":["Quién actúa:"]}," Usuario, CargadorObjetivo y Administrador cargan; actualizan el responsable de la tarea, el Accountable de la iniciativa, CargadorObjetivo y Administrador."],[{"strong":["Cuándo:"]}," para planificar y seguir las acciones de una iniciativa."],[{"strong":["Resultado:"]}," la tarea queda asignada y con su historial de avance."]]},
			{"type":"h2","id":"c8-s1","text":"8.1 Cargar una tarea"},
			{"type":"steps","items":[["Presioná ",{"strong":["“Cargar tarea”"]}," en la bandeja de tareas o en el pie del detalle de una iniciativa (la iniciativa ya viene elegida)."],["Elegí la ",{"strong":["Iniciativa"]},". Solo se ofrecen las que no están Finalizadas ni Canceladas. El ",{"strong":["Objetivo"]}," se completa solo."],["Completá ",{"strong":["Nombre de la tarea"]}," (hasta 100 caracteres), ",{"strong":["Responsable"]}," (una persona, de cualquier departamento) y ",{"strong":["Descripción"]},"."],["Elegí al menos un área en ",{"strong":["Áreas involucradas"]}," y, si querés, la ",{"strong":["Prioridad"]}," (Alta, Media o Baja)."],["Elegí ",{"strong":["Fecha de inicio"]}," y ",{"strong":["Fecha de compromiso"]},", dentro de las fechas de la iniciativa."],["Indicá si ",{"strong":["Requiere inversión"]},". Si elegís “Sí”, se habilita el presupuesto (ver ",{"link":"c10","children":["capítulo 10"]},")."],["Presioná ",{"strong":["“Cargar tarea”"]}," y confirmá: «Estás por cargar la tarea y asignarla a [responsable]. ¿Querés continuar?»."]]},
			{"type":"figure","img":"administrador/tarea-cargar","alt":"Panel “Cargar tarea” con “Requiere inversión” en Sí y la sección Presupuesto."},
			{"type":"callout","kind":"importante","title":"Importante — Tope de 20 tareas","paragraphs":[["Una iniciativa admite como máximo ",{"strong":["20 tareas no canceladas"]},". Al llegar al tope, o si la iniciativa está Finalizada o Cancelada, el botón “Cargar tarea” del detalle se deshabilita."]]},
			{"type":"p","content":["La tarea nace en “No iniciada” con 0 % de avance, y su historial registra la entrada “Tarea cargada.”."]},
			{"type":"h2","id":"c8-s2","text":"8.2 Editar una tarea"},
			{"type":"p","content":["Desde el botón ",{"strong":["“Editar”"]}," del pie del detalle o el lápiz de “Información de la tarea”. Iniciativa y Objetivo se ven en solo lectura, y el estado y el avance no se cambian desde acá. Una tarea Cancelada no se puede editar."]},
			{"type":"figure","img":"administrador/tarea-editar","alt":"Panel “Editar tarea”."},
			{"type":"h2","id":"c8-s3","text":"8.3 Registrar el avance"},
			{"type":"steps","items":[["En el detalle de la tarea, presioná ",{"strong":["“Registrar avance”"]},"."],["Elegí el ",{"strong":["Estado"]}," y cargá el ",{"strong":["Avance (%)"]},", un número entero de 0 a 100."],["Escribí el ",{"strong":["Comentario ejecutivo"]}," (hasta 500 caracteres)."],["Presioná ",{"strong":["“Aceptar”"]},". Aparece «El avance de la tarea \"[nombre]\" se ha actualizado correctamente.»."]]},
			{"type":"figure","img":"administrador/tarea-registrar-avance","alt":"Panel “Registrar avance” de la tarea."},
			{"type":"h3","text":"Finalizar, cancelar y reabrir"},
			{"type":"ul","items":[[{"strong":["Finalizar:"]}," al elegir “Finalizada”, el avance pasa a 100 % y se pide la ",{"strong":["Fecha de finalización"]}," (no puede ser anterior al inicio ni futura). Se confirma con «Estás por finalizar la tarea [nombre]. El avance pasa a 100 %. Podés reabrirla más adelante. ¿Querés continuar?»."],[{"strong":["Cancelar:"]}," «Estás por cancelar la tarea [nombre]. Deja de contar en la iniciativa. ¿Querés continuar?». Una tarea cancelada no se puede editar ni reabrir."],[{"strong":["Reabrir:"]}," en una tarea Finalizada, “Registrar avance” solo ofrece pasar a “En curso”. Para corregir la fecha de finalización, reabrí la tarea y volvé a finalizarla."]]},
			{"type":"h2","id":"c8-s4","text":"8.4 Historial de avance"},
			{"type":"p","content":["El botón ",{"strong":["“Historial de avance”"]}," muestra cada actualización, de la más reciente a la más antigua: fecha, estado, porcentaje, autor y comentario. Las entradas no se editan ni se borran."]},
			{"type":"figure","img":"administrador/tarea-historial-avance","alt":"Panel “Historial de avance” de la tarea."},
			{"type":"callout","kind":"rol","title":"Según tu rol","paragraphs":[["Cargar tareas: Usuario, CargadorObjetivo y Administrador. Editar y registrar avance: CargadorObjetivo y Administrador sobre cualquier tarea; el Usuario, solo si es el responsable de la tarea o el Accountable de su iniciativa. Todos los roles ven el historial. Las tareas no se eliminan."]]}
		]
	},
	{
		id: 'c9',
		titulo: "9. Riesgos y decisiones",
		anexo: false,
		bloques: [
			{"type":"callout","kind":"nota","title":"Nota — Resumen","paragraphs":[[{"strong":["Quién actúa:"]}," quien puede actualizar la tarea (responsable, Accountable de la iniciativa, CargadorObjetivo y Administrador)."],[{"strong":["Cuándo:"]}," cuando aparece algo que puede afectar la tarea."],[{"strong":["Resultado:"]}," el riesgo queda visible en la tarea y en la iniciativa; si requiere decisión, cuenta como decisión pendiente."]]},
			{"type":"h2","id":"c9-s1","text":"9.1 Cargar un riesgo"},
			{"type":"steps","items":[["En el detalle de la tarea, presioná ",{"strong":["“Cargar riesgo”"]},"."],["Escribí la ",{"strong":["Descripción"]},". El estado es “Activo” y no se puede cambiar al cargar."],["En ",{"strong":["Requiere decisión"]},", elegí “Sí” si hace falta que alguien decida algo. Entonces completá ",{"strong":["Decisión necesaria"]}," (qué se necesita y de quién) y ",{"strong":["Fecha límite de la decisión"]},"."],["Presioná ",{"strong":["“Guardar”"]},"."]]},
			{"type":"figure","img":"administrador/riesgo-cargar","alt":"Panel “Cargar riesgo” con “Requiere decisión” en Sí."},
			{"type":"callout","kind":"nota","title":"Nota","paragraphs":[["La fecha límite no puede ser anterior a hoy: «La fecha límite no puede ser anterior a hoy.». No se pueden cargar riesgos si la tarea o su iniciativa están Finalizadas o Canceladas."]]},
			{"type":"h2","id":"c9-s2","text":"9.2 Escalar o resolver un riesgo"},
			{"type":"p","content":["Con el lápiz de la columna ",{"strong":["Acción"]}," en la tabla de riesgos se abre “Editar riesgo”. Desde ahí podés cambiar el estado a ",{"strong":["Escalado"]}," o ",{"strong":["Resuelto"]},", o completar la decisión."]},
			{"type":"figure","img":"administrador/riesgo-editar","alt":"Panel “Editar riesgo” con la decisión cargada."},
			{"type":"ul","items":[["Una vez guardada una decisión, “Requiere decisión” queda fijo en “Sí”."],["Un riesgo Resuelto queda en solo lectura y ya no muestra el lápiz."],["Los riesgos de una tarea Cancelada quedan en solo lectura."],["Los riesgos y las decisiones no se eliminan."]]},
			{"type":"h2","id":"c9-s3","text":"9.3 Riesgos en la iniciativa"},
			{"type":"p","content":["La sección ",{"strong":["“Riesgos de sus tareas”"]}," del detalle de la iniciativa reúne los riesgos Activos y Escalados de sus tareas no canceladas. La flecha de cada fila lleva a la tarea. Los ",{"strong":["“Indicadores de las tareas”"]}," cuentan los riesgos activos, los escalados y las ",{"strong":["decisiones pendientes"]}," (riesgos que requieren decisión y no están Resueltos)."]}
		]
	},
	{
		id: 'c10',
		titulo: "10. Presupuesto de la tarea",
		anexo: false,
		bloques: [
			{"type":"callout","kind":"nota","title":"Nota — Resumen","paragraphs":[[{"strong":["Quién actúa:"]}," el responsable de la tarea, el Accountable de su iniciativa y el Administrador."],[{"strong":["Cuándo:"]}," cuando una tarea requiere inversión."],[{"strong":["Resultado:"]}," la tarea registra su presupuesto aprobado, el monto de cada CECO y lo ejecutado."]]},
			{"type":"h2","id":"c10-s1","text":"10.1 Habilitar el presupuesto y cargar los CECO"},
			{"type":"steps","items":[["En el alta o la edición de la tarea, elegí ",{"strong":["Requiere inversión = “Sí”"]},"."],["Opcionalmente, cargá el ",{"strong":["Presupuesto aprobado (USD)"]},": mayor que 0, con hasta 2 decimales."],["Con ",{"strong":["“Agregar CECO”"]},", cargá cada centro de costo y su ",{"strong":["Monto (USD)"]},": mayor que 0, con hasta 2 decimales. El CECO es texto libre (hasta 100 caracteres), puede ser de otra VP y no se puede repetir en la misma tarea. Podés guardar la tarea sin CECO y cargarlos después."],["Guardá la tarea."]]},
			{"type":"figure","img":"administrador/tarea-cargar","alt":"Panel “Cargar tarea” con “Requiere inversión” en Sí y una fila de CECO con su Monto (USD)."},
			{"type":"callout","kind":"importante","title":"Importante — Tope de los montos","paragraphs":[["Si la tarea tiene presupuesto aprobado, la suma de los montos de los CECO no puede superarlo: «La suma de los montos no puede superar el presupuesto aprobado.». Si cargás el aprobado después de los CECO, no puede ser menor que esa suma: «El presupuesto aprobado no puede ser menor que la suma de los montos.». Sin aprobado, los montos no se validan contra nada."]]},
			{"type":"h3","text":"Qué se puede cambiar después de guardar"},
			{"type":"ul","items":[[{"strong":["Monto de un CECO:"]}," se puede corregir desde “Editar” de la tarea, incluso por debajo de lo que ya se ejecutó en ese CECO."],[{"strong":["Nombre del CECO:"]}," no se edita, y los CECO guardados no se pueden quitar."],[{"strong":["Presupuesto aprobado:"]}," se carga una sola vez y no se modifica: «El presupuesto aprobado ya está cargado y no se puede modificar.»."],[{"strong":["Requiere inversión:"]}," no se puede volver a “No” si ya hay aprobado, CECO o ejecuciones."]]},
			{"type":"figure","img":"administrador/tarea-editar","alt":"Panel “Editar tarea”: el nombre del CECO en solo lectura y su monto editable."},
			{"type":"h2","id":"c10-s2","text":"10.2 Ver el presupuesto"},
			{"type":"p","content":["La sección ",{"strong":["“Presupuesto”"]}," del detalle de la tarea muestra:"]},
			{"type":"ul","items":[[{"strong":["Presupuesto aprobado"]},", ",{"strong":["Presupuesto ejecutado"]}," (la suma de las ejecuciones) y ",{"strong":["Saldo"]}," (aprobado − ejecutado). Un saldo negativo se muestra en rojo."],["La tabla de ",{"strong":["CECO"]}," con su ",{"strong":["Monto"]}," y su ",{"strong":["Ejecutado"]},", que es la suma de las ejecuciones registradas sobre ese CECO. No hay saldo por CECO: el saldo es uno solo, el de la tarea."]]},
			{"type":"callout","kind":"nota","title":"Nota — Ejecuciones anteriores","paragraphs":[["Las ejecuciones registradas antes de que existiera la elección de CECO no pertenecen a ningún CECO: cuentan en el “Presupuesto ejecutado” de la tarea, pero no en la columna “Ejecutado” de la tabla. Por eso la suma de esa columna puede ser menor que el ejecutado de la tarea."]]},
			{"type":"figure","img":"administrador/tarea-detalle-completo","alt":"Sección Presupuesto del detalle de la tarea, con aprobado, ejecutado, saldo y la tabla de CECO con Monto y Ejecutado."},
			{"type":"h2","id":"c10-s3","text":"10.3 Registrar una ejecución"},
			{"type":"steps","items":[["En la sección “Presupuesto”, presioná ",{"strong":["“Registrar ejecución”"]},"."],["Elegí el ",{"strong":["CECO"]}," sobre el que se registra la ejecución. Si no lo elegís: «Elegí el CECO.»."],["Cargá el ",{"strong":["Monto (USD)"]},": mayor que 0, con hasta 2 decimales. No hay tope por CECO."],["Escribí un ",{"strong":["Comentario"]},". Es obligatorio si la ejecución deja el ejecutado de la tarea por encima del aprobado, o si la tarea no tiene aprobado: «Explicá el motivo: la ejecución supera el presupuesto aprobado.»."],["Presioná ",{"strong":["“Registrar ejecución”"]},"."]]},
			{"type":"callout","kind":"importante","title":"Importante","paragraphs":[["Sin CECO cargados no se puede registrar una ejecución: primero cargá al menos un CECO desde “Editar” de la tarea."]]},
			{"type":"figure","img":"administrador/presupuesto-registrar-ejecucion","alt":"Panel “Registrar ejecución” con el CECO elegido, el monto y el comentario."},
			{"type":"h2","id":"c10-s4","text":"10.4 Historial de presupuesto"},
			{"type":"p","content":["El botón ",{"strong":["“Historial de presupuesto”"]}," lista cada ejecución con su autor, monto, CECO, comentario y fecha, por ejemplo “Francisco Vignardel registró una ejecución · USD 500,00 · CECO 2222”. Las ejecuciones anteriores a la elección de CECO se muestran sin CECO. Las entradas no se editan ni se borran."]},
			{"type":"figure","img":"administrador/presupuesto-historial","alt":"Panel “Historial de presupuesto”."},
			{"type":"h2","id":"c10-s5","text":"10.5 Presupuesto de la iniciativa"},
			{"type":"p","content":["La sección “Presupuesto” del detalle de la iniciativa suma el aprobado, el ejecutado y el saldo de sus tareas no canceladas, con el desglose por CECO (monto y ejecutado). Los CECO con el mismo código se agrupan aunque difieran en mayúsculas o espacios. Esta sección es de solo lectura."]},
			{"type":"callout","kind":"rol","title":"Según tu rol","paragraphs":[["Cargar el presupuesto, corregir los montos de los CECO y registrar ejecuciones: el Administrador, y Usuario o CargadorObjetivo solo si son el responsable de la tarea o el Accountable de su iniciativa. El historial lo ven todos los roles."]]}
		]
	},
	{
		id: 'c11',
		titulo: "11. Mensajes y preguntas frecuentes",
		anexo: false,
		bloques: [
			{"type":"h2","id":"c11-s1","text":"11.1 Mensajes de confirmación"},
			{"type":"table","head":["Acción","Mensaje"],"rows":[[{"content":["Nueva palanca"]},{"content":["Estás por agregar la palanca \"[nombre]\". ¿Querés continuar?"]}],[{"content":["Editar palanca"]},{"content":["Estás por guardar los cambios de la palanca \"[nombre]\". ¿Querés continuar?"]}],[{"content":["Cargar objetivo"]},{"content":["Estás por cargar el objetivo aprobado en el comité. Una vez guardado, sólo el Administrador podrá modificarlo. ¿Querés continuar?"]}],[{"content":["Editar objetivo"]},{"content":["Estás por modificar el objetivo. Todo cambio requiere el visto bueno del VP. ¿Querés continuar?"]}],[{"content":["Cargar iniciativa"]},{"content":["Estás por cargar la iniciativa. ¿Querés continuar?"]}],[{"content":["Editar iniciativa"]},{"content":["Estás por guardar los cambios de la iniciativa. ¿Querés continuar?"]}],[{"content":["Cambiar estado de la iniciativa"]},{"content":["Estás por cambiar el estado de la iniciativa \"[nombre]\" de [actual] a [nuevo]. ¿Querés continuar?"]}],[{"content":["Cargar tarea"]},{"content":["Estás por cargar la tarea y asignarla a [responsable]. ¿Querés continuar?"]}],[{"content":["Editar tarea"]},{"content":["Estás por guardar los cambios de la tarea. ¿Querés continuar?"]}],[{"content":["Finalizar tarea"]},{"content":["Estás por finalizar la tarea [nombre]. El avance pasa a 100 %. Podés reabrirla más adelante. ¿Querés continuar?"]}],[{"content":["Cancelar tarea"]},{"content":["Estás por cancelar la tarea [nombre]. Deja de contar en la iniciativa. ¿Querés continuar?"]}]]},
			{"type":"h2","id":"c11-s2","text":"11.2 Avisos y errores"},
			{"type":"table","head":["Mensaje","Cuándo aparece","Qué hacer"],"rows":[[{"content":["Este campo es obligatorio."]},{"content":["Al guardar con un campo obligatorio vacío."]},{"content":["Completá el campo marcado en rojo."]}],[{"content":["Ingresá un valor entre 1 y 100."]},{"content":["Peso del objetivo para el VP fuera de rango."]},{"content":["Corregí el porcentaje."]}],[{"content":["Ingresá un link de SharePoint u Office 365."]},{"content":["Evidencia de un resultado clave con un dominio no permitido."]},{"content":["Usá un link de SharePoint, OneDrive, Power BI u Office."]}],[{"content":["La fecha límite no puede ser anterior a hoy."]},{"content":["Al cargar la decisión de un riesgo."]},{"content":["Elegí una fecha de hoy en adelante."]}],[{"content":["Este CECO ya está cargado en la tarea."]},{"content":["Al repetir un CECO."]},{"content":["Usá otro CECO o corregí el monto del existente."]}],[{"content":["La suma de los montos no puede superar el presupuesto aprobado."]},{"content":["Al cargar o corregir montos de CECO en una tarea con aprobado."]},{"content":["Ajustá los montos para que no superen el aprobado."]}],[{"content":["El presupuesto aprobado no puede ser menor que la suma de los montos."]},{"content":["Al cargar el aprobado en una tarea que ya tiene CECO."]},{"content":["Cargá un aprobado igual o mayor que la suma de los montos, o corregí los montos."]}],[{"content":["Elegí el CECO."]},{"content":["Al registrar una ejecución sin elegir CECO."]},{"content":["Elegí el CECO en el desplegable."]}],[{"content":["Explicá el motivo: la ejecución supera el presupuesto aprobado."]},{"content":["Ejecución que supera el aprobado, o tarea sin aprobado."]},{"content":["Escribí el comentario."]}],[{"content":["El presupuesto aprobado ya está cargado y no se puede modificar."]},{"content":["Al intentar cambiar el aprobado."]},{"content":["El aprobado no se amplía; consultá al Administrador."]}],[{"content":["No tenés permiso para realizar esta acción."]},{"content":["Al guardar, si tu permiso cambió mientras tenías la aplicación abierta."]},{"content":["Recargá la página; si necesitás el permiso, pedíselo al Administrador."]}],[{"content":["No tenés acceso a esta aplicación."]},{"content":["Al entrar sin rol asignado."]},{"content":["Pedí acceso al Administrador."]}],[{"content":["No se pudieron cargar tus permisos."]},{"content":["Falla al leer tu rol."]},{"content":["Recargá la página. Si persiste, avisá al Administrador."]}],[{"content":["No se pudo guardar … / No se pudieron cargar …"]},{"content":["Falla de comunicación con SharePoint."]},{"content":["Volvé a intentarlo: el panel conserva lo que cargaste y el reintento no duplica."]}]]},
			{"type":"h2","id":"c11-s3","text":"11.3 Preguntas frecuentes"},
			{"type":"faq","question":"No veo el botón para cargar o editar algo. ¿Por qué?","answer":[["Tu rol no tiene permiso para esa acción, o no sos el Accountable o el responsable del elemento. Revisá la ",{"link":"a1","children":["matriz de permisos"]},"."]]},
			{"type":"faq","question":"¿Por qué el botón “Cargar tarea” está deshabilitado?","answer":[["La iniciativa ya tiene 20 tareas no canceladas, o está Finalizada o Cancelada."]]},
			{"type":"faq","question":"¿Por qué el avance de la iniciativa no cambió después de actualizar una tarea?","answer":[["El avance de la iniciativa se calcula solo con sus resultados clave. Registrá el seguimiento del resultado clave (capítulo 7)."]]},
			{"type":"faq","question":"Cargué un valor mejor en un resultado clave y el avance no cambió.","answer":[["El aporte no se prorratea: solo cambia cuando el valor alcanza el mínimo, la meta o el máximo. Por ejemplo, con mínimo 8 y meta 10, pasar de 8 a 9 sigue aportando 60 %; al llegar a 10 pasa a 80 % (ver 2.4)."]]},
			{"type":"faq","question":"¿Cómo elimino una iniciativa, una tarea o un objetivo?","answer":[["No se eliminan. Las iniciativas y tareas se cancelan; las palancas se inactivan. Los objetivos se pueden pasar a “Finalizado incumplido”."]]},
			{"type":"faq","question":"Me equivoqué de objetivo al cargar una iniciativa.","answer":[["Una iniciativa no puede cambiar de objetivo. Cancelala y cargala de nuevo en el objetivo correcto."]]},
			{"type":"faq","question":"Una iniciativa aporta a dos objetivos. ¿Cómo la cargo?","answer":[["Cargala dos veces, una en cada objetivo."]]},
			{"type":"faq","question":"Finalicé una tarea por error.","answer":[["Abrí “Registrar avance” y pasala a “En curso”. El avance queda en 100 % y lo podés modificar."]]},
			{"type":"faq","question":"¿Por qué un 60 % aparece en rojo?","answer":[["Los porcentajes se redondean para mostrarse, pero el color usa el valor exacto. Un 59,6 % se ve como “60 %” en rojo."]]},
			{"type":"faq","question":"¿Puedo cargar un CECO de otra VP?","answer":[["Sí. El CECO es texto libre y puede ser de cualquier VP."]]},
			{"type":"faq","question":"¿Puedo ampliar el presupuesto aprobado de una tarea?","answer":[["No. Una vez cargado queda fijo. Si la ejecución lo supera, el saldo queda negativo y se pide un comentario que lo explique. Lo que sí podés corregir son los montos de los CECO, siempre que su suma no supere el aprobado."]]}
		]
	},
	{
		id: 'a1',
		titulo: "Anexo A. Matriz de permisos por rol",
		anexo: true,
		bloques: [
			{"type":"p","content":["Resume qué puede hacer cada rol. Usá los botones para ver un solo rol. “Si es responsable” se refiere al responsable de la tarea o al Accountable de su iniciativa."]},
			{"type":"table","id":"matriz","head":["Acción","Visualizador","Usuario","CargadorObjetivo","Administrador"],"rows":[[{"content":["Ver, buscar, filtrar, actualizar y navegar"]},{"content":["Sí"],"tone":"si"},{"content":["Sí"],"tone":"si"},{"content":["Sí"],"tone":"si"},{"content":["Sí"],"tone":"si"}],[{"content":["Ver historial de avance y de presupuesto"]},{"content":["Sí"],"tone":"si"},{"content":["Sí"],"tone":"si"},{"content":["Sí"],"tone":"si"},{"content":["Sí"],"tone":"si"}],[{"content":["Ver los pesos de las iniciativas"]},{"content":["No"],"tone":"no"},{"content":["No"],"tone":"no"},{"content":["Sí"],"tone":"si"},{"content":["Sí"],"tone":"si"}],[{"content":["Cargar, editar e inactivar palancas"]},{"content":["No"],"tone":"no"},{"content":["No"],"tone":"no"},{"content":["No"],"tone":"no"},{"content":["Sí"],"tone":"si"}],[{"content":["Cargar objetivos"]},{"content":["No"],"tone":"no"},{"content":["No"],"tone":"no"},{"content":["Sí"],"tone":"si"},{"content":["Sí"],"tone":"si"}],[{"content":["Editar objetivos, sus pesos y la marca VP RRII"]},{"content":["No"],"tone":"no"},{"content":["No"],"tone":"no"},{"content":["No"],"tone":"no"},{"content":["Sí"],"tone":"si"}],[{"content":["Cargar iniciativas con sus resultados clave"]},{"content":["No"],"tone":"no"},{"content":["Sí"],"tone":"si"},{"content":["Sí"],"tone":"si"},{"content":["Sí"],"tone":"si"}],[{"content":["Editar iniciativa, cambiar estado y comentario ejecutivo"]},{"content":["No"],"tone":"no"},{"content":["Si es Accountable"]},{"content":["Sí"],"tone":"si"},{"content":["Sí"],"tone":"si"}],[{"content":["Registrar seguimiento de resultados clave"]},{"content":["No"],"tone":"no"},{"content":["Si es Accountable"]},{"content":["Sí"],"tone":"si"},{"content":["Sí"],"tone":"si"}],[{"content":["Cargar tareas"]},{"content":["No"],"tone":"no"},{"content":["Sí"],"tone":"si"},{"content":["Sí"],"tone":"si"},{"content":["Sí"],"tone":"si"}],[{"content":["Editar tarea y registrar avance"]},{"content":["No"],"tone":"no"},{"content":["Si es responsable"]},{"content":["Sí"],"tone":"si"},{"content":["Sí"],"tone":"si"}],[{"content":["Cargar y editar riesgos"]},{"content":["No"],"tone":"no"},{"content":["Si es responsable"]},{"content":["Sí"],"tone":"si"},{"content":["Sí"],"tone":"si"}],[{"content":["Cargar presupuesto y registrar ejecuciones"]},{"content":["No"],"tone":"no"},{"content":["Si es responsable"]},{"content":["Si es responsable"]},{"content":["Sí"],"tone":"si"}],[{"content":["Ver el acceso “ABM” en la página principal"]},{"content":["No"],"tone":"no"},{"content":["No"],"tone":"no"},{"content":["No"],"tone":"no"},{"content":["Sí"],"tone":"si"}]]}
		]
	},
	{
		id: 'a2',
		titulo: "Anexo B. Glosario",
		anexo: true,
		bloques: [
			{"type":"table","head":["Término","Definición"],"rows":[[{"content":["Accountable"]},{"content":["Persona que rinde cuentas por una iniciativa. Hay uno solo por iniciativa."]}],[{"content":["Aporte"]},{"content":["Porcentaje con que un resultado clave contribuye al avance de su iniciativa: 0 %, 60 %, 80 % o 100 %, según el nivel que alcanzó."]}],[{"content":["Avance"]},{"content":["Porcentaje de progreso. En iniciativas, objetivos y palancas se calcula con los resultados clave; en tareas se carga a mano."]}],[{"content":["CECO"]},{"content":["Centro de costo que financia parte del presupuesto de una tarea, con un monto propio."]}],[{"content":["Comentario ejecutivo"]},{"content":["Resumen de la situación de una iniciativa o tarea. Se muestra el último."]}],[{"content":["Cumplimiento"]},{"content":["Aporte de un resultado clave al avance según el nivel que alcanzó: 0 %, 60 %, 80 % o 100 %."]}],[{"content":["Decisión pendiente"]},{"content":["Riesgo que requiere una decisión y todavía no está Resuelto."]}],[{"content":["Iniciativa"]},{"content":["Unidad principal de gestión que lleva adelante un objetivo."]}],[{"content":["Mínimo, Meta, Máximo"]},{"content":["Umbrales de un resultado clave que definen su estado y su aporte."]}],[{"content":["Monto (de un CECO)"]},{"content":["Parte del presupuesto de una tarea asignada a un CECO. Se puede corregir; con aprobado cargado, la suma de los montos no lo supera."]}],[{"content":["Objetivo de otra VP"]},{"content":["Objetivo de otra vicepresidencia en el que colabora la VP RRII. No tiene avance."]}],[{"content":["Palanca estratégica"]},{"content":["Gran línea de la estrategia que agrupa objetivos de la VP RRII."]}],[{"content":["Peso"]},{"content":["Importancia relativa de un objetivo, iniciativa o resultado clave."]}],[{"content":["Resultado clave"]},{"content":["Indicador medible de una iniciativa de la VP RRII."]}],[{"content":["Riesgo"]},{"content":["Problema que puede afectar una tarea."]}],[{"content":["Saldo"]},{"content":["Presupuesto aprobado menos ejecutado. Puede ser negativo."]}],[{"content":["Tarea"]},{"content":["Acción concreta de una iniciativa, con un responsable."]}],[{"content":["VP RRII"]},{"content":["Vicepresidencia de Relaciones Institucionales."]}]]}
		]
	},
	{
		id: 'a3',
		titulo: "Anexo C. Funciones próximamente",
		anexo: true,
		bloques: [
			{"type":"p","content":["Estas funciones están previstas en la especificación funcional, pero todavía no están disponibles en la aplicación."]},
			{"type":"callout","kind":"pendiente","title":"Próximamente","paragraphs":[["El contenido de este anexo se actualizará a medida que se habiliten las funciones."]]},
			{"type":"table","head":["Función","Situación actual"],"rows":[[{"content":["Tablero VP"]},{"content":["El acceso de la página principal no lleva a ninguna pantalla. El avance ponderado de la VP no se muestra todavía."]}],[{"content":["ABM de usuarios y estructura"]},{"content":["El acceso (solo Administrador) no lleva a ninguna pantalla. Altas, bajas y cambios de rol se hacen en SharePoint; departamentos y gerencias, en sus listas."]}],[{"content":["Alertas"]},{"content":["No hay avisos de tareas vencidas, próximas a vencer o sin actualizar, ni mail por riesgo escalado."]}],[{"content":["Avance proyectado"]},{"content":["El valor proyectado de los resultados clave se guarda, pero el avance proyectado no se muestra."]}],[{"content":["Historial de seguimientos del resultado clave"]},{"content":["Solo se ve el último comentario de seguimiento."]}],[{"content":["Parámetros"]},{"content":["Los umbrales de color y el tope de 20 tareas son fijos."]}],[{"content":["Cumplimiento homologado y cierre del período"]},{"content":["Sin pantalla."]}]]}
		]
	}
];
