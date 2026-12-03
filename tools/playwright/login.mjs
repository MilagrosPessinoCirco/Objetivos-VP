// Abre Edge visible para iniciar sesion a mano (usuario, contrasena, MFA) y guarda la sesion.
// Uso: npm run login
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { AUTH_FILE, BROWSER_CHANNEL, SITE_URL } from './config.mjs';

const TIMEOUT_MS = 5 * 60 * 1000;
const siteHost = new URL(SITE_URL).host;

const browser = await chromium.launch({ channel: BROWSER_CHANNEL, headless: false });
const context = await browser.newContext({ viewport: null });
const page = await context.newPage();

console.log(`Abriendo ${SITE_URL}`);
console.log('Inicia sesion en la ventana de Edge. Si aparece "Mantener la sesion iniciada", elegi "Si".');
await page.goto(SITE_URL);

// Esperar a volver al sitio despues del login de Microsoft.
await page.waitForURL((url) => url.host === siteHost && !url.pathname.startsWith('/_forms'), { timeout: TIMEOUT_MS });
await page.waitForLoadState('networkidle', { timeout: 60000 }).catch(() => {});

fs.mkdirSync(path.dirname(AUTH_FILE), { recursive: true });
await context.storageState({ path: AUTH_FILE });
console.log(`Sesion guardada en ${AUTH_FILE}`);
await browser.close();
