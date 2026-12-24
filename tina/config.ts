import { defineConfig } from 'tinacms';
import type { TinaField } from 'tinacms';

// Prueba de edición visual. Solo cubre los proyectos.
const branch = process.env.CF_PAGES_BRANCH || process.env.HEAD || 'main';

const galeria = (name: string, label: string, description: string): TinaField => ({
  type: 'object',
  name,
  label,
  description,
  list: true,
  ui: { itemProps: (i) => ({ label: i?.pie || 'Imagen nueva' }), defaultItem: { alt: '', pie: '' } },
  fields: [
    { type: 'image', name: 'src', label: 'Imagen', ui: { validate: (v) => (v ? undefined : 'Elige una imagen') } },
    { type: 'string', name: 'alt', label: 'Descripción de la imagen' },
    { type: 'string', name: 'pie', label: 'Texto bajo la imagen' },
  ],
});
const parrafo = (name: string, label: string): TinaField => ({ type: 'string', name, label, required: true, ui: { component: 'textarea' } });

export default defineConfig({
  branch,
  clientId: process.env.PUBLIC_TINA_CLIENT_ID || '',
  token: process.env.TINA_TOKEN || '',
  build: { outputFolder: 'admin', publicFolder: 'public' },
  media: { tina: { publicFolder: 'src', mediaRoot: 'assets/proyectos' } },
  schema: {
    collections: [
      {
        name: 'proyectos',
        label: 'Proyectos',
        path: 'src/content/proyectos',
        format: 'md',
        ui: { router: ({ document }) => `/proyectos/${document._sys.filename}/`, allowedActions: { create: false, delete: false } },
        fields: [
          { type: 'string', name: 'titulo', label: 'Nombre', isTitle: true, required: true },
          parrafo('resumen', 'Resumen'),
          { type: 'string', name: 'rubro', label: 'Rubro', required: true },
          { type: 'string', name: 'ubicacion', label: 'Ubicación' },
          { type: 'string', name: 'alcance', label: 'Alcance', list: true },
          parrafo('contexto', 'Contexto'),
          parrafo('necesidad', 'Necesidad'),
          parrafo('solucion', 'Solución'),
          parrafo('direccionVisual', 'Dirección visual'),
          galeria('escritorio', 'Pantallas de escritorio', 'La primera es la imagen grande de la página.'),
          galeria('movil', 'Pantallas de celular', 'Capturas verticales.'),
          galeria('piezas', 'Piezas para redes', 'Historias y publicaciones de Instagram.'),
          { type: 'string', name: 'caracteristicas', label: 'Características', list: true },
          { type: 'image', name: 'portada', label: 'Portada en el listado', required: true },
          { type: 'string', name: 'portadaAlt', label: 'Descripción de la portada', required: true },
          { type: 'string', name: 'url', label: 'Dirección del sitio' },
          { type: 'string', name: 'seoTitulo', label: 'Título para Google', required: true },
          { type: 'string', name: 'descripcion', label: 'Descripción para Google', required: true, ui: { component: 'textarea', validate: (v?: string) => (v && v.length > 170 ? 'Máximo 170 caracteres' : undefined) } },
          { type: 'number', name: 'orden', label: 'Orden', required: true },
          { type: 'number', name: 'anio', label: 'Año' },
          { type: 'string', name: 'tipo', label: 'Tipo', options: ['real', 'conceptual'], required: true },
          { type: 'boolean', name: 'borrador', label: 'Borrador' },
          { type: 'datetime', name: 'verificadoEl', label: 'Revisado el', required: true },
          { type: 'string', name: 'servicios', label: 'Servicios relacionados', list: true },
          { type: 'string', name: 'pendiente', label: 'Nota interna' },
        ],
      },
    ],
  },
});
