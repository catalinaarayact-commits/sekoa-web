# Auditoría y segunda iteración (diciembre 2026)

Punto de restauración de la primera versión: rama `respaldo/v1-primera-propuesta` (y etiqueta local `v1-primera-propuesta`). Capturas: `docs/capturas/antes/` y `docs/capturas/despues/`.

## 1. Auditoría de la primera versión

### Clics para entender los servicios

| Pregunta del visitante | Antes | Después |
|---|---|---|
| ¿Qué servicios hay? | 0 clics (lista de una línea por servicio) | 0 clics (índice con color bajo la portada y un bloque por servicio) |
| ¿Qué incluye un servicio? | 1 clic a la página del servicio y bajar hasta "Alcance" | 0 clics en portada (lo principal) o 1 clic al catálogo (todo) |
| Comparar los cinco servicios | 5 páginas: unos 10 clics entre ir y volver | 1 clic: el catálogo los muestra uno tras otro con índice fijo |
| ¿Cómo se vería mi web o mi marca? | Sin respuesta: solo dos proyectos reales | Imágenes de ejemplo por servicio, en portada, catálogo y páginas de servicio |

### Hallazgos

- **Información:** la portada mostraba cada servicio en una línea; el catálogo agregaba modalidades pero dejaba "qué incluye" y "qué no incluye" dentro de cada página. El proceso era un carrusel horizontal.
- **Color:** la experiencia era blanco y negro con una sola banda burdeos al final. Celadón y amarillo no aparecían; el gris solo como texto.
- **Personaje:** aparecía en 10 lugares (portada 3D, lista de servicios 3D, cada ilustración del catálogo, ocho etapas del proceso, cada página de servicio en 3D, cierre en todas las páginas, cotizar, estudio, 404, confirmaciones). La extrusión 3D lo convertía en una mancha negra que no se reconocía.
- **Imágenes:** solo capturas de EKS y Soil Desert Technologies, que se repetían en portada, proyectos y páginas de servicio. Ninguna imagen mostraba branding, redes o presencia digital.
- **Patrones genéricos:** servicios en plantilla idéntica (imagen gris claro + texto alternado), el personaje junto a casi todos los títulos, el mismo fondo papel para todas las ilustraciones.
- **Lo que funcionaba y se conservó:** titular y voz de la portada, tipografía y retícula, filetes negros en vez de tarjetas, banda negra de proyectos con capturas reales, óvalo gestual sobre "fáciles de encontrar", formulario en tres pasos, FAQ nativo, rendimiento y accesibilidad.

## 2. Cambios y el problema que resuelve cada uno

| Cambio | Problema |
|---|---|
| Portada: cinco bloques de servicio con qué resuelve, qué incluye, modalidades, visual y dos acciones | Había que entrar a cada página para entender la oferta |
| Cinco composiciones distintas (texto + visual, visual ancho a sangre, banda de color, visual a la izquierda, mosaico) | Todos los servicios usaban la misma plantilla |
| Catálogo con toda la información visible, índice lateral fijo en escritorio y barra de anclas en celular | Entrar y salir de páginas para comparar |
| Índice de servicios con color bajo la portada; pie enlaza al catálogo | Recorridos largos |
| Proceso en una grilla de ocho etapas, sin carrusel ni poses | Información escondida en desplazamiento horizontal; personaje repetido |
| Rol fijo para cada color (ver `sistema-de-diseno.md`) | Paleta reducida a blanco, negro y un cierre burdeos |
| Biblioteca de imágenes de ejemplo con cuatro marcas ficticias | Sin imágenes que expliquen los servicios; riesgo de confundir ejemplos con portafolio |
| 3D de portada con computador y celular mostrando las webs de ejemplo | El 3D dependía del personaje y no explicaba nada |
| Personaje solo en 2D y en cuatro lugares (portada "Qué es Sekoa", Estudio, 404, confirmaciones) | Personaje sin propósito en casi todas las secciones |

## 3. Pendiente de Cata

- Revisar si los ejemplos y sus marcas ficticias le parecen adecuados, o si prefiere otros rubros.
- Confirmar la estrategia cromática (decisión 15 en `decisiones.md`).
- Cuando haya más proyectos reales con permiso, agregarlos en `src/content/proyectos/`.
