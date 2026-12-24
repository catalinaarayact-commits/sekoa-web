// Genera las imágenes estáticas del hero a partir de la escena 3D real (src/scripts/escena-superficies.ts).
// Así la portada se ve completa antes de cargar WebGL y no hay salto cuando la escena aparece.
//
//   node scripts/render-escena.mjs            (requiere Playwright con Chromium; CHROME_PATH opcional)
//
// Salida: public/escena/render/{estado}-d.webp (1520×1120, escritorio) y {estado}-m.webp (780×780, celular).
import { build } from 'esbuild';
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join, extname } from 'node:path';
import { tmpdir } from 'node:os';

const tmp = join(tmpdir(), 'sekoa-render-escena');
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
await build({ entryPoints: ['src/scripts/escena-superficies.ts'], bundle: true, format: 'esm', outfile: join(tmp, 'escena.js'), logLevel: 'warning' });
writeFileSync(
  join(tmp, 'index.html'),
  `<!doctype html><meta charset=utf-8><style>body{margin:0}#c{position:relative}#c canvas{display:block;width:100%;height:100%}</style><div id=c></div>
<script type=module>
import {iniciarEscena} from './escena.js';
const q=new URLSearchParams(location.search);const c=document.getElementById('c');c.style.width=q.get('w')+'px';c.style.height=q.get('h')+'px';
const e=iniciarEscena({contenedor:c,base:'/escena/arcilla/',estado:'web',captura:true});
await e.listo;window.__e=e;window.__ok=true;
</script>`,
);

const tipos = { '.js': 'text/javascript', '.html': 'text/html', '.webp': 'image/webp' };
const srv = createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const f = url.startsWith('/escena/') ? join('public', url) : join(tmp, url === '/' ? 'index.html' : url);
  if (!existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': tipos[extname(f)] || 'application/octet-stream' }).end(readFileSync(f));
}).listen(0);
const port = srv.address().port;

const out = 'public/escena/render';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const formatos = [
  { w: 1520, h: 1120, sufijo: 'd' },
  { w: 780, h: 780, sufijo: 'm' },
];
for (const { w, h, sufijo } of formatos) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('pageerror', (e) => console.error(e.message));
  await page.goto(`http://localhost:${port}/?w=${w}&h=${h}`);
  await page.waitForFunction('window.__ok', null, { timeout: 120000 });
  for (const estado of ['web', 'identidad', 'redes', 'anuncios', ...(sufijo === 'd' ? ['sistema'] : [])]) {
    const data = await page.evaluate((e) => window.__e.capturar(e, 'image/webp'), estado);
    writeFileSync(`${out}/${estado}-${sufijo}.webp`, Buffer.from(data.split(',')[1], 'base64'));
    console.log('render:', `${estado}-${sufijo}.webp`);
  }
  await page.close();
}
await browser.close();
srv.close();
