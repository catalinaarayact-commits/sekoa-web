# Publicar el sitio en Cloudflare Pages con el dominio

El código está en GitHub, en la rama `main`. Cloudflare lo compila solo cada vez que cambia `main`.

## 1. Crear el proyecto en Cloudflare Pages

1. Entra a Cloudflare con la cuenta de Sekoa: **Workers y Pages → Crear → Pages → Conectar a Git**.
2. Autoriza GitHub y elige el repositorio `catalinaarayact-commits/sekoa-web`.
3. Configuración de compilación:

| Campo | Valor |
|---|---|
| Rama de producción | `main` |
| Framework preset | Astro |
| Comando de compilación | `npm run build` |
| Carpeta de salida | `dist` |

La versión de Node (22) la toma del archivo `.node-version`.

## 2. Variables de entorno (Settings → Variables and Secrets)

| Variable | Valor | Tipo |
|---|---|---|
| `SITE_URL` | `https://` + el dominio definitivo | Texto |
| `FUENTES_OBLIGATORIAS` | `1` (si no se pueden descargar las fuentes, la compilación falla en vez de publicar sin ellas) | Texto |
| `PUBLIC_TURNSTILE_SITE_KEY` | clave pública de Turnstile | Texto |
| `TURNSTILE_SECRET_KEY` | clave secreta de Turnstile | Secreto |
| `RESEND_API_KEY` | clave de Resend | Secreto |
| `CONTACT_TO_EMAIL` | correo que recibe las solicitudes | Texto |
| `CONTACT_FROM_EMAIL` | remitente verificado en Resend | Texto |

Mientras no estén Turnstile y Resend, el sitio se puede publicar igual: el formulario muestra un error y nunca simula un envío. Para una versión de prueba que Google no indexe, agrega `NOINDEX=1` y quítalo al lanzar.

## 3. Conectar el dominio

1. En el proyecto de Pages: **Custom domains → Set up a custom domain** y escribe el dominio.
2. Si el dominio ya usa los DNS de Cloudflare, el registro se crea solo. Si no, Cloudflare indica el registro CNAME que hay que agregar donde se compró el dominio (en Chile, un `.cl` se administra en NIC Chile).
3. Repite para `www` si quieres que también funcione.
4. Cambia `SITE_URL` al dominio final y vuelve a compilar (**Deployments → Retry deployment**).

## 4. Después de publicar

Ver `docs/pendientes.md` (Search Console, prueba real del formulario).
