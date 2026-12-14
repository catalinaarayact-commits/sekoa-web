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
- **Marca:** solo Bricolage Grotesque y Libre Baskerville. Blanco y negro dominan; burdeos `#780000` es acento (una banda de cierre por página como máximo). Logo Ruta 06 y personaje sin rostro no se redibujan: se usan los archivos del kit (`src/assets/marca`, `src/assets/personaje`).
- No modifiques el Brand Book ni decisiones registradas en `docs/decisiones.md` sin autorización de Cata.

## Dónde está cada cosa

- Servicios y proyectos: `src/content/**.md` (esquema en `src/content.config.ts`). El campo `pendiente` muestra un aviso solo en desarrollo.
- Preguntas generales y proceso: `src/data/estudio.ts`.
- Reglas del formulario (cliente y servidor): `src/lib/cotizacion.ts`. Función: `functions/api/cotizar.ts`.
- Figura 3D: `src/components/Figura3D.astro` (decide si carga) y `src/scripts/figura-scene.ts` (escena). Las poses 3D salen de `public/3d/poses.json`.
- Tokens: `src/styles/tokens.css`.

## Detalles técnicos que muerden

- Las clases que se pasan a un componente hijo necesitan `:global(.clase)` en el estilo del padre (estilos con alcance de Astro).
- `[hidden]` está forzado a `display: none !important` en `global.css`.
- `astro preview` es un proceso único en Astro 7: si ya hay uno corriendo, las pruebas lo reutilizan en el puerto 4321.
- El 3D se carga después del primer gesto en pantallas táctiles y después de `load` + inactividad en escritorio. Respeta `prefers-reduced-motion`, ahorro de datos y equipos con poca memoria.
