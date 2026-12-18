// Genera la biblioteca de imágenes de ejemplo (marcas ficticias).
// Uso: node scripts/referencias/generar.mjs [render|capturas|todo] [filtro]
// Requiere un servidor estático en la raíz del repo: python3 -m http.server 4400
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const BASE = 'http://localhost:4400/scripts/referencias';
const OUT = 'scripts/referencias/salida';
mkdirSync(OUT, { recursive: true });
const what = process.argv[2] || 'todo';
const filtro = process.argv[3] || '';

// Renders 3D: [archivo, escena, ancho, alto, fondo]
export const renders = [
  ['cafe-hero', 'cafe-hero', 1800, 1200],
  ['cafe-identidad', 'cafe-identidad', 2000, 1400],
  ['cafe-identidad-ancha', 'cafe-identidad', 2400, 1200],
  ['cafe-bolsa-carbon', 'cafe-bolsa&v=carbon', 900, 1100],
  ['cafe-bolsa-salvia', 'cafe-bolsa&v=salvia', 900, 1100],
  ['cafe-bolsa-terracota', 'cafe-bolsa&v=terracota', 900, 1100],
  ['salvia-producto', 'salvia-producto', 1800, 1200],
  ['salvia-jabon', 'salvia-jabon', 1200, 1200],
  ['salvia-frasco', 'salvia-frasco', 1080, 1350],
  ['ceramica', 'ceramica', 1800, 1100, '#f4f1ec'],
  ['ceramica-detalle', 'ceramica-detalle', 1200, 1200],
];

// Capturas de páginas HTML: [archivo, página, ancho, alto, escala, página completa]
export const capturas = [];
for (const web of ['cerro-alegre', 'salvia', 'taller-arcilla', 'faro']) {
  capturas.push([`web-${web}-escritorio`, `webs/${web}.html`, 1440, 900, 1, false]);
  capturas.push([`web-${web}-completa`, `webs/${web}.html`, 1440, 900, 1, true]);
  capturas.push([`web-${web}-movil`, `webs/${web}.html`, 390, 844, 2, false]);
}
capturas.push(['branding-manual', 'piezas/manual.html', 1800, 1200, 1, false]);
capturas.push(['social-grilla', 'piezas/social-grilla.html', 390, 844, 2, false]);
capturas.push(['social-formatos', 'piezas/social-formatos.html', 1800, 1200, 1, false]);
capturas.push(['presencia', 'piezas/presencia.html', 1800, 1200, 1, false]);

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
if (what === 'render' || what === 'todo') {
  for (const [name, sceneName, w, h, bg] of renders) {
    if (filtro && !name.includes(filtro)) continue;
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    page.on('pageerror', (e) => console.error(name, e.message));
    const url = `${BASE}/estudio/studio.html?scene=${sceneName}&w=${w}&h=${h}${bg ? `&bg=${encodeURIComponent(bg)}` : ''}`;
    await page.goto(url);
    await page.waitForFunction(() => window.__listo === true, null, { timeout: 180000 });
    await page.locator('canvas').screenshot({ path: `${OUT}/${name}.png` });
    console.log('render', name);
    await page.close();
  }
}
if (what === 'capturas' || what === 'todo') {
  for (const [name, path, w, h, scale, full] of capturas) {
    if (filtro && !name.includes(filtro)) continue;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.error(name, e.message));
    await page.goto(`${BASE}/${path}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
    console.log('captura', name);
    await ctx.close();
  }
}
await browser.close();
