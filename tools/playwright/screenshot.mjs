// Saca una captura de la app usando la sesion guardada.
// Requiere `npm start` corriendo en la raiz del repo (sirve el bundle en https://localhost:4321).
//
// Uso: node screenshot.mjs [ruta-hash] [nombre]
//   node screenshot.mjs                      -> home de la app
//   node screenshot.mjs /iniciativa iniciativas
// Variables: SP_PAGE_URL (pagina con el webpart; por defecto la home del sitio), PW_WIDTH, PW_HEIGHT, PW_HEADED=1, PW_WAIT_MS
import { launchApp, openApp, SesionVencidaError, shot } from './lib.mjs';

const [route = '', name] = process.argv.slice(2);
const { page, close } = await launchApp();
try {
	await openApp(page, route);
	// Nombre fijo (sin fecha): volver a capturar la misma pantalla reemplaza la imagen del manual.
	const file = await shot(page, name ?? (route.replace(/\W+/g, '_').replace(/^_|_$/g, '') || 'home'));
	console.log(`Captura: ${file}`);
} catch (e) {
	console.error(e.message);
	process.exitCode = e instanceof SesionVencidaError ? 2 : 1;
} finally {
	await close();
}
