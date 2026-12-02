// Utilidades comunes para abrir la app en SharePoint con la sesion guardada y sacar capturas.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { AUTH_FILE, BROWSER_CHANNEL, DEBUG_QUERY, SCREENSHOTS_DIR, SITE_URL } from './config.mjs';

export class SesionVencidaError extends Error {}

export async function launchApp() {
	if (!fs.existsSync(AUTH_FILE)) {
		console.error('No hay sesion guardada. Corre primero: node tools/playwright/login.mjs');
		process.exit(1);
	}
	const browser = await chromium.launch({
		channel: BROWSER_CHANNEL,
		headless: process.env.PW_HEADED !== '1',
		// Edge/Chromium bloquean que un sitio publico (sharepoint.com) cargue scripts de localhost
		// sin el permiso de "acceso a la red local"; en modo headless no hay prompt para aceptarlo.
		args: [
			'--ignore-certificate-errors',
			'--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests,PrivateNetworkAccessSendPreflights',
		],
	});
	const context = await browser.newContext({
		storageState: AUTH_FILE,
		ignoreHTTPSErrors: true, // certificado de desarrollo de localhost:4321
		viewport: { width: Number(process.env.PW_WIDTH ?? 1600), height: Number(process.env.PW_HEIGHT ?? 1000) },
	});
	const page = await context.newPage();
	const close = async () => {
		// Refresca las cookies para extender la vida de la sesion.
		await context.storageState({ path: AUTH_FILE }).catch(() => {});
		await browser.close();
	};
	return { browser, context, page, close };
}

function hashOf(route) {
	return route ? `#${route.startsWith('/') ? route : '/' + route}` : '';
}

// Carga completa de la pagina: acepta el dialogo de scripts de depuracion y oculta la barra amarilla.
export async function openApp(page, route = '') {
	const pageUrl = process.env.SP_PAGE_URL ?? SITE_URL;
	const sep = pageUrl.includes('?') ? '&' : '?';
	const url = `${pageUrl}${sep}${DEBUG_QUERY}${hashOf(route)}`;
	await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });

	if (/login\.microsoftonline\.com|\/_forms\//.test(page.url())) {
		throw new SesionVencidaError('La sesion expiro. Corre de nuevo: node tools/playwright/login.mjs');
	}

	// isVisible() no espera, por eso se usa waitFor.
	const allowDebug = page.getByRole('button', { name: /^(load debug scripts|cargar scripts de depuraci)/i });
	if (await allowDebug.waitFor({ state: 'visible', timeout: 30000 }).then(() => true, () => false)) {
		await allowDebug.click();
	}
	await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});

	const hideBar = page.getByText(/^(hide bar|ocultar barra)$/i).first();
	if (await hideBar.waitFor({ state: 'visible', timeout: 10000 }).then(() => true, () => false)) {
		await hideBar.click();
	}
	await page.waitForTimeout(Number(process.env.PW_WAIT_MS ?? 3000));
}

// Navegacion dentro de la SPA (HashRouter) sin recargar la pagina.
// Pasa por una ruta vacia para que la pantalla destino se monte de cero (solapas, filtros, paneles).
export async function goRoute(page, route = '', waitMs = 1500) {
	await page.evaluate(() => { window.location.hash = '#/__reset'; });
	await page.waitForTimeout(300);
	await page.evaluate((h) => { window.location.hash = h || '#/'; }, hashOf(route));
	await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
	await waitIdle(page);
	await page.waitForTimeout(waitMs);
}

// Espera a que no haya indicadores de carga visibles.
export async function waitIdle(page, timeout = 30000) {
	await page.waitForFunction(() => {
		const busy = [...document.querySelectorAll('.ms-Spinner, [role="progressbar"]')].some((e) => e.offsetParent !== null);
		return !busy && !/Cargando/i.test(document.body.innerText);
	}, null, { timeout }).catch(() => {});
}

export function screenshotPath(name, subdir = '') {
	const dir = path.join(SCREENSHOTS_DIR, subdir);
	fs.mkdirSync(dir, { recursive: true });
	return path.join(dir, `${name}.png`);
}

// target: page o locator. Para page, fullPage por defecto.
export async function shot(target, name, { subdir = '', fullPage = true } = {}) {
	const file = screenshotPath(name, subdir);
	if (typeof target.goto === 'function') await target.screenshot({ path: file, fullPage });
	else await target.screenshot({ path: file });
	return file;
}
