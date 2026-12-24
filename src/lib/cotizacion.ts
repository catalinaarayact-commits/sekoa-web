/**
 * Reglas del formulario de cotización y de contacto.
 * Se usan en el navegador (ayuda inmediata) y en el servidor (validación que manda).
 * No depende de Astro ni del DOM para poder importarse desde Cloudflare Pages Functions.
 */

export const SERVICIOS_OPCIONES = [
  { value: 'diseno-web', label: 'Sitio web' },
  { value: 'branding', label: 'Identidad de marca' },
  { value: 'rebranding', label: 'Rebranding' },
  { value: 'rebranding-web', label: 'Rebranding + sitio web' },
  { value: 'social-brand-kit', label: 'Social Brand Kit' },
  { value: 'meta-ads', label: 'Campañas en Meta Ads' },
  { value: 'presencia-digital', label: 'Presencia digital' },
  { value: 'soluciones-integradas', label: 'Marca y sitio juntos' },
  { value: 'no-se', label: 'Todavía no lo sé' },
] as const;

export const SITUACION_OPCIONES = [
  { value: 'desde-cero', label: 'Estoy empezando, no tengo marca ni sitio' },
  { value: 'tengo-marca', label: 'Tengo marca, necesito sitio o recursos' },
  { value: 'renovar', label: 'Tengo marca y sitio, quiero renovarlos' },
  { value: 'otro', label: 'Otra situación' },
] as const;

export const PLAZO_OPCIONES = [
  { value: 'sin-apuro', label: 'Sin apuro' },
  { value: '1-mes', label: 'En el próximo mes' },
  { value: '1-3-meses', label: 'En uno a tres meses' },
  { value: 'fecha', label: 'Tengo una fecha fija' },
] as const;

export const CONTACTO_OPCIONES = [
  { value: 'correo', label: 'Correo' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'llamada', label: 'Llamada' },
] as const;

export type Tipo = 'cotizacion' | 'consulta';

export interface Solicitud {
  tipo: Tipo;
  servicio: string;
  situacion: string;
  descripcion: string;
  negocio: string;
  rubro: string;
  enlace: string;
  plazo: string;
  nombre: string;
  email: string;
  telefono: string;
  preferencia: string;
  acepta: boolean;
}

export type Errores = Partial<Record<keyof Solicitud | 'form', string>>;

const LIMITES: Record<string, number> = {
  descripcion: 2000,
  negocio: 120,
  rubro: 120,
  enlace: 300,
  nombre: 100,
  email: 160,
  telefono: 30,
};

const valores = (lista: readonly { value: string }[]) => lista.map((o) => o.value as string);
const limpiar = (v: unknown) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim() : '';

export const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
/** Teléfono flexible: +56 9 1234 5678, 912345678, etc. Entre 8 y 15 dígitos. */
export const telefonoValido = (t: string) => {
  if (!/^[+\d\s().-]+$/.test(t)) return false;
  const d = t.replace(/\D/g, '');
  return d.length >= 8 && d.length <= 15;
};
const enlaceValido = (u: string) => {
  if (/^@?[\w.]{2,30}$/.test(u)) return true; // usuario de Instagram
  try {
    const url = new URL(/^https?:\/\//i.test(u) ? u : `https://${u}`);
    return /\./.test(url.hostname);
  } catch {
    return false;
  }
};

/** Normaliza cualquier objeto (FormData convertido o JSON) a una Solicitud. */
export function normalizar(input: Record<string, unknown>): Solicitud {
  const tipo: Tipo = input.tipo === 'consulta' ? 'consulta' : 'cotizacion';
  const s: Solicitud = {
    tipo,
    servicio: limpiar(input.servicio),
    situacion: limpiar(input.situacion),
    descripcion: limpiar(input.descripcion),
    negocio: limpiar(input.negocio),
    rubro: limpiar(input.rubro),
    enlace: limpiar(input.enlace),
    plazo: limpiar(input.plazo),
    nombre: limpiar(input.nombre),
    email: limpiar(input.email).toLowerCase(),
    telefono: limpiar(input.telefono),
    preferencia: limpiar(input.preferencia) || 'correo',
    acepta: input.acepta === true || input.acepta === 'on' || input.acepta === 'true' || input.acepta === 'si',
  };
  for (const [k, max] of Object.entries(LIMITES)) {
    const key = k as keyof Solicitud;
    const v = s[key];
    if (typeof v === 'string' && v.length > max * 2) (s as unknown as Record<string, string>)[k] = v.slice(0, max * 2);
  }
  return s;
}

/** Valida una solicitud. Devuelve un objeto vacío si todo está bien. Los mensajes dicen cómo corregir. */
export function validar(s: Solicitud): Errores {
  const e: Errores = {};
  const largo = (k: keyof Solicitud) => {
    const v = s[k];
    if (typeof v === 'string' && v.length > (LIMITES[k] ?? Infinity)) e[k] = `Usa como máximo ${LIMITES[k]} caracteres.`;
  };

  if (s.tipo === 'cotizacion') {
    if (!valores(SERVICIOS_OPCIONES).includes(s.servicio)) e.servicio = 'Elige qué necesitas. Si no lo tienes claro, marca "Todavía no lo sé".';
    if (!valores(SITUACION_OPCIONES).includes(s.situacion)) e.situacion = 'Elige la opción que más se parece a tu situación.';
    if (s.plazo && !valores(PLAZO_OPCIONES).includes(s.plazo)) e.plazo = 'Elige un plazo de la lista.';
    if (!s.negocio) e.negocio = 'Escribe el nombre de tu negocio o proyecto.';
  }
  if (s.descripcion.length < 20) e.descripcion = 'Cuéntanos un poco más, al menos 20 caracteres.';
  if (!s.nombre) e.nombre = 'Escribe tu nombre.';
  if (!s.email) e.email = 'Escribe tu correo para poder responderte.';
  else if (!EMAIL_RE.test(s.email)) e.email = 'Revisa el correo. Debe tener la forma nombre@dominio.cl.';
  if (s.telefono && !telefonoValido(s.telefono)) e.telefono = 'Revisa el número. Puedes escribirlo como +56 9 1234 5678.';
  if (s.enlace && !enlaceValido(s.enlace)) e.enlace = 'Escribe una dirección web o un usuario de Instagram.';
  if (!valores(CONTACTO_OPCIONES).includes(s.preferencia)) e.preferencia = 'Elige cómo prefieres que te contactemos.';
  if ((s.preferencia === 'whatsapp' || s.preferencia === 'llamada') && !s.telefono)
    e.telefono = 'Para contactarte por WhatsApp o llamada necesitamos tu número.';
  if (!s.acepta) e.acepta = 'Necesitamos tu autorización para usar estos datos y responderte.';
  (['descripcion', 'negocio', 'rubro', 'enlace', 'nombre', 'email', 'telefono'] as const).forEach((k) => {
    if (!e[k]) largo(k);
  });
  return e;
}

/** Señales de envío automático. El campo trampa va oculto y el tiempo mínimo evita envíos instantáneos. */
export const TIEMPO_MINIMO_MS = 3000;
export function pareceSpam(input: Record<string, unknown>, ahora = Date.now()): string | null {
  if (limpiar(input.sitio_web_empresa)) return 'trampa';
  const t = Number(input.t);
  if (!Number.isFinite(t) || t <= 0) return 'sin-tiempo';
  if (ahora - t < TIEMPO_MINIMO_MS) return 'muy-rapido';
  if (ahora - t > 1000 * 60 * 60 * 24) return 'vencido';
  const texto = `${input.descripcion ?? ''}`;
  if ((texto.match(/https?:\/\//g) ?? []).length > 3) return 'enlaces';
  return null;
}

const etiqueta = (lista: readonly { value: string; label: string }[], v: string) => lista.find((o) => o.value === v)?.label ?? v;
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Correo interno para Sekoa (texto y HTML simple). */
export function correoInterno(s: Solicitud) {
  const filas: [string, string][] = [
    ['Tipo', s.tipo === 'cotizacion' ? 'Cotización' : 'Consulta'],
    ...(s.tipo === 'cotizacion'
      ? ([
          ['Servicio', etiqueta(SERVICIOS_OPCIONES, s.servicio)],
          ['Situación', etiqueta(SITUACION_OPCIONES, s.situacion)],
          ['Negocio', s.negocio],
          ['Rubro', s.rubro || '—'],
          ['Enlace actual', s.enlace || '—'],
          ['Plazo', s.plazo ? etiqueta(PLAZO_OPCIONES, s.plazo) : '—'],
        ] as [string, string][])
      : []),
    ['Nombre', s.nombre],
    ['Correo', s.email],
    ['Teléfono', s.telefono || '—'],
    ['Prefiere', etiqueta(CONTACTO_OPCIONES, s.preferencia)],
  ];
  const asunto =
    s.tipo === 'cotizacion'
      ? `Cotización: ${etiqueta(SERVICIOS_OPCIONES, s.servicio)} · ${s.negocio}`
      : `Consulta desde el sitio · ${s.nombre}`;
  const text = `${filas.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nMensaje:\n${s.descripcion}\n`;
  const html = `<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">${filas
    .map(([k, v]) => `<tr><td style="color:#6F6F71">${esc(k)}</td><td><strong>${esc(v)}</strong></td></tr>`)
    .join('')}</table><p style="font-family:Arial,sans-serif;font-size:14px;white-space:pre-wrap">${esc(s.descripcion)}</p>`;
  return { asunto: asunto.slice(0, 150), text, html };
}
