#!/usr/bin/env bash
# Mide Lighthouse (móvil y escritorio) en todas las páginas contra un servidor local.
# Uso: npm run build && npm run preview  (en otra terminal)  y luego  bash scripts/lighthouse.sh [base]
set -euo pipefail
BASE="${1:-http://localhost:4321}"
OUT=docs/informes/lighthouse
mkdir -p "$OUT"
RUTAS="/ /servicios/ /servicios/diseno-web/ /servicios/branding/ /servicios/social-brand-kit/ /servicios/presencia-digital/ /servicios/soluciones-integradas/ /proyectos/ /proyectos/eks/ /proyectos/soildesertech/ /estudio/ /preguntas/ /contacto/ /cotizar/ /privacidad/"
FLAGS="--headless=new --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader"
for r in $RUTAS; do
  n=$(echo "$r" | sed 's#^/$#inicio#; s#^/##; s#/$##; s#/#_#g')
  npx lighthouse "$BASE$r" --quiet --chrome-flags="$FLAGS" --output=json --output-path="$OUT/$n-mobile.json" >/dev/null 2>&1 || echo "falló $r móvil"
  npx lighthouse "$BASE$r" --preset=desktop --quiet --chrome-flags="$FLAGS" --output=json --output-path="$OUT/$n-desktop.json" >/dev/null 2>&1 || echo "falló $r escritorio"
done
node scripts/lighthouse-resumen.mjs
