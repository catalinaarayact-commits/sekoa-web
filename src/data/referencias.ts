/**
 * Biblioteca de imágenes de ejemplo (marcas ficticias). No son trabajos de Sekoa ni clientes:
 * se rotulan siempre como "Ejemplo conceptual". Fuente y regeneración: scripts/referencias/.
 */
import type { ImageMetadata } from 'astro';
import cafeHero from '../assets/referencias/cafe-hero.webp';
import cafeIdentidad from '../assets/referencias/cafe-identidad.webp';
import cafeIdentidadAncha from '../assets/referencias/cafe-identidad-ancha.webp';
import cafeBolsa from '../assets/referencias/cafe-bolsa-carbon.webp';
import salviaProducto from '../assets/referencias/salvia-producto.webp';
import salviaJabon from '../assets/referencias/salvia-jabon.webp';
import salviaFrasco from '../assets/referencias/salvia-frasco.webp';
import ceramica from '../assets/referencias/ceramica.webp';
import ceramicaDetalle from '../assets/referencias/ceramica-detalle.webp';
import manual from '../assets/referencias/branding-manual.webp';
import socialGrilla from '../assets/referencias/social-grilla.webp';
import socialFormatos from '../assets/referencias/social-formatos.webp';
import presencia from '../assets/referencias/presencia.webp';
import cerroEsc from '../assets/referencias/web-cerro-alegre-escritorio.webp';
import cerroMov from '../assets/referencias/web-cerro-alegre-movil.webp';
import cerroFull from '../assets/referencias/web-cerro-alegre-completa.webp';
import salviaEsc from '../assets/referencias/web-salvia-escritorio.webp';
import salviaMov from '../assets/referencias/web-salvia-movil.webp';
import arcillaEsc from '../assets/referencias/web-taller-arcilla-escritorio.webp';
import arcillaMov from '../assets/referencias/web-taller-arcilla-movil.webp';
import arcillaFull from '../assets/referencias/web-taller-arcilla-completa.webp';
import faroEsc from '../assets/referencias/web-faro-escritorio.webp';
import faroMov from '../assets/referencias/web-faro-movil.webp';

export interface Ref {
  src: ImageMetadata;
  alt: string;
  /** Marca ficticia y rubro, para el rótulo. */
  marca: string;
}

export const marcas = {
  cerro: 'Cerro Alegre, tostaduría',
  salvia: 'Salvia, cosmética natural',
  arcilla: 'Taller Arcilla, cerámica',
  faro: 'Faro, contabilidad',
} as const;

export const ref = {
  cafeHero: { src: cafeHero, alt: 'Lata de café de la marca Cerro Alegre junto a dos tazas, una negra y una verde salvia.', marca: marcas.cerro },
  cafeIdentidad: { src: cafeIdentidad, alt: 'Papelería de Cerro Alegre vista desde arriba: hoja membretada, tarjetas, sticker, muestras de color, lata de café y una taza.', marca: marcas.cerro },
  cafeIdentidadAncha: { src: cafeIdentidadAncha, alt: 'Papelería de Cerro Alegre vista desde arriba: hoja membretada, muestras de color, tarjetas, sticker, lata de café y una taza.', marca: marcas.cerro },
  cafeBolsa: { src: cafeBolsa, alt: 'Lata de café Cerro Alegre con etiqueta negra.', marca: marcas.cerro },
  salviaProducto: { src: salviaProducto, alt: 'Frascos de aceite, jabón líquido, bálsamo y jabones en barra de la marca Salvia sobre una base de piedra.', marca: marcas.salvia },
  salviaJabon: { src: salviaJabon, alt: 'Dos jabones en barra de Salvia, uno blanco y uno verde oliva.', marca: marcas.salvia },
  salviaFrasco: { src: salviaFrasco, alt: 'Frasco de aceite corporal de Salvia sobre fondo verde oliva.', marca: marcas.salvia },
  ceramica: { src: ceramica, alt: 'Jarrones y un cuenco de cerámica sobre pedestales blancos.', marca: marcas.arcilla },
  ceramicaDetalle: { src: ceramicaDetalle, alt: 'Dos cuencos de cerámica, uno blanco y uno negro, sobre fondo terracota.', marca: marcas.arcilla },
  manual: { src: manual, alt: 'Manual de marca abierto en las páginas de logotipo, paleta de color y tipografías de Cerro Alegre.', marca: marcas.cerro },
  socialGrilla: { src: socialGrilla, alt: 'Perfil de redes de Salvia en un celular, con una grilla de publicaciones que alterna fotos de producto y textos en sus colores.', marca: marcas.salvia },
  socialFormatos: { src: socialFormatos, alt: 'Tres historias verticales y dos plantillas de publicación de Salvia sobre fondo amarillo.', marca: marcas.salvia },
  presencia: { src: presencia, alt: 'Ficha en un mapa, resultado de búsqueda, página de contacto y perfil en redes de Taller Arcilla, con el mismo horario y dirección destacados en todos.', marca: marcas.arcilla },
  cerroEsc: { src: cerroEsc, alt: 'Portada del sitio de Cerro Alegre en computador: titular grande, botones y foto de producto.', marca: marcas.cerro },
  cerroMov: { src: cerroMov, alt: 'Sitio de Cerro Alegre en celular.', marca: marcas.cerro },
  cerroFull: { src: cerroFull, alt: 'Página completa del sitio de Cerro Alegre: portada, cafés de la semana y horarios.', marca: marcas.cerro },
  salviaEsc: { src: salviaEsc, alt: 'Landing page de Salvia en computador, con titular y foto de los productos.', marca: marcas.salvia },
  salviaMov: { src: salviaMov, alt: 'Landing page de Salvia en celular.', marca: marcas.salvia },
  arcillaEsc: { src: arcillaEsc, alt: 'Sitio de Taller Arcilla en computador, con el titular “Hecho a mano” en letras grandes.', marca: marcas.arcilla },
  arcillaMov: { src: arcillaMov, alt: 'Sitio de Taller Arcilla en celular.', marca: marcas.arcilla },
  arcillaFull: { src: arcillaFull, alt: 'Página completa del sitio de Taller Arcilla: portada, clases y nueva serie.', marca: marcas.arcilla },
  faroEsc: { src: faroEsc, alt: 'Sitio de Faro en computador, con titular y un panel de estado de documentos.', marca: marcas.faro },
  faroMov: { src: faroMov, alt: 'Sitio de Faro en celular.', marca: marcas.faro },
} satisfies Record<string, Ref>;

export const ROTULO = 'Ejemplo conceptual';

/** Color de la paleta asociado a cada servicio (ver docs/sistema-de-diseno.md). */
export const colorServicio: Record<string, 'celadon' | 'bur' | 'amarillo' | 'gris' | 'negro'> = {
  'diseno-web': 'celadon',
  branding: 'bur',
  rebranding: 'bur',
  'social-brand-kit': 'amarillo',
  'meta-ads': 'amarillo',
  'presencia-digital': 'gris',
  'soluciones-integradas': 'negro',
};

/*
 * Dirección visual 3: imágenes de ejemplo creadas por Cata (diciembre 2026) con generación de imágenes.
 * Siguen siendo marcas ficticias y se rotulan igual. Ver docs/recursos-y-licencias.md.
 */
import v3ArcillaWeb from '../assets/referencias/v3/arcilla-web.webp';
import v3ArcillaMovil from '../assets/referencias/v3/arcilla-movil.webp';
import v3ArcillaPresencia from '../assets/referencias/v3/arcilla-presencia.webp';
import v3CerroWeb from '../assets/referencias/v3/cerro-web.webp';
import v3CerroWebCompleta from '../assets/referencias/v3/cerro-web-completa.webp';
import v3CerroLata from '../assets/referencias/v3/cerro-lata.webp';
import v3CerroManual from '../assets/referencias/v3/cerro-manual.webp';
import v3CerroIdentidad from '../assets/referencias/v3/cerro-identidad.webp';
import v3CerroIdentidadAncha from '../assets/referencias/v3/cerro-identidad-ancha.webp';
import v3FaroWeb from '../assets/referencias/v3/faro-web.webp';
import v3SalviaPerfil from '../assets/referencias/v3/salvia-perfil.webp';
import v3SalviaFormatos from '../assets/referencias/v3/salvia-formatos.webp';
import v3SalviaLanding from '../assets/referencias/v3/salvia-landing-movil.webp';
import v3SalviaAceite from '../assets/referencias/v3/salvia-aceite.webp';
import v3SalviaJabones from '../assets/referencias/v3/salvia-jabones.webp';

export const ref3 = {
  arcillaWeb: { src: v3ArcillaWeb, alt: 'Portada del sitio de Taller Arcilla en computador: titular “Hecho a mano” sobre una foto de tazas, cuencos y un jarrón de cerámica.', marca: marcas.arcilla },
  arcillaMovil: { src: v3ArcillaMovil, alt: 'Sitio de Taller Arcilla en celular: titular “Hecho a mano”, botón “Conoce el taller” y una sección de piezas.', marca: marcas.arcilla },
  arcillaPresencia: { src: v3ArcillaPresencia, alt: 'Ficha en el mapa, resultado de búsqueda, página de contacto y perfil en redes de Taller Arcilla, con la misma dirección y horario en todos.', marca: marcas.arcilla },
  cerroWeb: { src: v3CerroWeb, alt: 'Portada del sitio de Cerro Alegre: titular “Café de origen, tostado en Chile”, una bolsa de café y una taza.', marca: marcas.cerro },
  cerroWebCompleta: { src: v3CerroWebCompleta, alt: 'Página completa del sitio de Cerro Alegre: portada, cafés de la semana, historia de la tostaduría y suscripción a novedades.', marca: marcas.cerro },
  cerroLata: { src: v3CerroLata, alt: 'Lata de café Cerro Alegre con ilustración de cerros, junto a un tazón y una taza de espresso sobre fondo burdeos.', marca: marcas.cerro },
  cerroManual: { src: v3CerroManual, alt: 'Manual de marca de Cerro Alegre abierto en las páginas de logotipo, variaciones, paleta de color y tipografías.', marca: marcas.cerro },
  cerroIdentidad: { src: v3CerroIdentidad, alt: 'Papelería de Cerro Alegre vista desde arriba: hoja membretada, lata, tarjetas, posavasos y muestras de color.', marca: marcas.cerro },
  cerroIdentidadAncha: { src: v3CerroIdentidadAncha, alt: 'Identidad de Cerro Alegre aplicada: lata, hoja membretada, tarjetas, posavasos y muestras de color sobre fondo burdeos.', marca: marcas.cerro },
  faroWeb: { src: v3FaroWeb, alt: 'Portada del sitio de Faro, estudio contable: titular “Tu contabilidad al día, sin estrés” y un panel con el estado de documentos.', marca: marcas.faro },
  salviaPerfil: { src: v3SalviaPerfil, alt: 'Perfil de Salvia en redes sociales: grilla que alterna fotos de producto y publicaciones de texto en verde oliva y crema.', marca: marcas.salvia },
  salviaFormatos: { src: v3SalviaFormatos, alt: 'Tres historias y dos publicaciones de Salvia con el mismo sistema de tipografía, hojas y fotos de producto.', marca: marcas.salvia },
  salviaLanding: { src: v3SalviaLanding, alt: 'Landing de Salvia en celular: “Cosmética natural”, productos destacados, ingredientes y beneficios.', marca: marcas.salvia },
  salviaAceite: { src: v3SalviaAceite, alt: 'Frasco gotario de aceite facial Salvia sobre una piedra, con hojas de salvia y flores pequeñas.', marca: marcas.salvia },
  salviaJabones: { src: v3SalviaJabones, alt: 'Dos jabones en barra Salvia, uno crema y uno verde, apilados sobre una piedra.', marca: marcas.salvia },
} satisfies Record<string, Ref>;
