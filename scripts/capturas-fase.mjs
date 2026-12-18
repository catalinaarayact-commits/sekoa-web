// Capturas comparables de la fase de dirección visual: viewport de portada y bloque de un servicio.
// Uso: OUT=docs/capturas/v3-antes node scripts/capturas-fase.mjs [baseURL] [idServicio]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] || 'http://localhost:4321';
const svc = process.argv[3] || 'diseno-web';
const out = process.env.OUT || 'docs/capturas/v3';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const w of [1440, 390]) {
  const mobile = w < 600;
  const ctx = await browser.newContext({ viewport: { width: w, height: mobile ? 844 : 900 }, deviceScaleFactor: mobile ? 2 : 1, hasTouch: mobile, isMobile: mobile });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.mouse.move(w / 2, 300).catch(() => {});
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/portada-${w}.png` });
  const el = page.locator(`#${svc}`).first();
  await el.scrollIntoViewIfNeeded();
  await page.addStyleTag({ content: '.hdr{visibility:hidden}' });
  await page.waitForTimeout(1200);
  await el.screenshot({ path: `${out}/servicio-${svc}-${w}.png` });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  console.log(w, overflow ? 'DESBORDE' : 'ok', errors.join(' | '));
  await ctx.close();
}
await browser.close();
