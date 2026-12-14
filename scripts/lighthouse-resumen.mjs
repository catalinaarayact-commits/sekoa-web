// Resume los JSON de Lighthouse en docs/informes/lighthouse/resumen.md
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const dir = 'docs/informes/lighthouse';
const filas = [];
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  const d = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8'));
  const c = d.categories;
  const a = d.audits;
  const p = (k) => Math.round((c[k]?.score ?? 0) * 100);
  filas.push(
    `| ${f.replace('.json', '')} | ${p('performance')} | ${p('accessibility')} | ${p('best-practices')} | ${p('seo')} | ${a['largest-contentful-paint'].displayValue} | ${a['cumulative-layout-shift'].displayValue} | ${a['total-blocking-time'].displayValue} |`,
  );
}
const fecha = new Date().toISOString().slice(0, 10);
writeFileSync(
  `${dir}/resumen.md`,
  `# Lighthouse, ${fecha}\n\nMedido en local (astro preview) con Lighthouse ${JSON.parse(readFileSync(`${dir}/${readdirSync(dir).find((f) => f.endsWith('.json'))}`, 'utf8')).lighthouseVersion}, Chromium sin GPU.\n\n| Página y perfil | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS | TBT |\n|---|---|---|---|---|---|---|---|\n${filas.join('\n')}\n`,
);
console.log(filas.join('\n'));
