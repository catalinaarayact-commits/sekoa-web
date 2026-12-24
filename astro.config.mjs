// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { createReadStream, existsSync } from 'node:fs';
import { join, normalize } from 'node:path';

// SITE_URL define el dominio canónico. sekoa.studio está pendiente de verificar (ver docs/pendientes.md).
const site = process.env.SITE_URL || 'https://sekoa.studio';

// Solo en desarrollo: sirve las imágenes de src/assets para las miniaturas del editor.
const miniaturas = {
  name: 'miniaturas-editor',
  apply: /** @type {const} */ ('serve'),
  /** @param {import('vite').ViteDevServer} server */
  configureServer(server) {
    server.middlewares.use('/assets/proyectos', (req, res, next) => {
      const base = join(process.cwd(), 'src/assets/proyectos');
      const archivo = normalize(join(base, decodeURIComponent((req.url || '').split('?')[0])));
      if (!archivo.startsWith(base + '/') || !/\.(jpe?g|png|webp|avif)$/i.test(archivo) || !existsSync(archivo)) return next();
      createReadStream(archivo).pipe(res);
    });
  },
};

export default defineConfig({
  vite: { plugins: [miniaturas] },
  site,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  integrations: [
    sitemap({
      filter: (page) => !/\/(404|cotizar\/enviado|contacto\/enviado)\/?$/.test(page),
      i18n: undefined,
    }),
  ],
  image: { responsiveStyles: false },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
});
