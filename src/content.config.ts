import { defineCollection, reference } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { existsSync } from 'node:fs';

const paso = z.object({ titulo: z.string(), texto: z.string() });
const pregunta = z.object({ q: z.string(), a: z.string() });

const servicios = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/servicios' }),
  schema: z.object({
    titulo: z.string(),
    nombreCorto: z.string(),
    orden: z.number(),
    // 'disponible' se publica como contratable. 'proximamente' se muestra solo como área en preparación.
    estado: z.enum(['disponible', 'proximamente']),
    seoTitulo: z.string(),
    descripcion: z.string().max(170),
    resumen: z.string(),
    pose: z.string(),
    icono: z.string(),
    titular: z.string(),
    intro: z.string(),
    problemas: z.array(z.string()).default([]),
    paraQuien: z.array(z.string()).default([]),
    beneficios: z.array(z.object({ titulo: z.string(), texto: z.string() })).default([]),
    modalidades: z
      .array(z.object({ nombre: z.string(), paraQuien: z.string(), texto: z.string() }))
      .default([]),
    incluye: z.array(z.string()).default([]),
    noIncluye: z.array(z.string()).default([]),
    proceso: z.array(paso).default([]),
    aportaCliente: z.array(z.string()).default([]),
    recibes: z.array(z.string()).default([]),
    preguntas: z.array(pregunta).default([]),
    complementarios: z.array(reference('servicios')).default([]),
    proyectos: z.array(reference('proyectos')).default([]),
    // Marca el contenido que depende de documentación comercial aún no entregada.
    pendiente: z.string().optional(),
  }),
});

const proyectos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/proyectos' }),
  schema: ({ image: img }) => {
    // Los editores guardan /assets/...; Astro necesita la ruta relativa para optimizar la imagen.
    const image = () => z.preprocess((v) => (typeof v === 'string' ? v.replace(/^\/assets\//, '../../assets/') : v), img());
    // Una foto borrada o sin elegir se omite, para que un descuido al editar no detenga la publicación.
    const galeria = () =>
      z.preprocess(
        (lista) =>
          Array.isArray(lista)
            ? lista.filter((i) => {
                const src = typeof i?.src === 'string' ? i.src : '';
                const ok = src !== '' && existsSync(`src/assets/${src.replace(/^(\.\.\/\.\.|)\/assets\//, '')}`);
                if (!ok) console.warn(`[proyectos] Se omite una imagen que no existe: ${src || '(sin elegir)'}`);
                return ok;
              })
            : (lista ?? []),
        z.array(z.object({ src: image(), alt: z.string().nullish().transform((v) => v ?? ''), pie: z.string().nullish().transform((v) => v ?? '') })),
      );
    return z.object({
      titulo: z.string(),
      orden: z.number(),
      // 'real': trabajo publicado de Sekoa. 'conceptual': propuesta sin cliente, se rotula como tal.
      tipo: z.enum(['real', 'conceptual']),
      borrador: z.boolean().default(false),
      rubro: z.string(),
      ubicacion: z.string().optional(),
      anio: z.number().optional(),
      url: z.string().url().optional(),
      seoTitulo: z.string(),
      descripcion: z.string().max(170),
      resumen: z.string(),
      contexto: z.string(),
      necesidad: z.string(),
      solucion: z.string(),
      alcance: z.array(z.string()),
      direccionVisual: z.string(),
      caracteristicas: z.array(z.string()).default([]),
      verificadoEl: z.coerce.date(),
      portada: image(),
      portadaAlt: z.string(),
      escritorio: galeria(),
      movil: galeria(),
      piezas: galeria(),
      servicios: z.array(reference('servicios')).default([]),
      pendiente: z.string().optional(),
    });
  },
});

export const collections = { servicios, proyectos };
