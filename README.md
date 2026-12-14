# Sitio web de Sekoa

Sitio oficial de Sekoa, estudio creativo digital. Multipágina, estático, con un formulario de cotización que se valida y se envía desde el servidor.

- **Stack:** Astro 7 (salida estática) + TypeScript + CSS propio + Three.js (solo para la figura 3D, carga diferida).
- **Hosting previsto:** Cloudflare Pages + Pages Functions (`functions/api/cotizar.ts`), Turnstile y Resend.
- **Estado:** listo para revisión. No está publicado. Ver [docs/pendientes.md](docs/pendientes.md) antes de salir a producción.

## Requisitos

- Node 22 o superior.
- Para las pruebas: Chromium de Playwright (`npx playwright install chromium`).

## Uso

```bash
npm install
npm run dev          # desarrollo en http://localhost:4321 (muestra avisos de contenido pendiente)
npm run build        # genera dist/
npm run preview      # sirve dist/ en http://localhost:4321
npm run check        # tipos y diagnósticos de Astro
npm test             # pruebas unitarias y de extremo a extremo (necesita el preview corriendo o lo inicia)
npm run pages:dev    # sitio + función del formulario con Wrangler (usa .dev.vars)
npm run capturas -- http://localhost:4321 /,/cotizar/ 1440,390   # capturas en docs/capturas/
npm run lighthouse   # Lighthouse móvil y escritorio de todas las páginas
```

Copia `.env.example` a `.env` (variables públicas) y a `.dev.vars` (secretos para Wrangler). Nunca subas esos archivos.

## Estructura

```
src/
  pages/            rutas (servicios/[id], proyectos/[id], cotizar, contacto, 404, robots.txt…)
  content/          servicios y proyectos en Markdown con frontmatter validado (content.config.ts)
  components/       piezas de interfaz (Figura3D, Formulario, BrowserFrame, Cierre…)
  layouts/Base.astro  <head>, SEO, datos estructurados, cabecera y pie
  data/             datos globales (site.ts: contacto; estudio.ts: proceso, preguntas)
  lib/              cotizacion.ts (reglas del formulario, compartidas con el servidor), seo.ts
  scripts/          figura-scene.ts (escena Three.js)
  styles/           tokens.css y global.css
  assets/           personaje, iconos, marca y capturas de proyectos (se optimizan a WebP al compilar)
functions/api/      función de Cloudflare para el formulario
public/             fuentes, favicon, imágenes para compartir, poses 3D vectorizadas, _headers
tests/              unit (reglas y función) y e2e (SEO, accesibilidad, anchos, formulario, 3D)
docs/               decisiones, sistema de diseño, despliegue, contenido, pendientes, informes
```

## Documentación

| Documento | Para qué |
|---|---|
| [docs/pendientes.md](docs/pendientes.md) | Datos que faltan y qué hay que validar antes de publicar |
| [docs/despliegue.md](docs/despliegue.md) | Publicar en Cloudflare Pages, dominio y variables |
| [docs/integraciones.md](docs/integraciones.md) | Formulario, Turnstile, Resend, Search Console |
| [docs/guia-de-contenido.md](docs/guia-de-contenido.md) | Cómo agregar un proyecto, editar un servicio o una pregunta |
| [docs/sistema-de-diseno.md](docs/sistema-de-diseno.md) | Tokens, tipografía, componentes, movimiento y 3D |
| [docs/decisiones.md](docs/decisiones.md) | Decisiones técnicas y de diseño, con su razón |
| [docs/investigacion.md](docs/investigacion.md) | Referentes revisados y qué se tomó de cada uno |
| [docs/recursos-y-licencias.md](docs/recursos-y-licencias.md) | Origen y licencia de fuentes, imágenes y librerías |
| [docs/limitaciones.md](docs/limitaciones.md) | Lo que no está resuelto o no se pudo verificar |
| [docs/informes/](docs/informes/) | Lighthouse, accesibilidad y capturas |
