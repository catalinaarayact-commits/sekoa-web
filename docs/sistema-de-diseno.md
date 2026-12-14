# Sistema de diseño

Fuente de verdad: `src/styles/tokens.css`. Este documento explica cómo usarlos. Basado en el Brand Book de Sekoa; la voz y la retícula del Brand Book son propuestas, no decisiones aprobadas.

## Color

| Token | Valor | Uso |
|---|---|---|
| `--c-blanco` | #FFFFFF | Fondo principal |
| `--c-negro` | #000000 | Texto, botones, bandas negras (proyectos, pie) |
| `--c-burdeos` | #780000 | Acento: foco, error, hover de botón, **una** banda de cierre por página |
| `--c-celadon` | #7DC4CE | Reservado; no se usa en la interfaz actual |
| `--c-amarillo` | #EDE7B3 | Marcadores pequeños (viñetas de alcance, etiqueta "conceptual") |
| `--c-gris` | #6F6F71 | Del Brand Book; en texto se usa la variante accesible `--c-texto-suave` |
| `--c-papel` | #F4F4F3 | Bandas claras alternas, fondo de ilustraciones |
| `--c-texto-suave` | #5B5B5D | Texto secundario sobre blanco (6.6:1) |
| `--c-texto-suave-osc` | #B4B4B6 | Texto secundario sobre negro (9.6:1) |

Proporción aproximada: 65 % blanco, 20 % negro, 10 % papel/gris, 5 % burdeos y amarillo.

## Tipografía

- **Bricolage Grotesque** (variable, autoalojada, latin y latin-ext). Títulos con ancho reducido (`font-stretch` 82 % y 88 %) y tracking negativo. Texto corrido en ancho normal.
- **Libre Baskerville** itálica, solo para una frase de énfasis dentro de un título (clase `.serif`). Nunca en párrafos largos.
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
| `BrowserFrame` / `PhoneFrame` | Marcos de línea derivados del icono "ventana web". Solo con capturas reales |
| `Figura3D` | Personaje extruido en 3D con pose fija de respaldo |
| `Pose`, `Icon` | PNG oficiales del kit, convertidos a WebP al compilar |
| `Faq` | `<details>` nativo |
| `Formulario` | Opciones como bloques de borde negro; la elegida se invierte a negro |
| `Cierre` | Única banda burdeos. Atajos a cotizar por servicio |

## Movimiento

- Duraciones `--d-fast` 180 ms, `--d-mid` 450 ms, `--d-slow` 900 ms y curva `--ease`. Con `prefers-reduced-motion` todas valen 0.
- Sin scroll secuestrado, sin animaciones de entrada en cada bloque. El movimiento está concentrado en la figura y en los estados de hover y foco.
- Transiciones entre páginas con View Transitions nativas (`@view-transition`), que el navegador omite si no las soporta.

## La figura 3D

- Las poses del kit se vectorizaron con potrace (`public/3d/poses.json`, 14 poses, 17 KB comprimido) y se extruyen en Three.js con biselado. Material negro mate, sombra suave y luz de contorno burdeos.
- Cambia de pose con un gesto de compresión y estiramiento (420 ms). En Inicio recorre la secuencia de transformación del Brand Book; en la lista de servicios responde al servicio activo.
- Carga solo si: hay WebGL, no se pidió movimiento reducido ni ahorro de datos, el equipo tiene 4 GB o más de memoria y 4 núcleos o más. En táctil espera el primer gesto; en escritorio, a que la página quede libre. Se pausa fuera de pantalla o con la pestaña oculta.
- La pose PNG oficial siempre está en el HTML como alternativa y como contenido para lectores de pantalla.

## Accesibilidad

- Foco visible burdeos con doble anillo. Áreas táctiles de 44 px como mínimo.
- Contraste AA verificado con axe en todas las páginas.
- Enlace para saltar al contenido, un `h1` por página, `lang="es-CL"`, formularios con etiquetas y mensajes de error asociados (`aria-describedby`, `aria-invalid`).
