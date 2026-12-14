import type { APIRoute } from 'astro';

/** robots.txt. Si NOINDEX=1 (entornos de prueba) se bloquea todo el sitio. */
export const GET: APIRoute = ({ site }) => {
  const bloquear = process.env.NOINDEX === '1';
  const body = bloquear
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${new URL('sitemap-index.xml', site).href}\n`;
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
