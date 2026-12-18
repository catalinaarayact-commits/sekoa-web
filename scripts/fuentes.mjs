// Descarga General Sans y Switzer (Indian Type Foundry, licencia ITF FFL) desde Fontshare
// a public/fonts/fontshare/. Los archivos NO se suben al repositorio: el repositorio es público
// y la licencia no permite redistribuir las fuentes. Sí permite servirlas desde el propio sitio.
// Se ejecuta antes de dev y build. Licencia: docs/licencias/ITF-FFL.txt
import { mkdirSync, existsSync, writeFileSync, statSync } from 'node:fs';

const dir = 'public/fonts/fontshare';
const fuentes = [
  { slug: 'general-sans@1', archivo: 'GeneralSans-Variable.woff2' },
  { slug: 'switzer@1', archivo: 'Switzer-Variable.woff2' },
];
mkdirSync(dir, { recursive: true });
let faltan = false;
for (const f of fuentes) {
  const destino = `${dir}/${f.archivo}`;
  if (existsSync(destino) && statSync(destino).size > 10000) continue;
  try {
    const css = await (await fetch(`https://api.fontshare.com/v2/css?f[]=${f.slug}&display=swap`)).text();
    const url = css.match(/url\('([^']+\.woff2)'\)/)?.[1];
    if (!url) throw new Error('sin woff2 en la respuesta');
    const res = await fetch(url.startsWith('//') ? 'https:' + url : url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    writeFileSync(destino, Buffer.from(await res.arrayBuffer()));
    console.log('fuentes:', f.archivo, 'descargada');
  } catch (e) {
    faltan = true;
    console.warn(`fuentes: no se pudo descargar ${f.archivo} (${e.message}). El sitio usará la fuente de respaldo.`);
  }
}
if (faltan && process.env.FUENTES_OBLIGATORIAS === '1') process.exit(1);
