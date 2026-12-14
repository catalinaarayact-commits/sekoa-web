import { test, expect } from '@playwright/test';
import { onRequestPost } from '../../functions/api/cotizar';

const URL_API = 'https://sekoa.example/api/cotizar';
const valido = () => ({
  tipo: 'cotizacion',
  servicio: 'branding',
  situacion: 'desde-cero',
  descripcion: 'Estamos partiendo con una pastelería y necesitamos identidad.',
  negocio: 'Pastelería Prueba',
  nombre: 'Ana',
  email: 'ana@ejemplo.cl',
  preferencia: 'correo',
  acepta: 'si',
  t: String(Date.now() - 10_000),
});
const env = { RESEND_API_KEY: 'test', CONTACT_TO_EMAIL: 'equipo@ejemplo.cl', CONTACT_FROM_EMAIL: 'web@ejemplo.cl' };
const req = (body: unknown, json = true) =>
  new Request(URL_API, {
    method: 'POST',
    headers: json
      ? { 'content-type': 'application/json', accept: 'application/json', origin: 'https://sekoa.example' }
      : { 'content-type': 'application/x-www-form-urlencoded' },
    body: json ? JSON.stringify(body) : new URLSearchParams(body as Record<string, string>).toString(),
  });

const realFetch = globalThis.fetch;
test.afterEach(() => {
  globalThis.fetch = realFetch;
});

test('sin configuración responde 503 y nunca éxito', async () => {
  const r = await onRequestPost({ request: req(valido()), env: {} });
  expect(r.status).toBe(503);
  expect(await r.json()).toMatchObject({ ok: false, codigo: 'no-configurado' });
});

test('datos inválidos responden 422 con errores por campo', async () => {
  const r = await onRequestPost({ request: req({ ...valido(), email: 'malo' }), env });
  expect(r.status).toBe(422);
  const b = await r.json();
  expect(b.errores.email).toBeTruthy();
});

test('el campo trampa y el envío instantáneo se rechazan', async () => {
  let r = await onRequestPost({ request: req({ ...valido(), sitio_web_empresa: 'spam' }), env });
  expect(r.status).toBe(422);
  r = await onRequestPost({ request: req({ ...valido(), t: String(Date.now()) }), env });
  expect(r.status).toBe(422);
});

test('otro origen se rechaza', async () => {
  const r = await onRequestPost({
    request: new Request(URL_API, { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://otro.cl' }, body: '{}' }),
    env,
  });
  expect(r.status).toBe(403);
});

test('envía con Resend y solo entonces confirma', async () => {
  let llamada: { url: string; body: Record<string, unknown> } | null = null;
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    llamada = { url, body: JSON.parse(String(init.body)) };
    return new Response('{"id":"x"}', { status: 200 });
  }) as typeof fetch;
  const r = await onRequestPost({ request: req(valido()), env });
  expect(r.status).toBe(200);
  expect(await r.json()).toMatchObject({ ok: true });
  expect(llamada!.url).toContain('api.resend.com');
  expect(llamada!.body.reply_to).toBe('ana@ejemplo.cl');
  expect(llamada!.body.to).toEqual(['equipo@ejemplo.cl']);
});

test('si Resend falla responde 502', async () => {
  globalThis.fetch = (async () => new Response('error', { status: 500 })) as typeof fetch;
  const r = await onRequestPost({ request: req(valido()), env });
  expect(r.status).toBe(502);
});

test('verifica Turnstile cuando hay clave secreta', async () => {
  globalThis.fetch = (async (url: string) =>
    url.includes('turnstile') ? new Response('{"success":false}') : new Response('{}')) as typeof fetch;
  const r = await onRequestPost({ request: req(valido()), env: { ...env, TURNSTILE_SECRET_KEY: 's' } });
  expect(r.status).toBe(422);
  expect(await r.json()).toMatchObject({ codigo: 'verificacion' });
});

test('sin JavaScript redirige con el resultado', async () => {
  globalThis.fetch = (async () => new Response('{}', { status: 200 })) as typeof fetch;
  let r = await onRequestPost({ request: req(valido(), false), env });
  expect(r.status).toBe(303);
  expect(r.headers.get('location')).toBe('/cotizar/enviado/');
  r = await onRequestPost({ request: req({ ...valido(), email: '' }, false), env });
  expect(r.headers.get('location')).toBe('/cotizar/?estado=validacion#formulario');
});
