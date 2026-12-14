# Despliegue

El sitio está pensado para **Cloudflare Pages**: sirve los archivos estáticos de `dist/` y ejecuta `functions/api/cotizar.ts` como Pages Function. Nada de esto está creado todavía; requiere la cuenta de Sekoa y la autorización de Cata.

## 1. Repositorio

1. Subir este proyecto al repositorio privado `sekoa-web` en GitHub.
2. Rama principal `main`. Cada pull request genera una vista previa en Cloudflare.

## 2. Proyecto en Cloudflare Pages

1. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → `sekoa-web`.
2. Configuración de compilación:
   - Framework preset: Astro
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Variable `NODE_VERSION`: `22`
3. Variables (Settings → Variables and Secrets):

| Variable | Tipo | Producción | Vista previa |
|---|---|---|---|
| `SITE_URL` | texto | `https://<dominio>` | URL de la vista previa |
| `NOINDEX` | texto | vacío | `1` |
| `PUBLIC_TURNSTILE_SITE_KEY` | texto | clave del sitio | clave de prueba de Turnstile |
| `PUBLIC_GSC_VERIFICATION` | texto | código de Search Console | vacío |
| `TURNSTILE_SECRET_KEY` | secreto | secreto de Turnstile | secreto de prueba |
| `RESEND_API_KEY` | secreto | clave de Resend | clave de Resend |
| `CONTACT_TO_EMAIL` | secreto | correo de Sekoa | correo de pruebas |
| `CONTACT_FROM_EMAIL` | secreto | remitente verificado en Resend | igual |

Las variables `PUBLIC_*`, `SITE_URL` y `NOINDEX` se leen al compilar: después de cambiarlas hay que volver a desplegar.

## 3. Dominio

1. Pages → Custom domains → agregar el dominio. Si el DNS está en Cloudflare, se configura solo; si no, crear el CNAME que indique Cloudflare.
2. El dominio y las cuentas deben quedar a nombre de Sekoa.
3. Redirigir `www` al dominio sin `www` (o al revés) con una regla de redirección, para tener una sola versión canónica.

## 4. Antes de anunciar el sitio

- Completar `docs/pendientes.md`.
- `npm run check && npm test` sin errores.
- Enviar una cotización real y confirmar que llega.
- Revisar `https://<dominio>/robots.txt` (no debe decir `Disallow: /`).
- Search Console: verificar y enviar `https://<dominio>/sitemap-index.xml`.

## Encabezados de seguridad

`public/_headers` define CSP, HSTS, `X-Frame-Options`, `Referrer-Policy` y `Permissions-Policy`, y caché larga para `/_astro/*` y `/fonts/*`. La CSP permite `challenges.cloudflare.com` para Turnstile. Si se agrega un servicio externo (analítica, mapas), hay que sumarlo a la CSP.

## Volver atrás

Cloudflare guarda cada despliegue. En Deployments se puede promover uno anterior a producción con un clic.
