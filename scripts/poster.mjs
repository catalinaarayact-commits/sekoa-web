// Genera los renders fijos de la portada 3D (mismo encuadre que la escena interactiva).
// Requiere `npm run preview`. Uso: CHROME_PATH=... node scripts/poster.mjs
import { chromium } from '@playwright/test';
import sharp from 'sharp';
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [name, w, h, dpr] of [['ancho', 1440, 900, 1.6], ['alto', 600, 900, 1.5]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
  p.on('console', (m) => m.type() === 'error' && console.log(m.text()));
  await p.goto('http://localhost:4321/?poster', { waitUntil: 'load' });
  await p.mouse.move(10, 10);
  await p.waitForSelector('.e3d.is-3d', { timeout: 90000 });
  await p.waitForTimeout(1500);
  const buf = await p.locator('.e3d__canvas').screenshot();
  await sharp(buf).webp({ quality: 88 }).toFile(`src/assets/referencias/hero-${name}.webp`);
  console.log(name, await p.locator('.e3d__canvas').boundingBox());
}
await b.close();
