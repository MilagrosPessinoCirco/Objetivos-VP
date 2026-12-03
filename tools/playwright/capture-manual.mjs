// Saca todas las capturas del manual de usuario para el rol con el que esta logueada la sesion.
// SOLO abre pantallas y paneles; nunca guarda (cierra todo con Cancelar/Cerrar/Esc).
//
// Uso: node tools/playwright/capture-manual.mjs --rol administrador [--only home,tarea-detalle]
// Requiere `npm start` corriendo. IDs de ejemplo en manual-shots.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { goRoute, launchApp, openApp, SesionVencidaError, screenshotPath, waitIdle } from './lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const argVal = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const ROL = (argVal('--rol') ?? '').toLowerCase();
const ONLY = argVal('--only')?.split(',').map((s) => s.trim()).filter(Boolean);
if (!ROL) { console.error('Falta --rol (administrador | cargadorobjetivo | usuario | visualizador)'); process.exit(1); }
const IDS = JSON.parse(fs.readFileSync(path.join(here, 'manual-shots.json'), 'utf8'));

const { page, close } = await launchApp();
const VW = page.viewportSize().width, VH = page.viewportSize().height;

// ---------- helpers ----------
const SAVED_RE = /se ha (cargado|actualizado|escalado) correctamente/i;
async function assertNothingSaved() {
	const txt = await page.innerText('body');
	const m = txt.split('\n').find((l) => SAVED_RE.test(l) && !/La vista se ha actualizado/i.test(l));
	if (m) throw new Error(`ABORTADO: aparecio un mensaje de guardado: "${m}"`);
}

const dialog = () => page.locator('.ms-Panel.is-open, [role="dialog"]').last();

async function closeDialogs() {
	for (let i = 0; i < 4; i++) {
		const open = page.locator('.ms-Panel.is-open, .ms-Modal.is-open');
		if (!(await open.count())) return;
		const d = open.last();
		const btn = d.getByRole('button', { name: /^(Cancelar|Cerrar|Close)$/ }).last();
		if (await btn.count()) await btn.click().catch(() => page.keyboard.press('Escape'));
		else await page.keyboard.press('Escape');
		await page.waitForTimeout(700);
	}
}

// Ajusta la altura del viewport al contenido (SharePoint scrollea en un contenedor interno).
async function fitHeight(extraSelector) {
	const h = await page.evaluate((sel) => {
		let max = document.documentElement.scrollHeight;
		const els = sel ? [...document.querySelectorAll(sel)] : [...document.querySelectorAll('*')];
		for (const el of els) {
			const cs = getComputedStyle(el);
			if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 5) {
				const extra = el.scrollHeight - el.clientHeight;
				max = Math.max(max, window.innerHeight + extra);
			}
		}
		return max;
	}, extraSelector ?? null);
	await page.setViewportSize({ width: VW, height: Math.min(Math.max(h, VH), 4200) });
	await page.waitForTimeout(800);
}
async function resetHeight() { await page.setViewportSize({ width: VW, height: VH }); }

async function snap(name, { tall = false, panel = false } = {}) {
	await assertNothingSaved();
	await page.mouse.move(VW / 2, 58); await page.waitForTimeout(300);
	if (tall) await fitHeight();
	if (panel) await fitHeight('.ms-Panel-main, .ms-Panel-main *');
	const file = screenshotPath(name, ROL);
	await page.screenshot({ path: file });
	await resetHeight();
	console.log(`  ok  ${name}`);
}

const btn = (name) => page.getByRole('button', { name, exact: typeof name === 'string' }).first();
const tab = (re) => page.getByRole('tab', { name: re }).first();
async function click(loc) { await loc.waitFor({ state: 'visible', timeout: 15000 }); await loc.click(); await page.waitForTimeout(1500); }
async function expandAll() {
	const t = page.getByRole('button', { name: 'Expandir sección' });
	for (let i = 0, n = await t.count(); i < n; i++) { await t.first().click().catch(() => {}); await page.waitForTimeout(400); }
}
async function pickDropdown(label, option) {
	await click(page.getByRole('combobox', { name: new RegExp(`^${label}`) }).first());
	await click(page.getByRole('option', { name: option, exact: true }).first());
}
async function openPanel(buttonLoc) {
	await click(buttonLoc);
	await dialog().waitFor({ state: 'visible', timeout: 15000 });
	await waitIdle(page);
	await page.waitForTimeout(1200);
}

// La solapa elegida en la galeria queda en el estado de la app: se vuelve siempre a la primera.
async function palancas(tabRe = /^Todas las palancas/) { await goRoute(page, '/palanca'); await click(tab(tabRe)); }

// ---------- escenarios ----------
const P = IDS.palanca, O = IDS.objetivo, I = IDS.iniciativa, T = IDS.tarea;
const S = [
	['home', async () => { await goRoute(page, '/'); await snap('home'); }],
	['palancas-todas', async () => { await palancas(); await snap('palancas-todas', { tall: true }); }],
	['palancas-expandida', async () => {
		await palancas();
		await click(page.getByRole('button', { name: new RegExp(`^Expandir objetivos de ${IDS.palancaCodigo}$`) }));
		await snap('palancas-expandida', { tall: true });
	}],
	['palancas-objetivos-vp', async () => { await palancas(/^Objetivos de la VP RRII/); await snap('palancas-objetivos-vp', { tall: true }); }],
	['palancas-todos-objetivos', async () => { await palancas(/^Todos los objetivos/); await snap('palancas-todos-objetivos', { tall: true }); }],
	['palancas-filtros', async () => { await palancas(); await openPanel(btn('Filtros')); await snap('palancas-filtros'); }],
	['palanca-nueva', async () => { await palancas(); await openPanel(btn('Nueva palanca')); await snap('palanca-nueva'); }],
	['objetivo-cargar', async () => { await palancas(); await openPanel(btn('Cargar objetivo')); await pickDropdown('VP', 'VP RRII'); await snap('objetivo-cargar', { panel: true }); }],
	['palanca-detalle', async () => { await goRoute(page, `/palanca/${P}`); await snap('palanca-detalle', { tall: true }); }],
	['palanca-editar', async () => { await goRoute(page, `/palanca/${P}`); await openPanel(btn('Editar')); await snap('palanca-editar'); }],
	['objetivo-detalle', async () => { await goRoute(page, `/objetivo/${O}`); await snap('objetivo-detalle', { tall: true }); }],
	['objetivo-editar', async () => {
		await goRoute(page, `/objetivo/${O}`);
		await openPanel(page.getByRole('button', { name: 'Editar' }).last());
		await snap('objetivo-editar', { panel: true });
	}],
	['iniciativas-mis', async () => { await goRoute(page, '/iniciativa'); await snap('iniciativas-mis', { tall: true }); }],
	['iniciativas-todas', async () => { await goRoute(page, '/iniciativa?vista=todas'); await snap('iniciativas-todas', { tall: true }); }],
	['iniciativas-filtros', async () => { await goRoute(page, '/iniciativa?vista=todas'); await openPanel(btn('Filtros')); await snap('iniciativas-filtros'); }],
	['iniciativa-cargar', async () => {
		await goRoute(page, `/objetivo/${O}`);
		await openPanel(page.getByRole('button', { name: 'Agregar iniciativa' }));
		await snap('iniciativa-cargar', { panel: true });
	}],
	['iniciativa-detalle', async () => { await goRoute(page, `/iniciativa/${I}`); await snap('iniciativa-detalle'); }],
	['iniciativa-detalle-completo', async () => { await goRoute(page, `/iniciativa/${I}`); await expandAll(); await snap('iniciativa-detalle-completo', { tall: true }); }],
	['iniciativa-editar', async () => {
		await goRoute(page, `/iniciativa/${I}`);
		await openPanel(page.getByRole('button', { name: 'Editar', exact: true }).last());
		await snap('iniciativa-editar', { panel: true });
	}],
	['iniciativa-cambiar-estado', async () => { await goRoute(page, `/iniciativa/${I}`); await openPanel(btn('Cambiar estado')); await snap('iniciativa-cambiar-estado'); }],
	['rc-seguimiento', async () => {
		await goRoute(page, `/iniciativa/${I}`);
		await openPanel(page.getByRole('button', { name: 'Registrar seguimiento' }).first());
		await snap('rc-seguimiento', { panel: true });
	}],
	['ubicacion-estrategia', async () => {
		await goRoute(page, `/iniciativa/${I}`);
		await openPanel(page.getByRole('button', { name: 'Ubicación en la estrategia' }).last());
		await snap('ubicacion-estrategia', { panel: true });
	}],
	['tareas-mis', async () => { await goRoute(page, '/tarea'); await snap('tareas-mis', { tall: true }); }],
	['tareas-todas', async () => { await goRoute(page, '/tarea?vista=todas'); await snap('tareas-todas', { tall: true }); }],
	['tareas-filtros', async () => { await goRoute(page, '/tarea?vista=todas'); await openPanel(btn('Filtros')); await snap('tareas-filtros'); }],
	['tarea-cargar', async () => {
		await goRoute(page, `/iniciativa/${I}`);
		await openPanel(btn('Cargar tarea'));
		await pickDropdown('Requiere inversión', 'Sí');
		// Muestra la fila de CECO con su campo "Monto (USD)" (sin guardar).
		await click(dialog().getByRole('button', { name: 'Agregar CECO' }).first());
		await snap('tarea-cargar', { panel: true });
	}],
	['validacion-errores', async () => {
		await goRoute(page, `/iniciativa/${I}`);
		await openPanel(btn('Cargar tarea'));
		// Con el formulario vacio la validacion corta antes del modal de confirmacion: no se guarda nada.
		await click(dialog().getByRole('button', { name: /^(Guardar|Cargar tarea)$/ }).last());
		await snap('validacion-errores', { panel: true });
	}],
	['tarea-detalle', async () => { await goRoute(page, `/tarea/${T}`); await snap('tarea-detalle'); }],
	['tarea-detalle-completo', async () => { await goRoute(page, `/tarea/${T}`); await expandAll(); await snap('tarea-detalle-completo', { tall: true }); }],
	['tarea-editar', async () => {
		await goRoute(page, `/tarea/${T}`);
		await openPanel(page.getByRole('button', { name: 'Editar', exact: true }).last());
		await snap('tarea-editar', { panel: true });
	}],
	['tarea-registrar-avance', async () => { await goRoute(page, `/tarea/${T}`); await openPanel(btn('Registrar avance')); await snap('tarea-registrar-avance'); }],
	['tarea-historial-avance', async () => { await goRoute(page, `/tarea/${T}`); await openPanel(btn('Historial de avance')); await snap('tarea-historial-avance', { panel: true }); }],
	['riesgo-cargar', async () => {
		await goRoute(page, `/tarea/${T}`);
		await openPanel(btn('Cargar riesgo'));
		await pickDropdown('Requiere decisión', 'Sí');
		await snap('riesgo-cargar', { panel: true });
	}],
	['riesgo-editar', async () => {
		await goRoute(page, `/tarea/${T}`);
		await openPanel(page.getByRole('button', { name: /^Editar riesgo RSK-/ }).first());
		await snap('riesgo-editar', { panel: true });
	}],
	['presupuesto-registrar-ejecucion', async () => {
		await goRoute(page, `/tarea/${T}`);
		await openPanel(btn('Registrar ejecución'));
		// La ejecución se imputa a un CECO: se abre el desplegable y se elige el primero.
		await click(dialog().getByRole('combobox', { name: /^CECO/ }).first());
		await click(page.getByRole('option').first());
		await snap('presupuesto-registrar-ejecucion');
	}],
	['presupuesto-historial', async () => { await goRoute(page, `/tarea/${T}`); await openPanel(btn('Historial de presupuesto')); await snap('presupuesto-historial', { panel: true }); }],
	// Registros donde el usuario logueado es Accountable / responsable (permisos por pertenencia).
	['iniciativa-detalle-propia', async () => { await goRoute(page, `/iniciativa/${IDS.iniciativaPropia}`); await expandAll(); await snap('iniciativa-detalle-propia', { tall: true }); }],
	['tarea-detalle-propia', async () => { await goRoute(page, `/tarea/${IDS.tareaPropia}`); await expandAll(); await snap('tarea-detalle-propia', { tall: true }); }],
];

// ---------- ejecucion ----------
let fallas = 0;
try {
	await openApp(page, '');
	// Los paneles de Fluent quedan con la altura fija de cuando se abrieron: que sigan al viewport.
	await page.addStyleTag({ content: '.ms-Panel-main{height:100vh!important;max-height:none!important;bottom:auto!important}' });
	// La Home no tiene AppHeader: el rol se lee en otra pantalla.
	await goRoute(page, '/palanca');
	const header = await page.innerText('body');
	const rolVisible = ['ADMINISTRADOR', 'CARGADOROBJETIVO', 'CARGADOR DE OBJETIVOS', 'USUARIO', 'VISUALIZADOR'].find((r) => header.includes(r));
	console.log(`Rol visible en la app: ${rolVisible ?? '(no encontrado)'} | --rol ${ROL}`);
	const norm = (s) => (s ?? '').toLowerCase().replace(/[^a-z]/g, '');
	if (!rolVisible || !norm(rolVisible).startsWith(norm(ROL).slice(0, 8))) {
		throw new Error(`El rol de la app (${rolVisible}) no coincide con --rol ${ROL}. No se capturo nada.`);
	}
	for (const [name, fn] of S) {
		if (ONLY && !ONLY.includes(name)) continue;
		try { await fn(); }
		catch (e) {
			if (/ABORTADO/.test(e.message)) throw e;
			fallas++; console.log(`  FALLA ${name}: ${e.message.split('\n')[0]}`);
		}
		finally { await closeDialogs().catch(() => {}); await resetHeight().catch(() => {}); }
	}
} catch (e) {
	console.error(e.message);
	process.exitCode = e instanceof SesionVencidaError ? 2 : 1;
} finally {
	await close();
}
console.log(fallas ? `Terminado con ${fallas} fallas.` : 'Terminado sin fallas.');
