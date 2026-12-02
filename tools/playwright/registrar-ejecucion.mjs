// Registra una ejecucion de presupuesto sobre un CECO de una tarea, desde la UI.
// ATENCION: GUARDA en SharePoint y la ejecucion NO se puede borrar (el historial es de solo agregado).
//
// Uso: node tools/playwright/registrar-ejecucion.mjs --tarea 8 --ceco 2222 --monto 500 --comentario "Pago inicial al proveedor."
// Requiere `npm start` corriendo y un rol que pueda registrar ejecuciones en esa tarea.
import { goRoute, launchApp, openApp, SesionVencidaError, waitIdle } from './lib.mjs';

const args = process.argv.slice(2);
const arg = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const TAREA = arg('--tarea'), CECO = arg('--ceco'), MONTO = arg('--monto'), COMENTARIO = arg('--comentario') ?? '';
if (!TAREA || !CECO || !MONTO) {
	console.error('Faltan parámetros: --tarea <id> --ceco <código> --monto <USD> [--comentario "<texto>"]');
	process.exit(1);
}

const { page, close } = await launchApp();
try {
	await openApp(page, '');
	await goRoute(page, `/tarea/${TAREA}`);
	await page.getByRole('button', { name: 'Registrar ejecución' }).first().click();
	const panel = page.locator('.ms-Panel.is-open').last();
	await panel.waitFor({ state: 'visible', timeout: 15000 });
	await waitIdle(page);
	await page.waitForTimeout(1200);

	await panel.getByRole('combobox').first().click();
	await page.waitForTimeout(800);
	await page.getByRole('option', { name: CECO, exact: true }).click();
	await panel.getByLabel(/^Monto \(USD\)\s*\*?$/).fill(MONTO);
	if (COMENTARIO) await panel.getByLabel(/^Comentario\s*\*?$/).fill(COMENTARIO);
	await panel.getByRole('button', { name: 'Registrar ejecución', exact: true }).last().click();
	await page.waitForTimeout(1500);

	const modal = page.locator('.ms-Modal.is-open');
	if (await modal.count()) await modal.getByRole('button', { name: 'Aceptar' }).click();
	await panel.waitFor({ state: 'hidden', timeout: 30000 }).catch(async () => {
		const errores = (await panel.innerText()).split('\n').filter((l) => /obligatori|Ingres|Explicá|Elegí|supera/i.test(l));
		throw new Error(`no se pudo registrar (validación): ${[...new Set(errores)].join(' | ')}`);
	});
	await waitIdle(page);
	await page.waitForTimeout(1500);

	const body = await page.innerText('body');
	const desde = body.indexOf('Presupuesto aprobado');
	console.log(`Ejecución registrada en TAR-${String(TAREA).padStart(2, '0')}, CECO ${CECO}, USD ${MONTO}.`);
	if (desde >= 0) console.log(body.slice(desde, body.indexOf('Riesgos (', desde)).replace(/\n+/g, ' | '));
} catch (e) {
	console.error(`No se registró la ejecución: ${e.message.split('\n')[0]}`);
	process.exitCode = e instanceof SesionVencidaError ? 2 : 1;
} finally {
	await close();
}
