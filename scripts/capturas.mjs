// Capturas de revisión visual: node scripts/capturas.mjs [baseURL] [rutas,separadas] [anchos,separados]
// Requiere un servidor en marcha (npm run preview). Guarda en docs/capturas/.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] || 'http://localhost:4321';
const routes = (process.argv[3] || '/').split(',');
const widths = (process.argv[4] || '1440,390').split(',').map(Number);
const full = process.env.FULL !== '0';
const out = process.env.OUT || 'docs/capturas';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const w of widths) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 600 ? 844 : 900 }, deviceScaleFactor: 1, hasTouch: w < 900, isMobile: w < 600 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  for (const r of routes) {
    await page.goto(base + r, { waitUntil: 'networkidle' });
    await page.waitForTimeout(Number(process.env.WAIT || 1500));
    const name = (r === '/' ? 'inicio' : r.replace(/^\/|\/$/g, '').replace(/\//g, '_')) + `-${w}.png`;
    // carga diferida: recorre la página para disparar lazy loading
    if (full) {
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
      await page.waitForTimeout(500);
    }
    await page.screenshot({ path: `${out}/${name}`, fullPage: full });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    console.log(name, overflow ? 'DESBORDE HORIZONTAL' : 'ok', errors.splice(0).join(' | '));
  }
  await ctx.close();
}
await browser.close();
