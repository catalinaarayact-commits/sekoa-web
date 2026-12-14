# Accesibilidad

Objetivo: WCAG 2.2 nivel AA. Estado al 14-12-2026.

## Verificación automática

- **axe-core** (vía `@axe-core/playwright`) en las 15 páginas públicas con las reglas `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` y `wcag22aa`: **0 incumplimientos serios o críticos**. Se corre en `npm test`.
- **Lighthouse, accesibilidad:** 100 en las 15 páginas, móvil y escritorio (ver `lighthouse/resumen.md`).
- **Desborde horizontal:** ninguno en 320, 360, 390, 430, 768, 1024, 1280, 1440 y 1920 px (prueba automática).

## Verificado en las pruebas de extremo a extremo

- Enlace "Saltar al contenido" como primer elemento enfocable.
- Menú móvil con `aria-expanded`, cierre con Escape y foco gestionado.
- Formulario: etiquetas en todos los campos, errores asociados con `aria-describedby` y `aria-invalid`, foco al primer error, mensaje de estado con `role="alert"`, avance por pasos sin perder datos.
- Con `prefers-reduced-motion: reduce` no se carga el 3D y se muestra la pose fija.

## Decisiones de diseño accesible

- Texto secundario con `--c-texto-suave` (6.6:1) en vez del gris de marca #6F6F71 (5.0:1), para tener margen en tamaños pequeños.
- Foco visible con doble anillo blanco y burdeos, también sobre fondos negros.
- Áreas táctiles de 44 px como mínimo en enlaces de navegación, opciones y botones.
- El contenido nunca depende del 3D: la pose oficial en imagen está siempre en el HTML.
- Preguntas frecuentes con `<details>` nativo, operable sin JavaScript.

## Falta revisar a mano

- Lectores de pantalla reales (VoiceOver en iOS y macOS, NVDA en Windows).
- Zoom al 200 % y 400 % en Safari y Firefox.
- Navegación solo con teclado en Safari.
