# Guía de contenido

El contenido vive en archivos Markdown con un encabezado de datos (frontmatter). Si falta un campo obligatorio o tiene un formato incorrecto, `npm run build` falla y dice cuál es. Después de cualquier cambio: `npm run build && npm test`.

## Voz

- Directa y cercana, en segunda persona ("tu negocio"). Sin grandilocuencia ni promesas de resultados.
- Frases cortas. Un dato concreto vale más que un adjetivo.
- Nunca: precios, cifras no verificadas, testimonios inventados, "primeros en Google", "líderes", "los mejores".

## Agregar un proyecto

1. Crear la carpeta `src/assets/proyectos/<id>/` con capturas reales en JPG:
   - escritorio a 1600 × 1000 o similar (16:10), móvil a 780 × 1688 (390 × 844 al doble), piezas de redes en 1080 × 1920.
2. Copiar `src/content/proyectos/eks.md` como `<id>.md` y completar:
   - `tipo`: `real` (cliente) o `conceptual` (sin cliente; se marca como tal en el sitio).
   - `borrador: true` lo oculta del sitio hasta que esté listo.
   - `caracteristicas`: solo lo que se puede comprobar en el sitio publicado; actualizar `verificadoEl` con la fecha de revisión.
   - `servicios`: ids de `src/content/servicios/` relacionados.
   - `pendiente`: nota interna (se ve solo en desarrollo).
3. Todas las imágenes necesitan `alt` que describa lo que se ve.

## Editar un servicio

`src/content/servicios/<id>.md`. Campos principales: `titular`, `intro`, `problemas`, `paraQuien`, `beneficios`, `modalidades`, `incluye`, `noIncluye`, `proceso`, `aportaCliente`, `recibes`, `preguntas`, `complementarios`, `proyectos`.

- `estado: proximamente` lo saca de las páginas y lo muestra como "en preparación". Cambiar a `disponible` solo cuando el servicio se pueda contratar.
- `descripcion` (máximo 170 caracteres) es la descripción para buscadores.
- Borrar el campo `pendiente` cuando Cata apruebe el alcance.

## Preguntas frecuentes

- Generales: `preguntasGenerales` en `src/data/estudio.ts`.
- Por servicio: campo `preguntas` del servicio. Aparecen en la página del servicio y en /preguntas/.

## Datos de contacto

`src/data/site.ts`, objeto `contact`. Al completarlos aparecen solos en el pie, en Contacto, en la política de privacidad y en los datos estructurados. WhatsApp va en formato internacional sin espacios ni `+` (por ejemplo `569XXXXXXXX`).

## Personaje e iconos

Usar `<Pose name="14_saludando" />` e `<Icon name="13_check" />` con los nombres de archivo de `src/assets/personaje` y `src/assets/iconos`. No editar ni redibujar los archivos del kit.
