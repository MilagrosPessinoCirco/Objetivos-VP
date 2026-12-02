// Genera el manual autocontenido: inlinea estilos.css, app.js y todas las imagenes como data URI.
// Uso: node manual/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(here, 'src');
const OUT = path.join(here, 'Manual_de_Usuario_Objetivos_VP.html');
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' };

let html = fs.readFileSync(path.join(SRC, 'manual.html'), 'utf8');
const faltan = [];

html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (m, href) =>
	`<style>\n${fs.readFileSync(path.join(SRC, href), 'utf8')}\n</style>`);
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, src) =>
	`<script>\n${fs.readFileSync(path.join(SRC, src), 'utf8').replace(/<\/script/gi, '<\\/script')}\n</script>`);

const usadas = new Set();
html = html.replace(/src="([^"]+\.(png|jpe?g|webp|svg))"/g, (m, rel) => {
	const file = path.resolve(SRC, rel);
	if (!fs.existsSync(file)) { faltan.push(rel); return m; }
	usadas.add(file);
	const b64 = fs.readFileSync(file).toString('base64');
	return `src="data:${MIME[path.extname(file).toLowerCase()]};base64,${b64}"`;
});

if (faltan.length) {
	console.error('Faltan imagenes:\n  ' + faltan.join('\n  '));
	process.exit(1);
}
fs.writeFileSync(OUT, html);
const mb = (fs.statSync(OUT).size / 1024 / 1024).toFixed(2);
console.log(`Manual generado: ${OUT}\n  ${usadas.size} imagenes distintas embebidas · ${mb} MB`);
