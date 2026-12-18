# CLAUDE.md

Sitio oficial de Sekoa (estudio creativo digital, Chile). Astro 7 estático + TypeScript + CSS propio + Three.js. Todo el contenido y la interfaz están en español de Chile.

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
- **Marca:** solo Bricolage Grotesque y Libre Baskerville en la interfaz. Blanco y negro son la base; cada color de la paleta tiene un rol fijo (celadón web, burdeos identidad y cierre, amarillo redes, gris presencia; ver `docs/sistema-de-diseno.md`). Logo Ruta 06 y personaje sin rostro no se redibujan: se usan los archivos del kit (`src/assets/marca`, `src/assets/personaje`). El personaje va solo en 2D y solo donde tiene intención.
- **Imágenes de ejemplo:** marcas ficticias (Cerro Alegre, Salvia, Taller Arcilla, Faro), siempre con el rótulo "Ejemplo conceptual". Nunca se presentan como clientes ni se mezclan con `src/content/proyectos`.
- No modifiques el Brand Book ni decisiones registradas en `docs/decisiones.md` sin autorización de Cata.

## Dónde está cada cosa

- Servicios y proyectos: `src/content/**.md` (esquema en `src/content.config.ts`). El campo `pendiente` muestra un aviso solo en desarrollo.
- Preguntas generales y proceso: `src/data/estudio.ts`.
- Reglas del formulario (cliente y servidor): `src/lib/cotizacion.ts`. Función: `functions/api/cotizar.ts`.
- 3D de portada: `src/components/Escena3D.astro` (decide si carga, render fijo) y `src/scripts/estudio-scene.ts`. Pantallas en `public/3d/pantallas/`. Renders fijos: `scripts/poster.mjs`.
- Imágenes de ejemplo: `src/data/referencias.ts` (catálogo y rótulos), `src/components/ServicioVisual.astro` (composición por servicio). Fuentes para regenerarlas: `scripts/referencias/`.
- Tokens: `src/styles/tokens.css`.

## Detalles técnicos que muerden

- Las clases que se pasan a un componente hijo necesitan `:global(.clase)` en el estilo del padre (estilos con alcance de Astro).
- `[hidden]` está forzado a `display: none !important` en `global.css`.
- `astro preview` es un proceso único en Astro 7: si ya hay uno corriendo, las pruebas lo reutilizan en el puerto 4321.
- El 3D se carga solo en escritorio (puntero fino), después de `load` y del primer gesto (mouse, scroll o teclado). En táctil queda el render fijo. Respeta `prefers-reduced-motion`, ahorro de datos y equipos con poca memoria.
