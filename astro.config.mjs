// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// SITE_URL define el dominio canónico. sekoa.studio está pendiente de verificar (ver docs/pendientes.md).
const site = process.env.SITE_URL || 'https://sekoa.studio';

export default defineConfig({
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
