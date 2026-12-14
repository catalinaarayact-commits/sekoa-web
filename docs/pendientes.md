# Pendientes antes de publicar

Todo lo que falta está marcado en el código: los datos en `null` no se muestran y los textos por validar llevan un campo `pendiente` (aviso amarillo visible en `npm run dev`).

## Bloquean la publicación

| Qué | Dónde se completa | Estado |
|---|---|---|
| Correo, WhatsApp, Instagram y LinkedIn reales | `src/data/site.ts` | Pedido a Cata |
| Dominio definitivo (el código usa `sekoa.studio` como provisional) | `SITE_URL` en Cloudflare y `.env` | Sin confirmar |
| Cuentas de Cloudflare, Resend y Turnstile a nombre de Sekoa | ver `docs/integraciones.md` | Sin crear. No se contrató nada |
| Correo que recibe las solicitudes y remitente verificado | `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Sin datos |
| Responsable legal (razón social, RUT) y revisión legal de la política de privacidad (Ley 21.719) | `src/pages/privacidad.astro`, `site.legalName` | Borrador |

## Contenido por validar

- **Alcance de los servicios.** No existe un documento aprobado con los alcances de Web Brand Basics, CONNECT MVP, Social Brand Kit, Branding esencial y completo, ni de las soluciones integradas. Los textos de `src/content/servicios/` se escribieron con el portafolio publicado y el Brand Book, y cada uno tiene una nota `pendiente`. Cata debe revisar qué incluye y qué no incluye cada uno.
- **Soil Desert Technologies.** Confirmar que el alcance fue solo el sitio web. No se reprodujeron cifras ni testimonios del cliente.
- **AgroHub.** El sitio no cargó desde ningún equipo durante el desarrollo. Hace falta la URL correcta o capturas para sumarlo.
- **Otros trabajos** (MCC, Refugio Queulat, Galpones Marga Marga, ezy): falta el permiso de cada cliente para mostrarlos.
- **Logo vectorizado.** `src/assets/marca/*.svg` se vectorizó desde los PNG del kit (coincidencia mayor a 99 %). Reemplazar por el maestro vectorial cuando exista.
- **"Estudio pequeño".** El sitio describe a Sekoa como un estudio pequeño, sin cifras. Confirmar que Cata está de acuerdo con esa frase.
- **"Puedo actualizar el sitio yo mismo"** (pregunta de Diseño web) y la entrega de una guía escrita: confirmar que es parte del servicio.

## Después de publicar

- Verificar el dominio en Google Search Console (`PUBLIC_GSC_VERIFICATION`) y enviar `sitemap-index.xml`.
- Completar el Perfil de Empresa en Google si corresponde.
- Probar un envío real del formulario y confirmar que llega el correo.
