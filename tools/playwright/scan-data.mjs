// Vuelca el texto visible de pantallas de la app (SOLO LECTURA) para relevar datos de prueba
// antes de completar edit-data.json. Expande las filas y secciones contraídas; no abre paneles ni guarda.
//
// Uso: node tools/playwright/scan-data.mjs /palanca "/iniciativa?vista=todas" "/tarea?vista=todas" /tarea/8
// Desde Git Bash, anteponé MSYS_NO_PATHCONV=1 para que no convierta "/palanca" en una ruta de Windows.
import { goRoute, launchApp, openApp, SesionVencidaError } from './lib.mjs';

const rutas = process.argv.slice(2);
if (!rutas.length) { console.error('Indicá una o más rutas, por ejemplo /palanca'); process.exit(1); }
const MAX_EXPANDIR = 40;

const { page, close } = await launchApp();
try {
	await openApp(page, '');
	for (const ruta of rutas) {
		await goRoute(page, ruta);
		const expandir = page.getByRole('button', { name: /Expandir/ });
		for (let i = 0, n = Math.min(await expandir.count(), MAX_EXPANDIR); i < n; i++) {
			await expandir.first().click().catch(() => {});
			await page.waitForTimeout(200);
		}
		const texto = await page.innerText('body');
		const desde = texto.indexOf('Gestión de Objetivos VP RRII');
		console.log(`\n===== ${ruta} =====`);
		console.log((desde >= 0 ? texto.slice(desde) : texto).replace(/\n{2,}/g, '\n'));
	}
} catch (e) {
	console.error(e.message);
	process.exitCode = e instanceof SesionVencidaError ? 2 : 1;
} finally {
	await close();
}
