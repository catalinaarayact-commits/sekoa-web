# Decisiones

Registro de decisiones del sitio. Las que dependen de Cata están marcadas.

| # | Decisión | Por qué | Estado |
|---|---|---|---|
| 1 | Concepto "la figura que se convierte en lo que construimos" | Usa el personaje sin rostro y la secuencia de transformación del Brand Book en vez de inventar un recurso visual nuevo | Aprobada por Cata (14-12-2026) |
| 2 | Astro estático + TypeScript + CSS propio | HTML rápido y accesible sin framework de interfaz en el navegador. Contenido en Markdown con esquema validado | Aprobada con la dirección creativa |
| 3 | Three.js solo para la figura, con carga diferida | El 3D es el elemento distintivo, pero no puede afectar la carga ni la accesibilidad | Reemplazada por la 14 (pedido de Cata, 15-12-2026) |
| 4 | Poses 3D por vectorización y extrusión | No existen modelos 3D del personaje. Extruir los contornos oficiales mantiene la silueta exacta sin redibujarla | Retirada: el resultado perdía la identidad del personaje (Cata, 15-12-2026) |
| 5 | Cloudflare Pages + Turnstile + Resend | Mismo proveedor que ya figuraba en el hub de Ulmia para hosting; planes gratuitos suficientes para un sitio de estudio; sin servidor que mantener | Propuesta. Requiere cuentas de Sekoa |
| 6 | Sin precios en ninguna parte | Pedido explícito del brief; además los precios no están definidos | Regla |
| 7 | Solo proyectos con evidencia (EKS, Soil Desert Technologies) | Las capturas son de los sitios publicados. AgroHub no se pudo verificar | Regla; ampliar con permiso de clientes |
| 8 | Servicios futuros sin página propia | NFC y Datos se mencionan como "en preparación" sin enlace | Regla |
| 9 | Una sola banda burdeos por página (Cierre) | El burdeos es acento; repetirlo le quita fuerza | Reemplazada por la 15 (pedido de Cata, 15-12-2026) |
| 10 | Formulario en tres pasos con alternativa sin JavaScript | Reduce abandono sin depender de JavaScript para funcionar | Diseño |
| 11 | Fuentes autoalojadas | Sin dependencia de Google Fonts, mejor privacidad y CSP estricta | Técnica |
| 12 | Sin analítica | No hay una decidida; agregar una exige revisar privacidad | Pendiente de Cata |
| 13 | Logo como SVG vectorizado desde PNG | Permite usarlo en cualquier tamaño (pie de página) sin pixelarse | Provisional hasta tener el maestro vectorial |
| 14 | 3D de portada con dispositivos y webs de ejemplo; personaje solo en 2D | El 3D explica el servicio principal y el personaje conserva su silueta original. Ver `docs/auditoria-segunda-iteracion.md` | Implementada en la segunda iteración, pendiente de revisión de Cata |
| 15 | Estrategia cromática con rol fijo por color (celadón web, burdeos identidad, amarillo redes, gris presencia) | Cata pidió que toda la paleta tenga presencia, sin concentrarla en el pie | Implementada, pendiente de revisión de Cata |
| 16 | Información comercial visible en portada y catálogo | Cata pidió menos clics para entender los servicios | Implementada |
| 17 | Biblioteca de imágenes de ejemplo con marcas ficticias, siempre rotuladas | Mostrar cómo se ve cada servicio sin inventar clientes ni mezclarlo con el portafolio | Implementada |
