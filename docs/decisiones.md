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
| 14 | 3D de portada con dispositivos y webs de ejemplo; personaje solo en 2D | El 3D explica el servicio principal y el personaje conserva su silueta original. Ver `docs/auditoria-segunda-iteracion.md` | Reemplazada por la 19 (pedido de Cata, 18-12-2026) |
| 15 | Estrategia cromática con rol fijo por color (celadón web, burdeos identidad, amarillo redes, gris presencia) | Cata pidió que toda la paleta tenga presencia, sin concentrarla en el pie | Ajustada por la 20 (18-12-2026) |
| 16 | Información comercial visible en portada y catálogo | Cata pidió menos clics para entender los servicios | Implementada |
| 17 | Biblioteca de imágenes de ejemplo con marcas ficticias, siempre rotuladas | Mostrar cómo se ve cada servicio sin inventar clientes ni mezclarlo con el portafolio | Implementada |
| 18 | Tipografía General Sans (titulares) + Switzer (texto e interfaz), reemplaza a Bricolage Grotesque y Libre Baskerville | Pedido de Cata en "Dirección visual final" (18-12-2026): una sola familia por titular, sin palabras en otra fuente o color. Licencia ITF Free Font License: se autoalojan en el sitio pero no se suben al repositorio público (ver `docs/recursos-y-licencias.md`) | Autorizada por Cata (18-12-2026). El Brand Book no se modificó |
| 19 | Hero como escena en capas HTML/CSS con profundidad (computador, celular, acrílico celadón, volumen burdeos) y pestañas Sitios web / Branding / Redes / Ads y presencia. Reemplaza la escena WebGL | Muestra trabajo digital real de cada servicio, carga liviana y funciona igual en táctil | Fase 1, pendiente de revisión de Cata |
| 20 | Color como material (acrílico, volumen, superficies, detalles), sin grandes bloques planos; amarillo solo como complemento puntual | Pedido de Cata (18-12-2026) | Fase 1 en header, hero y Diseño web; resto del sitio pendiente |
| 21 | Personaje como silueta pequeña integrada a la escena, con pose distinta según lo que se muestra | Pedido de Cata (18-12-2026): parte del sistema, no mascota | Fase 1, pendiente de revisión |
| 22 | Hero con escena 3D real en WebGL (Three.js): computador de aluminio con tapa que se abre, celular sobre volumen burdeos, acrílico celadón translúcido, pieza flotante por vista y silueta del personaje (PNG oficial en un plano, con sombra). Se gira arrastrando y se acerca a cada pantalla con un clic. Carga con el primer gesto; la escena en capas CSS queda como respaldo | Cata pidió más 3D e interacción tras ver la fase 1 (23-12-2026), con su video de referencia (dispositivos en perspectiva, piezas flotando en profundidad) | Pendiente de revisión de Cata |
| 23 | Servicios de la portada con piezas de las imágenes de Cata en capas 3D: llegan con el scroll, se inclinan con el cursor y un botón trae cada pieza al frente. Sin bandas planas amarillas o celadón en la portada | Pedido de Cata (23-12-2026) | Pendiente de revisión de Cata |

| 24 | Hero sin cambio automático de pestañas: el visitante elige. Escena 3D con un solo panel de acrílico, sin pieza flotante en la vista web, y sin personaje durante el acercamiento | Auditoría final pedida por Cata (24-12-2026): "Evalúa desactivar la rotación automática", "Reduce elementos secundarios que compitan entre sí" | En la rama auditoria-final, pendiente de revisión |
| 25 | Titulares más abiertos: interlineado 1,02/1,08, tracking −0,025/−0,02 em, ancho 18ch, sin guiones automáticos | Auditoría final (24-12-2026): "Corrige el uso excesivamente comprimido de las fuentes" | En la rama auditoria-final, pendiente de revisión |
| 26 | Menos aspecto SaaS: navegación en texto con regla burdeos, esquinas de 2 px, columnas con regla en vez de tarjetas grises, sin degradados de fondo | Auditoría final (24-12-2026) | En la rama auditoria-final, pendiente de revisión |
| 27 | AgroHubs como tercer proyecto real, con capturas de agrohubs.cl | Pedido de Cata (24-12-2026). Alcance del trabajo de Sekoa por confirmar | En la rama auditoria-final |
