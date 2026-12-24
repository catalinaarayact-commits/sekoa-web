# Taller Arcilla: superficies de la escena 3D

Marca ficticia (ejemplo conceptual) usada en el hero de la portada. No es cliente de Sekoa.

- `superficies.html`: interfaces reales en HTML/CSS (sitio de escritorio y celular, tarjetas, hoja,
  paleta, publicaciones, perfil, historia y anuncio en el feed). Cada una se abre con `#id`.
- `ficha.html`: ficha negra de Sekoa que acompaña cada composición (`#web`, `#identidad`, `#redes`, `#anuncios`).
- `fotos/`: recortes de las imágenes v3 de Taller Arcilla hechas por Cata (`src/assets/referencias/v3`).
- Fuentes de la marca ficticia: Fraunces e Instrument Sans (SIL OFL, `docs/licencias/`).

Para regenerar: capturar cada superficie con Playwright al tamaño indicado en `capturar.cjs`, guardarlas en
`public/escena/arcilla/*.webp` y luego correr `node scripts/render-escena.mjs` para las imágenes estáticas.
El perfil usa las publicaciones ya capturadas (`p-post1.jpg`…): capturar primero post1, post2 y post3.
