# Sistema de diseño

Fuente de verdad: `src/styles/tokens.css`. Este documento explica cómo usarlos. Basado en el Brand Book de Sekoa; la voz y la retícula del Brand Book son propuestas, no decisiones aprobadas.

## Color

Segunda iteración (diciembre 2026): a pedido de Cata, toda la paleta tiene presencia intencional. Blanco y negro siguen como base; cada color tiene un rol fijo para que su aparición nunca sea al azar.

| Token | Valor | Rol |
|---|---|---|
| `--c-blanco` | #FFFFFF | Fondo principal, descanso entre bloques de color |
| `--c-negro` | #000000 | Texto, botones, banda de proyectos, pie |
| `--c-celadon` | #7DC4CE | **Web y tecnología.** Escenario 3D de la portada, visual de Diseño web, banda "Por qué un estudio pequeño" |
| `--c-burdeos` | #780000 | **Identidad.** Visual de Branding, cifras del proceso, foco, error y el cierre comercial |
| `--c-amarillo` | #EDE7B3 | **Redes y calidez.** Banda "Qué es Sekoa", Social Brand Kit, personalidad del personaje en Estudio |
| `--c-gris` | #6F6F71 | **Presencia y datos.** Visual de Presencia digital (solo texto blanco encima) |
| `--c-papel` | #F4F4F3 | Bandas claras secundarias |
| `--c-texto-suave` | #5B5B5D | Texto secundario sobre blanco (6.6:1) |
| `--c-texto-suave-osc` | #B4B4B6 | Texto secundario sobre negro (9.6:1) |

Bandas de color: `.band-celadon`, `.band-amarillo`, `.band-gris`, `.band-bur`, `.band-black`. Cada una redefine `--ink`, `--muted`, `--rule` y `--focus` con contraste AA comprobado (axe en todas las páginas).

Reglas:
- El color va en superficies grandes (escenarios de imagen, bandas), no en iconos ni botones.
- Nunca dos bandas del mismo color seguidas. En la portada el orden es blanco, amarillo, servicios (celadón, burdeos, amarillo, gris, negro), negro, blanco, celadón, blanco, burdeos, negro.
- Celadón y amarillo nunca como color de texto sobre blanco (no alcanzan contraste).
- El índice de servicios (portada, catálogo) usa un cuadrado del color de cada servicio como clave visual.

## Tipografía

- **Hedvig Letters Serif** (OFL, en el repositorio) para titulares, en su único peso, 400. Es una serif contemporánea con trazo caligráfico en las uniones: se ve editorial y de estudio sin volverse antigua. Desde el 29-12-2026, a pedido de Cata; reemplaza a Bricolage Grotesque.
- **Geist** (OFL, variable 100–900, en el repositorio) para texto, interfaz y números. Reemplaza a Switzer.
- Nunca dos familias ni dos colores dentro de un mismo titular. La clase `.serif` quedó neutralizada.
- Escala fluida: `--t-display`, `--t-h1`…`--t-h4`, `--t-lead`, `--t-body` (17 px), `--t-small`, `--t-label` (13 px).

## Retícula y espacio

- 4 columnas en móvil, 12 desde 900 px. `--gutter` y `--col-gap` fluidos. Ancho máximo `--max` (86 rem).
- Espaciado en escala `--s-1` a `--s-10`; separación entre secciones `--section`.
- Las secciones se separan con filetes de 1 px negro, no con sombras ni tarjetas.

## Componentes

| Componente | Notas |
|---|---|
| `.btn` | Rectangular, radio 2 px, negro. Hover burdeos y la flecha del set gestual avanza 4 px. Variantes `--light` y `--ghost`. Alto mínimo 52 px |
| `.link` | Subrayado de 1 px dibujado con `background`, para controlar grosor y distancia |
| `BrowserFrame` / `PhoneFrame` | Marcos de línea derivados del icono "ventana web". Capturas reales (proyectos) o de webs de ejemplo (rotuladas) |
| `Escena3D` | Portada 3D: computador y celular con webs de ejemplo, render fijo de respaldo |
| `ServicioBloque` | Servicio completo en la portada (qué resuelve, qué incluye, modalidades, visual). Cinco variantes de composición |
| `ServicioVisual` | Composición de imágenes de ejemplo propia de cada servicio, en su color, con el rótulo "Ejemplo conceptual" |
| `Pose`, `Icon` | PNG oficiales del kit, convertidos a WebP al compilar |
| `Faq` | `<details>` nativo |
| `Formulario` | Opciones como bloques de borde negro; la elegida se invierte a negro |
| `Cierre` | Banda burdeos de cierre. Atajos a cotizar por servicio |

## Movimiento

- Duraciones `--d-fast` 180 ms, `--d-mid` 450 ms, `--d-slow` 900 ms y curva `--ease`. Con `prefers-reduced-motion` todas valen 0.
- Sin scroll secuestrado, sin animaciones de entrada en cada bloque. El movimiento está concentrado en la figura y en los estados de hover y foco.
- Transiciones entre páginas con View Transitions nativas (`@view-transition`), que el navegador omite si no las soporta.

## 3D y personaje

> Desde el 18-12-2026 (fase 1 de la dirección visual final) el hero es `HeroEscena`: capas CSS 3D con acrílico celadón, volumen burdeos, computador y celular con imágenes de ejemplo, y el personaje como silueta pequeña. Lo de abajo describe la escena WebGL anterior, que ya no se usa en portada.

- **El personaje no se usa en 3D.** La extrusión de la primera versión perdía su identidad (se leía como una mancha). Se usa solo en 2D, con los PNG oficiales, y solo donde tiene intención: una secuencia pequeña en "Qué es Sekoa" (portada), la sección de personalidad en Estudio, la página 404 y las confirmaciones de envío.
- **3D de la portada** (`src/scripts/estudio-scene.ts`): computador gris frío y celular negro sobre un bloque amarillo, fondo celadón. Las pantallas muestran las webs de ejemplo y cambian cada 4 s con fundido; el puntero inclina levemente la escena. Botones debajo para elegir el ejemplo.
- Misma dirección que los renders de la biblioteca: materiales mate, una luz de ventana suave desde la izquierda, sombras de contacto, sin reflejos fuertes ni brillos. Nada flota.
- Carga solo en escritorio con puntero fino, WebGL, sin movimiento reducido ni ahorro de datos y con 4 GB/4 núcleos o más; después de `load` y del primer gesto. En táctil se queda el render fijo (mismo encuadre, generado con `scripts/poster.mjs`). Se pausa fuera de pantalla.

## Imágenes de ejemplo (biblioteca de referencias)

- Webs ficticias hechas en HTML y CSS (`scripts/referencias/webs/`) y capturadas con Playwright: texto legible, estructuras reales.
- Objetos de marca (latas, tazas, papelería, frascos, cerámica) modelados y renderizados en Three.js con un estudio común (`scripts/referencias/estudio/`).
- Piezas de branding, redes y presencia digital como composiciones HTML (`scripts/referencias/piezas/`).
- Cuatro marcas ficticias, cada una con paleta y tipografías propias: Cerro Alegre (tostaduría), Salvia (cosmética natural), Taller Arcilla (cerámica), Faro (contabilidad). Siempre rotuladas "Ejemplo conceptual · marcas ficticias · no son clientes de Sekoa".
- Regenerar: `python3 -m http.server 4400` en la raíz y `node scripts/referencias/generar.mjs todo`; luego copiar a `src/assets/referencias/` como WebP.

## Accesibilidad

- Foco visible burdeos con doble anillo. Áreas táctiles de 44 px como mínimo.
- Contraste AA verificado con axe en todas las páginas.
- Enlace para saltar al contenido, un `h1` por página, `lang="es-CL"`, formularios con etiquetas y mensajes de error asociados (`aria-describedby`, `aria-invalid`).
