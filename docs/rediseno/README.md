# Rediseño 2026-12: «Una marca, todas sus superficies»

Rama `rediseno`. Punto de restauración: `respaldo/antes-del-rediseno` (auditoría) y `respaldo/produccion-2026-12-24` (lo publicado). Nada de esto está en `main`.

## Concepto

Sekoa diseña una marca y la lleva a todos los lugares donde aparece. El hero lo muestra literalmente: una misma marca ficticia (Taller Arcilla) en sitio web, celular, tarjetas, publicaciones y anuncios, apoyados sobre una mesa blanca con soportes y sombras reales. Nada flota. Las pestañas (Sitio web, Identidad, Redes, Anuncios) reordenan las piezas; arrastrar gira la mesa y un clic acerca una pieza. El cierre de servicios (Soluciones integradas) usa la misma escena con todas las piezas juntas.

- Texto y escena no compiten: el titular, la bajada y los botones están en su propia columna (en celular, arriba del pliegue).
- Antes de WebGL se ve un render estático generado con la misma escena (`public/escena/render/`), así que el cambio no se nota ni mueve el diseño.
- El personaje no está en el hero. Aparece una vez, presentando al estudio en la introducción, apoyado en una línea de suelo con sombra.

## Tipografía

Se probaron siete combinaciones a 1200 y 390 px (Bricolage Grotesque, Instrument Sans, Hanken Grotesk, Schibsted Grotesk, General Sans, Fraunces, con Switzer de texto). Se eligió **Bricolage Grotesque + Switzer**:

- es la fuente de titulares del Brand Book;
- su eje de tamaño óptico le da carácter en tamaños grandes y se mantiene sobria en tamaños chicos;
- es OFL, así que puede ir en el repositorio público;
- cabe más texto por línea que General Sans al mismo cuerpo.

Para bajar el peso, se instanció con fontTools (ancho 100, peso 400–700, tamaño óptico completo): pasó de 131 KB a 74 KB.

## Referencias consultadas

Artículos de Codrops: House of Yellow, Bisous, Crosswire, Emotion Agency, Scroll-driven 3D portfolio, Dash Creative, Kononenko, OFF+BRAND y ULTRAGRID. Sitios de lusion, burocratik, itsoffbrand y cosmos. Artículo de Frontify sobre TWOMUCH, Mother Family, Foreign Policy y The Not Machine. Se tomaron principios, no piezas:

- un solo foco por sección;
- 3D con materiales creíbles y apoyado en el suelo;
- interacción que explica algo;
- retícula estricta con composiciones que cambian entre secciones.

## Tratamiento por servicio (`src/components/arte/`)

| Servicio | Visual | Marca ficticia |
|---|---|---|
| Diseño web | Explorador escritorio/celular (VisualWeb) | Taller Arcilla, Cerro Alegre, Faro |
| Branding | Retícula editorial de fotos de identidad | Cerro Alegre |
| Rebranding | Comparador antes/después, accesible con teclado | Faro |
| Social Brand Kit | Celular con perfil, publicación e historia + formatos | Salvia |
| Meta Ads | Celular con feed, historias, reels y Facebook + explicación de ubicaciones; sin cifras | Cerro Alegre |
| Presencia digital | Búsqueda, mapa, sitio y perfil con los mismos datos, anotado | Taller Arcilla |
| Soluciones integradas | Render de la escena con todas las piezas; destacado Rebranding + Desarrollo web | Taller Arcilla |

Todas las imágenes llevan el rótulo «Ejemplo conceptual» (hay una prueba que lo verifica).

## Licencias de recursos nuevos

- Bricolage Grotesque, Fraunces, Instrument Sans: SIL OFL 1.1 (`docs/licencias/`). Fraunces e Instrument Sans solo se usan dentro de las imágenes de las marcas ficticias.
- Three.js: MIT (dependencia existente).
- Texturas de la escena: páginas HTML propias (`scripts/referencias/arcilla/`) con recortes de las imágenes v3 que hizo Cata.
- Faro antes/después: HTML propio (`scripts/referencias/faro/rebranding.html`).
- No se usó código, imágenes ni modelos de otros sitios.

## Problemas corregidos

- El hero 3D era chico y estaba recargado, con una tarjeta flotante encima. En celular, la tarjeta tapaba la escena.
- El óvalo pasaba encima del texto de la introducción.
- Todos los servicios tenían la misma estructura y tarjetas grises, con imágenes en contenedores grises y rotadas.
- El logo del footer era gigante y quedaba cortado.
- «Soil Desert Technologies» se cortaba a mitad de palabra.
- Faltaban Rebranding y Meta Ads en la portada, el header, el cotizador, el cierre y el footer.
- El código del hero antiguo estaba sin usar (HeroEscena, hero-3d, Escena3D, estudio-scene, ServicioCapas, ServicioVisual): se eliminó.
- Había títulos condensados a mano (78–85 %) que no seguían el sistema.

## Resultados de las pruebas (24-12-2026, build local)

- `astro check`: 0 errores.
- Playwright: 68 de 68. Incluye axe WCAG 2.2 AA en todas las rutas, el formulario sin éxito simulado, el hero sin JavaScript, el comparador con teclado, la preselección de los servicios nuevos en el cotizador y los rótulos conceptuales.
- Desborde horizontal: ninguno en 14 rutas × 12 anchos (320–1920).
- Lighthouse:
  - Portada en celular: rendimiento 96–99, LCP 2,3–2,8 s. La variación es de la simulación local.
  - Portada en escritorio: 100.
  - Accesibilidad, buenas prácticas y SEO: 100.
  - CLS 0 y TBT 0 ms en todas.

## Pendientes de recursos

- Entregables y condiciones de Rebranding: qué incluye cada modalidad.
- Meta Ads: condiciones comerciales (duración mínima, reportes, quién paga la inversión y cómo, acceso a la cuenta publicitaria).
- Alcance de Web catálogo (cuántos productos, quién los carga).
- Alcance del trabajo de Sekoa en AgroHubs.
- Clave de Turnstile y autorización para un correo de prueba real.
- Estado de NFC y Datos (siguen «en preparación»).

## Decisiones comerciales para aprobar (no publicar sin el sí de Cata)

1. Rebranding como servicio, con dos modalidades: Actualización de identidad y Renovación de identidad.
2. Marketing digital y Meta Ads como servicio disponible (Gestión de campañas, Piezas publicitarias). La inversión va aparte y no hay resultados garantizados.
3. Rebranding + Desarrollo web como solución destacada.
4. Web catálogo como tercera modalidad web, y la nota de Web Brand Basics.
5. Sistemas de identidad y Aplicaciones visuales como modalidades de Branding.
6. Opciones nuevas en el cotizador: Rebranding, Rebranding + sitio web, Campañas en Meta Ads.
7. El titular del hero no cambió.

## Mantenimiento

- Cambiar la escena: editar `src/scripts/escena-superficies.ts` (composiciones en `COMPOSICIONES`, cámara en `CAMARA`) y luego correr `node scripts/render-escena.mjs`.
- Cambiar una textura: editar `scripts/referencias/arcilla/superficies.html`, capturar con `capturar.cjs` y volver a renderizar.
- Agregar un servicio: crear su `.md` en `src/content/servicios/`. Si tiene visual propio, agregar su componente en `ArteServicio.astro` y su variante en `index.astro`. Si se cotiza, agregarlo a `SERVICIOS_OPCIONES`.
