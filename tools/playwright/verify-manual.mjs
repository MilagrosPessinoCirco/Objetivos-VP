// Verifica el manual generado: imagenes, errores JS, navegacion, buscador, tema oscuro y ancho movil.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
const out = process.argv[2];
const file = pathToFileURL(path.resolve('manual/Manual_de_Usuario_Objetivos_VP.html')).href;
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(file); await page.waitForTimeout(800);
const pages = await page.$$eval('.page', (ps) => ps.map((p) => p.id));
let broken = 0, imgs = 0;
for (const id of pages) {
	await page.evaluate((h) => { location.hash = h; }, id); await page.waitForTimeout(250);
	const r = await page.$$eval(`#${id} img`, (is) => is.map((i) => (i.scrollIntoView(), i.complete && i.naturalWidth > 0)));
	imgs += r.length;
}
await page.waitForTimeout(500);
for (const id of pages) {
	await page.evaluate((h) => { location.hash = h; }, id); await page.waitForTimeout(150);
	broken += await page.$$eval(`#${id} img`, (is) => is.filter((i) => !(i.complete && i.naturalWidth > 0)).length);
}
console.log('paginas', pages.length, '| imagenes', imgs, '| rotas', broken);
const side = await page.$$eval('#side a', (as) => as.length);
console.log('links sidebar', side);
for (const term of ['avance', 'CECO', 'decisión']) {
	await page.fill('#q', term); await page.waitForTimeout(200);
	console.log(`buscar "${term}":`, await page.$$eval('#results a[data-i]', (a) => a.length), 'resultados');
}
await page.fill('#q', '');
await page.evaluate(() => { location.hash = 'home'; }); await page.waitForTimeout(300);
await page.click('.role[data-r="Usuario"]'); await page.waitForTimeout(300);
await page.screenshot({ path: `${out}/m-home.png`, fullPage: true });
await page.evaluate(() => { location.hash = 'c6'; }); await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/m-c6.png` });
await page.evaluate(() => { location.hash = 'a1'; }); await page.waitForTimeout(300);
await page.click('.chips button:has-text("Usuario")'); await page.waitForTimeout(200);
await page.screenshot({ path: `${out}/m-a1.png` });
await page.click('#themeBtn'); await page.evaluate(() => { location.hash = 'c2'; }); await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/m-dark.png` });
await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() => { location.hash = 'c8'; }); await page.waitForTimeout(400);
const hscroll = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
console.log('scroll horizontal en 390px:', hscroll);
await page.screenshot({ path: `${out}/m-mobile.png` });
console.log('errores JS:', errors.length ? errors : 'ninguno');
await browser.close();
