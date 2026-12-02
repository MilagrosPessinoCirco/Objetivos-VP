// Reemplaza textos de datos de prueba (nombres y descripciones) desde la UI, con los cambios de edit-data.json.
// ATENCION: GUARDA en SharePoint. Usar solo contra el sitio de desarrollo y con los cambios revisados.
// Solo toca los campos de texto indicados; si una validacion de otro campo bloquea el guardado, cancela e informa.
//
// Uso: node tools/playwright/edit-data.mjs PAL-6,OBJ-15   (claves de edit-data.json)
//      node tools/playwright/edit-data.mjs all
// Requiere `npm start` corriendo y un rol con permiso de edicion (Administrador).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { goRoute, launchApp, openApp, SesionVencidaError, waitIdle } from './lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const CAMBIOS = JSON.parse(fs.readFileSync(path.join(here, 'edit-data.json'), 'utf8'));

// Los labels obligatorios terminan en "*".
const label = (texto) => new RegExp(`^${texto.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}\\s*\\*?$`);
const id2 = (id) => String(id).padStart(2, '0');

// Por tipo: prefijo de la clave, ruta, boton de guardado, si pide confirmacion y como se mapean los campos.
const TIPOS = {
	palanca: { prefijo: 'PAL', ruta: (c) => `/palanca/${c.id}`, guardar: 'Guardar', confirma: true,
		campos: (c) => [['Nombre', c.nombre], ['Descripción', c.descripcion]] },
	objetivo: { prefijo: 'OBJ', ruta: (c) => `/objetivo/${c.id}`, guardar: 'Guardar', confirma: true,
		campos: (c) => [['Nombre del objetivo', c.nombre], ['Descripción', c.descripcion]] },
	iniciativa: { prefijo: 'INI', ruta: (c) => `/iniciativa/${c.id}`, guardar: 'Guardar cambios', confirma: true,
		campos: (c) => [['Nombre de la iniciativa', c.nombre], ['Descripción / impacto esperado', c.descripcion],
			...(c.resultadosClave ?? []).flatMap((rc, i) => [[`Resultado clave ${i + 1}`, rc.nombre], ['Unidad', rc.unidad, i]])] },
	tarea: { prefijo: 'TAR', ruta: (c) => `/tarea/${c.id}`, guardar: 'Guardar cambios', confirma: true,
		campos: (c) => [['Nombre de la tarea', c.nombre], ['Descripción', c.descripcion], ['¿Qué habilita?', c.habilita]] },
	riesgo: { prefijo: 'RSK', ruta: (c) => `/tarea/${c.tarea}`, guardar: 'Guardar', confirma: false,
		abrir: (page, c) => page.getByRole('button', { name: new RegExp(`^Editar riesgo RSK-0*${c.id}$`) }).first(),
		campos: (c) => [['Descripción', c.descripcion], ['Decisión necesaria', c.decision]] },
};
// Mismo formato que muestra la app: PAL-6 sin cero a la izquierda; el resto con dos digitos (OBJ-03, RSK-06).
const clave = (c) => `${TIPOS[c.tipo].prefijo}-${c.tipo === 'palanca' ? c.id : id2(c.id)}`;

const sel = (process.argv[2] ?? '').split(',').map((s) => s.trim()).filter(Boolean);
const todo = sel.includes('all') ? CAMBIOS : CAMBIOS.filter((c) => sel.includes(clave(c)));
if (!todo.length) {
	console.error(`Indicá claves separadas por coma o "all". Disponibles: ${CAMBIOS.map(clave).join(', ')}`);
	process.exit(1);
}

const { page, close } = await launchApp();
const panel = () => page.locator('.ms-Panel.is-open').last();

async function cerrarPaneles() {
	for (let i = 0; i < 4 && await page.locator('.ms-Panel.is-open, .ms-Modal.is-open').count(); i++) {
		const btn = page.locator('.ms-Panel.is-open, .ms-Modal.is-open').last().getByRole('button', { name: /^(Cancelar|Cerrar)$/ }).last();
		if (await btn.count()) await btn.click().catch(() => page.keyboard.press('Escape'));
		else await page.keyboard.press('Escape');
		await page.waitForTimeout(700);
	}
}

async function aplicar(c) {
	const tipo = TIPOS[c.tipo];
	await goRoute(page, tipo.ruta(c));
	// Hay varios "Editar" (lapices de seccion y pie): el del pie es el ultimo.
	await (tipo.abrir ? tipo.abrir(page, c) : page.getByRole('button', { name: 'Editar', exact: true }).last()).click();
	await panel().waitFor({ state: 'visible', timeout: 15000 });
	await waitIdle(page);
	await page.waitForTimeout(1200);

	const campos = tipo.campos(c).filter(([, valor]) => valor !== undefined);
	const antes = [];
	for (const [texto, valor, nth = 0] of campos) {
		const input = panel().getByLabel(label(texto)).nth(nth);
		await input.waitFor({ state: 'visible', timeout: 10000 });
		antes.push(await input.inputValue());
		await input.fill(valor);
	}
	await panel().getByRole('button', { name: tipo.guardar, exact: true }).last().click();
	await page.waitForTimeout(1200);
	if (tipo.confirma) {
		const modal = page.locator('.ms-Modal.is-open').filter({ has: page.getByRole('button', { name: 'Aceptar' }) }).last();
		if (!(await modal.count())) {
			const errores = (await panel().innerText()).split('\n').filter((l) => /obligatori|Ingres|debe|No puede|Elegí/i.test(l));
			throw new Error(`no se pudo guardar (validación): ${[...new Set(errores)].join(' | ')}`);
		}
		await modal.getByRole('button', { name: 'Aceptar' }).click();
	}
	await panel().waitFor({ state: 'hidden', timeout: 30000 });
	return `${JSON.stringify(antes)} -> ${JSON.stringify(campos.map(([, valor]) => valor))}`;
}

let ok = 0, fallas = 0;
try {
	await openApp(page, '');
	for (const c of todo) {
		try {
			console.log(`OK    ${clave(c)}: ${await aplicar(c)}`);
			ok++;
		} catch (e) {
			fallas++;
			console.log(`FALLA ${clave(c)}: ${e.message.split('\n')[0]}`);
		} finally {
			await cerrarPaneles().catch(() => {});
		}
	}
} catch (e) {
	console.error(e.message);
	process.exitCode = e instanceof SesionVencidaError ? 2 : 1;
} finally {
	await close();
}
console.log(`Terminado: ${ok} OK, ${fallas} fallas.`);
if (fallas) process.exitCode = 1;
