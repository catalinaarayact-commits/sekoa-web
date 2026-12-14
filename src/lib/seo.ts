import { site } from '../data/site';

export const absolute = (path: string, base: URL | string) => new URL(path, base).toString();

/** Organización. Sin dirección, teléfono ni redes hasta que existan datos reales. */
export function organizationLd(siteUrl: URL) {
  const sameAs = [
    site.contact.instagram && `https://www.instagram.com/${site.contact.instagram}/`,
    site.contact.linkedin,
  ].filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': absolute('/#organizacion', siteUrl),
    name: site.name,
    description: site.description,
    url: absolute('/', siteUrl),
    logo: absolute('/og/logo.png', siteUrl),
    image: absolute('/og/default.png', siteUrl),
    areaServed: { '@type': 'Country', name: 'Chile' },
    knowsLanguage: 'es',
    ...(site.contact.email ? { email: site.contact.email } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[], siteUrl: URL) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absolute(it.path, siteUrl),
    })),
  };
}

/** Servicio. Nunca incluye precios ni ofertas (decisión comercial: no publicar valores). */
export function serviceLd(s: { titulo: string; descripcion: string; path: string }, siteUrl: URL) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: s.titulo,
    description: s.descripcion,
    url: absolute(s.path, siteUrl),
    areaServed: { '@type': 'Country', name: 'Chile' },
    provider: { '@id': absolute('/#organizacion', siteUrl) },
  };
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: i.q,
      acceptedAnswer: { '@type': 'Answer', text: i.a },
    })),
  };
}
