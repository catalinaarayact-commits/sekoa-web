/**
 * Datos globales del sitio.
 * Los datos de contacto se editan en contacto.json (también desde Pages CMS, ver .pages.yml).
 * Un dato vacío no se muestra en ninguna página.
 */
import contacto from './contacto.json';

const dato = (v: string) => v.trim() || null;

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
    email: dato(contacto.email),
    whatsapp: dato(contacto.whatsapp.replace(/\D/g, '')), // formato internacional, p. ej. 569XXXXXXXX
    instagram: dato(contacto.instagram.replace(/^@/, '')), // usuario sin @
    linkedin: dato(contacto.linkedin),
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
