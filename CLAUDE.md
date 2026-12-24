# CLAUDE.md

Sitio oficial de Sekoa (estudio creativo digital, Chile). Astro 7 estático + TypeScript + CSS propio. Todo el contenido y la interfaz están en español de Chile.

## Comandos

- `npm run dev` / `npm run build` / `npm run preview` / `npm run check`
- `npm test` (Playwright: proyectos `unit` y `e2e`). Si no hay Chromium de Playwright, usa `CHROME_PATH=/ruta/a/chrome`.
- `npm run capturas -- <base> <rutas,separadas> <anchos>` para revisión visual.

## Reglas que no se negocian

- **Sin precios** en ninguna página, metadata ni dato estructurado. Hay una prueba que lo verifica.
- **No inventar** datos de contacto, cifras, años, clientes, testimonios, premios ni resultados. Los datos de contacto viven en `src/data/site.ts` y quedan en `null` hasta que Cata los entregue; los componentes no muestran nada que sea `null`.
- **Servicios futuros** (NFC, Datos) tienen `estado: proximamente` y no generan página. No los presentes como disponibles.
- **El formulario nunca simula éxito.** Solo se redirige a `/cotizar/enviado/` si el servidor responde `ok: true`.
- **No prometer posiciones en Google** ni resultados garantizados.
- **Marca:** solo Bricolage Grotesque (titulares, OFL, en `public/fonts/bricolage/`) y Switzer (texto) en la interfaz, una sola familia por titular. Switzer no está en el repo (licencia ITF FFL, repo público): `npm run dev`/`build` la descarga con `scripts/fuentes.mjs` a `public/fonts/fontshare/`. Blanco y negro son la base; cada color de la paleta tiene un rol fijo (celadón web, burdeos identidad y cierre, amarillo redes, gris presencia; ver `docs/sistema-de-diseno.md`). Logo Ruta 06 y personaje sin rostro no se redibujan: se usan los archivos del kit (`src/assets/marca`, `src/assets/personaje`). El personaje va solo en 2D y solo donde tiene intención.
- **Imágenes de ejemplo:** marcas ficticias (Cerro Alegre, Salvia, Taller Arcilla, Faro), siempre con el rótulo "Ejemplo conceptual". Nunca se presentan como clientes ni se mezclan con `src/content/proyectos`.
- No modifiques el Brand Book ni decisiones registradas en `docs/decisiones.md` sin autorización de Cata.

## Dónde está cada cosa

- Servicios y proyectos: `src/content/**.md` (esquema en `src/content.config.ts`). El campo `pendiente` muestra un aviso solo en desarrollo.
- Preguntas generales y proceso: `src/data/estudio.ts`.
- Reglas del formulario (cliente y servidor): `src/lib/cotizacion.ts`. Función: `functions/api/cotizar.ts`.
- Hero de portada: `src/components/HeroSuperficies.astro` (pestañas, renders estáticos de respaldo en `public/escena/render/`) + `src/scripts/escena-superficies.ts` (escena WebGL que se carga con el primer gesto). Si cambias la escena o sus texturas (`public/escena/arcilla/`, fuentes en `scripts/referencias/arcilla/`), regenera los renders con `node scripts/render-escena.mjs` para que el respaldo siga idéntico.
- Visual de cada servicio: `src/components/arte/` (`ArteServicio.astro` elige por id). Bloque de servicio en portada: `src/components/ServicioBloque.astro`. Header y panel de servicios: `src/components/Header.astro`.
- Imágenes v3 (hechas por Cata): `src/assets/referencias/v3/`, catálogo `ref3` en `src/data/referencias.ts`.
- Imágenes de ejemplo: `src/data/referencias.ts` (catálogo y rótulos), `src/components/ServicioVisual.astro` (composición por servicio). Fuentes para regenerarlas: `scripts/referencias/`.
- Tokens: `src/styles/tokens.css`.

## Detalles técnicos que muerden

- Las clases que se pasan a un componente hijo necesitan `:global(.clase)` en el estilo del padre (estilos con alcance de Astro).
- `[hidden]` está forzado a `display: none !important` en `global.css`.
- `astro preview` es un proceso único en Astro 7: si ya hay uno corriendo, las pruebas lo reutilizan en el puerto 4321.
- El hero no cambia solo: el visitante elige la pestaña (decisión de la auditoría del 24-12-2026).
