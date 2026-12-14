import { test, expect } from '@playwright/test';
import { normalizar, validar, pareceSpam, correoInterno, telefonoValido } from '../../src/lib/cotizacion';

const base = {
  tipo: 'cotizacion',
  servicio: 'diseno-web',
  situacion: 'tengo-marca',
  descripcion: 'Necesitamos un sitio para mostrar nuestros servicios de arquitectura.',
  negocio: 'Estudio Prueba',
  nombre: 'Ana',
  email: 'ana@ejemplo.cl',
  preferencia: 'correo',
  acepta: 'si',
};

test('una cotización completa es válida', () => {
  expect(validar(normalizar(base))).toEqual({});
});

test('exige los campos obligatorios con mensajes que explican cómo corregir', () => {
  const e = validar(normalizar({ tipo: 'cotizacion' }));
  for (const k of ['servicio', 'situacion', 'descripcion', 'negocio', 'nombre', 'email', 'acepta']) expect(e).toHaveProperty(k);
  expect(e.email).toMatch(/correo/i);
});

test('rechaza valores fuera de la lista', () => {
  const e = validar(normalizar({ ...base, servicio: 'nfc', plazo: 'ayer' }));
  expect(e.servicio).toBeTruthy();
  expect(e.plazo).toBeTruthy();
});

test('valida correo y teléfono', () => {
  expect(validar(normalizar({ ...base, email: 'ana@' })).email).toBeTruthy();
  expect(telefonoValido('+56 9 1234 5678')).toBe(true);
  expect(telefonoValido('12')).toBe(false);
  expect(telefonoValido('9123abc45')).toBe(false);
  expect(validar(normalizar({ ...base, preferencia: 'whatsapp' })).telefono).toMatch(/número/);
});

test('la consulta no pide datos del negocio', () => {
  const e = validar(normalizar({ tipo: 'consulta', descripcion: 'Quiero saber si trabajan fuera de Chile.', nombre: 'Luis', email: 'l@x.cl', acepta: 'on' }));
  expect(e).toEqual({});
});

test('limita el largo y limpia caracteres de control', () => {
  const s = normalizar({ ...base, nombre: 'Ana\u0000\u0007', descripcion: 'x'.repeat(5000) });
  expect(s.nombre).toBe('Ana');
  expect(validar(s).descripcion).toMatch(/máximo/);
});

test('detecta envíos automáticos', () => {
  const ahora = Date.now();
  expect(pareceSpam({ ...base, t: ahora - 10_000 }, ahora)).toBeNull();
  expect(pareceSpam({ ...base, t: ahora - 500 }, ahora)).toBe('muy-rapido');
  expect(pareceSpam({ ...base, t: ahora - 10_000, sitio_web_empresa: 'x' }, ahora)).toBe('trampa');
  expect(pareceSpam({ ...base }, ahora)).toBe('sin-tiempo');
  expect(pareceSpam({ ...base, t: ahora - 10_000, descripcion: 'http:// http:// http:// http://' }, ahora)).toBe('enlaces');
});

test('el correo interno escapa HTML', () => {
  const c = correoInterno(normalizar({ ...base, descripcion: '<script>alert(1)</script> necesito un sitio' }));
  expect(c.html).not.toContain('<script>');
  expect(c.asunto).toContain('Estudio Prueba');
});
