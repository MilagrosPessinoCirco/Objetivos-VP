// Convierte las capturas PNG de `capturas/` a WebP para el manual de usuario de la app.
// Solo exporta las que referencia manualImages.ts; la conversion la hace Edge (canvas), sin dependencias extra.
//
// Uso: node tools/playwright/export-manual-images.mjs [--calidad 0.82]
// Correr despues de capture-manual.mjs, cuando cambien las capturas.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { BROWSER_CHANNEL, SCREENSHOTS_DIR } from './config.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const MANUAL_DIR = path.join(here, '..', '..', 'src', 'webparts', 'objetivosVp', 'components', 'ManualUsuario');
const IMAGES_MODULE = path.join(MANUAL_DIR, 'manualImages.ts');
const args = process.argv.slice(2);
const calidadArg = args.indexOf('--calidad');
const CALIDAD = calidadArg >= 0 ? Number(args[calidadArg + 1]) : 0.82;

// Las rutas exportadas salen de los require('./assets/capturas/<rol>/<nombre>.webp') de manualImages.ts.
const modulo = fs.readFileSync(IMAGES_MODULE, 'utf8');
const claves = [...modulo.matchAll(/require\('\.\/assets\/capturas\/([\w/-]+)\.webp'\)/g)].map((m) => m[1]);
if (!claves.length) { console.error(`No se encontraron capturas en ${IMAGES_MODULE}`); process.exit(1); }

const browser = await chromium.launch({ channel: BROWSER_CHANNEL });
const page = await browser.newPage();
let antes = 0, despues = 0, faltan = 0;
try {
	for (const clave of claves) {
		const origen = path.join(SCREENSHOTS_DIR, `${clave}.png`);
		if (!fs.existsSync(origen)) { console.log(`  FALTA ${clave}.png`); faltan++; continue; }
		const png = fs.readFileSync(origen);
		const webpBase64 = await page.evaluate(async ({ b64, calidad }) => {
			const img = new Image();
			img.src = `data:image/png;base64,${b64}`;
			await img.decode();
			const canvas = document.createElement('canvas');
			canvas.width = img.naturalWidth;
			canvas.height = img.naturalHeight;
			canvas.getContext('2d').drawImage(img, 0, 0);
			return canvas.toDataURL('image/webp', calidad).split(',')[1];
		}, { b64: png.toString('base64'), calidad: CALIDAD });
		const destino = path.join(MANUAL_DIR, 'assets', 'capturas', `${clave}.webp`);
		fs.mkdirSync(path.dirname(destino), { recursive: true });
		const webp = Buffer.from(webpBase64, 'base64');
		fs.writeFileSync(destino, webp);
		antes += png.length; despues += webp.length;
	}
} finally {
	await browser.close();
}
const mb = (n) => (n / 1024 / 1024).toFixed(2);
console.log(`${claves.length - faltan} capturas exportadas: ${mb(antes)} MB PNG -> ${mb(despues)} MB WebP (calidad ${CALIDAD}).`);
if (faltan) { console.log(`${faltan} capturas faltantes en ${SCREENSHOTS_DIR}.`); process.exitCode = 1; }
