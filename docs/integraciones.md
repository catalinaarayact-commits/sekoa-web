# Integraciones

## Formulario de cotización y contacto

```
navegador ──POST /api/cotizar──▶ Pages Function ──▶ Turnstile (verifica) ──▶ Resend (envía correo a Sekoa)
```

- **Reglas compartidas:** `src/lib/cotizacion.ts`. El navegador las usa para ayudar mientras se escribe; el servidor las vuelve a aplicar y manda.
- **Antispam en capas:** campo trampa oculto (`sitio_web_empresa`), tiempo mínimo de 3 segundos entre que carga el formulario y el envío, límite de enlaces en el mensaje, verificación de origen y Turnstile si hay clave.
- **Respuestas del servidor:** `200 ok` solo si Resend aceptó el correo. `422` datos inválidos o verificación fallida, `503` falta configuración, `502` Resend falló. El formulario explica cada caso y conserva lo escrito.
- **Sin JavaScript:** el formulario se envía igual y el servidor redirige a `/cotizar/enviado/` o de vuelta a `/cotizar/?estado=…`. Si Turnstile está activo, se necesita JavaScript para obtener el token.
- **Correo:** llega a `CONTACT_TO_EMAIL` con `reply_to` del cliente, para responder directo. No se guarda copia en ninguna base de datos.

### Probar en local

```bash
cp .env.example .dev.vars   # completa RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL
npm run build
npm run pages:dev           # http://localhost:8788 con la función activa
```

Turnstile tiene claves de prueba públicas que siempre aprueban o siempre fallan; ver la documentación de Cloudflare Turnstile.

## Cloudflare Turnstile

1. Cloudflare → Turnstile → Add widget. Dominio: el del sitio (y el de vista previa).
2. Modo recomendado: Managed.
3. Copiar Site Key a `PUBLIC_TURNSTILE_SITE_KEY` y Secret Key a `TURNSTILE_SECRET_KEY`.

El widget se carga solo cuando la persona llega al último paso del formulario, para no pesar en la carga inicial.

## Resend

1. Crear la cuenta a nombre de Sekoa y verificar el dominio (registros DNS que indica Resend).
2. Crear una API key con permiso solo de envío → `RESEND_API_KEY`.
3. `CONTACT_FROM_EMAIL` debe usar el dominio verificado, por ejemplo `Sitio Sekoa <web@dominio>`.

Revisar los límites del plan gratuito en la página de precios de Resend antes de activarlo.

## Google Search Console

1. Agregar la propiedad del dominio. Si se usa la verificación por etiqueta HTML, poner el código en `PUBLIC_GSC_VERIFICATION` y volver a desplegar.
2. Enviar `sitemap-index.xml`.

## Lo que no se integró

- **Analítica:** no se agregó ninguna, porque no hay una decidida y cualquier herramienta exige actualizar la política de privacidad y la CSP. Cloudflare Web Analytics no usa cookies y es la opción más simple si se quiere.
- **WhatsApp:** el enlace aparece solo cuando exista el número en `src/data/site.ts`.
