import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));

// Sitio de desarrollo (mismo que .vscode/launch.json). Se puede sobreescribir con SP_SITE_URL.
export const SITE_URL = process.env.SP_SITE_URL ?? 'https://circo.sharepoint.com/sites/PruebaCircoStudia';

// Parametros para que SharePoint cargue el bundle local servido por `npm start` (https://localhost:4321).
export const DEBUG_QUERY = 'debug=true&noredir=true&debugManifestsFile=https%3A%2F%2Flocalhost%3A4321%2Ftemp%2Fbuild%2Fmanifests.js';

// Archivo con las cookies de la sesion. Contiene credenciales: NO commitear (esta en .gitignore).
export const AUTH_FILE = path.join(here, '.auth', 'state.json');

// Capturas para el manual de usuario: carpeta `capturas/` en la raiz del repo (se commitea).
export const SCREENSHOTS_DIR = path.join(here, '..', '..', 'capturas');

// Edge instalado en Windows: evita descargar navegadores de Playwright.
export const BROWSER_CHANNEL = process.env.PW_CHANNEL ?? 'msedge';
