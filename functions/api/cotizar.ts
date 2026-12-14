/**
 * Cloudflare Pages Function: POST /api/cotizar
 * Recibe la cotización o la consulta, la valida en el servidor, verifica Turnstile y la envía por correo con Resend.
 * Nunca responde éxito si el correo no salió. Si faltan variables de entorno responde 503 y el formulario lo explica.
 *
 * Variables (Cloudflare Pages > Settings > Variables and Secrets):
 *   TURNSTILE_SECRET_KEY  secreto de Turnstile (opcional, pero recomendado)
 *   RESEND_API_KEY        clave de Resend (secreto)
 *   CONTACT_TO_EMAIL      correo de Sekoa que recibe las solicitudes
 *   CONTACT_FROM_EMAIL    remitente verificado en Resend, p. ej. "Sitio Sekoa <web@dominio>"
 */
import { normalizar, validar, pareceSpam, correoInterno } from '../../src/lib/cotizacion';

interface Env {
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  CONTACT_FROM_EMAIL?: string;
}
type Ctx = { request: Request; env: Env };

const MAX_BYTES = 20_000;

function quiereJson(req: Request) {
  return (req.headers.get('accept') ?? '').includes('application/json');
}
function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}
/** Sin JavaScript, el navegador recibe una redirección a una página que explica el resultado. */
function responder(req: Request, status: number, body: { ok: boolean; codigo: string; errores?: unknown; mensaje?: string }, tipo: string) {
  if (quiereJson(req)) return json(status, body);
  const base = tipo === 'consulta' ? '/contacto/' : '/cotizar/';
  const destino = body.ok ? `${base}enviado/` : `${base}?estado=${encodeURIComponent(body.codigo)}#formulario`;
  return new Response(null, { status: 303, headers: { location: destino, 'cache-control': 'no-store' } });
}

async function leer(req: Request): Promise<Record<string, unknown> | null> {
  const largo = Number(req.headers.get('content-length') ?? 0);
  if (largo > MAX_BYTES) return null;
  const tipo = req.headers.get('content-type') ?? '';
  const raw = await req.text();
  if (raw.length > MAX_BYTES) return null;
  if (tipo.includes('application/json')) {
    try {
      const v = JSON.parse(raw);
      return v && typeof v === 'object' && !Array.isArray(v) ? v : null;
    } catch {
      return null;
    }
  }
  if (tipo.includes('application/x-www-form-urlencoded')) return Object.fromEntries(new URLSearchParams(raw));
  return null;
}

async function verificarTurnstile(secret: string, token: unknown, ip: string | null) {
  if (typeof token !== 'string' || !token) return false;
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const data = (await r.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

export const onRequestPost = async ({ request, env }: Ctx) => {
  const origen = request.headers.get('origin');
  if (origen && new URL(origen).host !== new URL(request.url).host) {
    return json(403, { ok: false, codigo: 'origen' });
  }
  const datos = await leer(request);
  if (!datos) return responder(request, 400, { ok: false, codigo: 'formato' }, 'cotizacion');
  const tipo = datos.tipo === 'consulta' ? 'consulta' : 'cotizacion';

  const spam = pareceSpam(datos);
  if (spam) {
    // Respuesta neutra: no se confirma un envío que no ocurrió, y no se da pista útil al robot.
    return responder(request, 422, { ok: false, codigo: 'rechazado' }, tipo);
  }

  const s = normalizar(datos);
  const errores = validar(s);
  if (Object.keys(errores).length) return responder(request, 422, { ok: false, codigo: 'validacion', errores }, tipo);

  if (!env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL || !env.CONTACT_FROM_EMAIL) {
    return responder(request, 503, { ok: false, codigo: 'no-configurado' }, tipo);
  }
  if (env.TURNSTILE_SECRET_KEY) {
    const ok = await verificarTurnstile(env.TURNSTILE_SECRET_KEY, datos['cf-turnstile-response'], request.headers.get('cf-connecting-ip'));
    if (!ok) return responder(request, 422, { ok: false, codigo: 'verificacion' }, tipo);
  }

  const correo = correoInterno(s);
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: env.CONTACT_FROM_EMAIL,
        to: [env.CONTACT_TO_EMAIL],
        reply_to: s.email,
        subject: correo.asunto,
        text: correo.text,
        html: correo.html,
      }),
    });
    if (!r.ok) return responder(request, 502, { ok: false, codigo: 'envio' }, tipo);
  } catch {
    return responder(request, 502, { ok: false, codigo: 'envio' }, tipo);
  }
  return responder(request, 200, { ok: true, codigo: 'enviado' }, tipo);
};

export const onRequest = async () =>
  new Response('Método no permitido', { status: 405, headers: { allow: 'POST' } });
