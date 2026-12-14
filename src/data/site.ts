/**
 * Datos globales del sitio.
 * Los datos de contacto quedan en null hasta que Cata los confirme:
 * los componentes no muestran nada que no exista (ver docs/pendientes.md).
 */
export const site = {
  name: 'Sekoa',
  legalName: null as string | null,
  tagline: 'Estudio creativo digital',
  description:
    'Sekoa es un estudio creativo digital en Chile. Diseñamos identidades visuales, sitios web y presencia digital para pymes y emprendimientos.',
  locale: 'es_CL',
  lang: 'es-CL',
  country: 'Chile',
  contact: {
    email: null as string | null,
    whatsapp: null as string | null, // formato internacional sin espacios, p. ej. 569XXXXXXXX
    instagram: null as string | null, // usuario sin @
    linkedin: null as string | null,
  },
};

export const nav = [
  { href: '/servicios/', label: 'Servicios' },
  { href: '/proyectos/', label: 'Proyectos' },
  { href: '/estudio/', label: 'Estudio' },
  { href: '/preguntas/', label: 'Preguntas' },
];

export const cta = { href: '/cotizar/', label: 'Cotizar' };

export const whatsappUrl = (msg = 'Hola Sekoa, quiero cotizar un proyecto.') =>
  site.contact.whatsapp ? `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(msg)}` : null;
export const instagramUrl = () =>
  site.contact.instagram ? `https://www.instagram.com/${site.contact.instagram}/` : null;
