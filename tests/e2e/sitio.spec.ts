import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGINAS = [
  '/',
  '/servicios/',
  '/servicios/diseno-web/',
  '/servicios/branding/',
  '/servicios/social-brand-kit/',
  '/servicios/presencia-digital/',
  '/servicios/soluciones-integradas/',
  '/proyectos/',
  '/proyectos/eks/',
  '/proyectos/soildesertech/',
  '/estudio/',
  '/preguntas/',
  '/contacto/',
  '/cotizar/',
  '/privacidad/',
];
const ANCHOS = [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920];

for (const ruta of PAGINAS) {
  test(`SEO básico y estructura: ${ruta}`, async ({ page }) => {
    const r = await page.goto(ruta);
    expect(r?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    const title = await page.title();
    expect(title.length).toBeGreaterThan(10);
    expect(title.length).toBeLessThanOrEqual(70);
    const desc = await page.locator('meta[name="description"]').getAttribute('content');
    expect(desc!.length).toBeGreaterThan(50);
    expect(desc!.length).toBeLessThanOrEqual(170);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${ruta.replace(/\//g, '\\/')}$`));
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    for (const s of await page.locator('script[type="application/ld+json"]').allTextContents()) JSON.parse(s);
    // Ningún precio en contenido, metadata ni datos estructurados.
    const html = await page.content();
    expect(html).not.toMatch(/\$\s?\d|\bCLP\b|\bUF\s?\d|"price"|priceRange|"offers"/i);
    // Imágenes con alt definido (vacío solo si es decorativa).
    const sinAlt = await page.locator('img:not([alt])').count();
    expect(sinAlt).toBe(0);
  });

  test(`accesibilidad (axe, WCAG 2.2 AA): ${ruta}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(ruta);
    const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    const graves = res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(graves.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`)).toEqual([]);
  });
}

test('sin desborde horizontal en 9 anchos', async ({ page }) => {
  test.setTimeout(240_000);
  const fallas: string[] = [];
  for (const w of ANCHOS) {
    await page.setViewportSize({ width: w, height: 900 });
    for (const ruta of PAGINAS) {
      await page.goto(ruta);
      const desborde = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (desborde > 0) fallas.push(`${ruta} @${w}: ${desborde}px`);
    }
  }
  expect(fallas).toEqual([]);
});

test('404 propia con enlaces útiles', async ({ page }) => {
  const r = await page.goto('/no-existe/');
  expect(r?.status()).toBe(404);
  await expect(page.locator('h1')).toContainText('no está aquí');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});

test('robots y sitemap', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain('Sitemap:');
  const sm = await (await request.get('/sitemap-0.xml')).text();
  expect(sm).toContain('/servicios/diseno-web/');
  expect(sm).not.toContain('/enviado/');
});

test('menú móvil: abre, enfoca y cierra con Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const btn = page.locator('[data-menu-toggle]');
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('link', { name: 'Servicios' }).first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
});

test('menú móvil: ocupa la pantalla y un ancla de la misma página lo cierra y libera el scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/servicios/');
  await page.locator('[data-menu-toggle]').click();
  const box = await page.locator('#menu-movil').boundingBox();
  expect(box!.height).toBeGreaterThan(500);
  // Sin force: el enlace debe recibir el clic, no el contenido de abajo.
  await page.locator('#menu-movil .mnav__svc a[href$="#branding"]').click({ timeout: 3000 });
  await expect(page).toHaveURL(/#branding$/);
  await expect(page.locator('#menu-movil')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
});

test('enlace para saltar al contenido', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.locator('a.skip');
  await expect(skip).toBeFocused();
  await expect(skip).toHaveAttribute('href', '#contenido');
});

test.describe('formulario de cotización', () => {
  test('avanza por pasos y valida antes de seguir', async ({ page }) => {
    await page.goto('/cotizar/?servicio=branding');
    await expect(page.locator('input[name="servicio"][value="branding"]')).toBeChecked();
    await expect(page.locator('[data-step="2"]')).toBeHidden();
    await page.locator('[data-step="1"] [data-next]').click();
    await expect(page.locator('[data-error="situacion"]')).toContainText('Elige');
    await expect(page.locator('[data-error="descripcion"]')).not.toBeEmpty();
    await page.getByText('Estoy empezando').click();
    await page.getByLabel('Cuéntanos qué tienes en mente').fill('Abrimos una pastelería y necesitamos una identidad completa.');
    await page.locator('[data-step="1"] [data-next]').click();
    await expect(page.locator('[data-step="2"]')).toBeVisible();
    await expect(page.locator('[data-progress]')).toContainText('Paso 2 de 3');
  });

  test('no simula éxito si el servidor no confirma', async ({ page }) => {
    await page.route('**/api/cotizar', (r) =>
      r.fulfill({ status: 503, contentType: 'application/json', body: '{"ok":false,"codigo":"no-configurado"}' }),
    );
    await page.goto('/cotizar/');
    await page.getByText('Sitio web', { exact: true }).click();
    await page.getByText('Tengo marca, necesito sitio').click();
    await page.getByLabel('Cuéntanos qué tienes en mente').fill('Necesitamos un sitio con secciones para una constructora.');
    await page.locator('[data-step="1"] [data-next]').click();
    await page.getByLabel('Nombre del negocio o proyecto').fill('Constructora Prueba');
    await page.locator('[data-step="2"] [data-next]').click();
    await page.getByLabel('Tu nombre').fill('Ana');
    await page.getByLabel('Correo', { exact: true }).and(page.locator('input[type=email]')).fill('ana@ejemplo.cl');
    await page.locator('input[name="acepta"]').check();
    await page.waitForTimeout(3100); // tiempo mínimo antispam
    await page.getByRole('button', { name: /Enviar cotización/ }).click();
    await expect(page.locator('[data-status]')).toContainText('no se envió');
    await expect(page).toHaveURL(/\/cotizar\/$/);
  });

  test('con confirmación del servidor lleva a la página de recibido', async ({ page }) => {
    let cuerpo: Record<string, unknown> = {};
    await page.route('**/api/cotizar', async (r) => {
      cuerpo = JSON.parse(r.request().postData() || '{}');
      await r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"codigo":"enviado"}' });
    });
    await page.goto('/contacto/');
    await page.getByLabel('Tu consulta').fill('¿Trabajan con negocios de regiones? Somos de Temuco.');
    await page.getByLabel('Tu nombre').fill('Luis');
    await page.getByLabel('Correo', { exact: true }).and(page.locator('input[type=email]')).fill('luis@ejemplo.cl');
    await page.locator('input[name="acepta"]').check();
    await page.waitForTimeout(3100);
    await page.getByRole('button', { name: /Enviar consulta/ }).click();
    await expect(page).toHaveURL(/\/contacto\/enviado\/$/);
    expect(cuerpo.tipo).toBe('consulta');
    expect(cuerpo.sitio_web_empresa).toBe('');
  });
});

test('portada: las pestañas cambian la escena, se manejan con teclado y no dejan errores', async ({ page }) => {
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
  await page.goto('/');
  const tabs = page.locator('.hs [role="tab"]');
  await expect(tabs).toHaveCount(4);
  await tabs.nth(1).click();
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-hs]')).toHaveAttribute('data-estado', 'identidad');
  await tabs.nth(1).press('ArrowRight');
  await expect(tabs.nth(2)).toBeFocused();
  await expect(page.locator('[data-hs]')).toHaveAttribute('data-estado', 'redes');
  await expect(page.locator('.hs__caption')).toContainText('Ejemplo conceptual');
  expect(errores).toEqual([]);
});

test('portada: el hero no cambia de pestaña solo; lo elige quien visita', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(7500);
  await expect(page.locator('[data-hs]')).toHaveAttribute('data-estado', 'web');
});

test('portada: el titular y los botones del hero se ven sin WebGL ni JavaScript', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('#hero-titulo')).toBeInViewport();
  await expect(page.locator('.hero__actions .btn').first()).toBeInViewport();
  await expect(page.locator('.hs__img').first()).toBeVisible();
  await ctx.close();
});

test('portada en celular: las cuatro pestañas del hero se ven completas', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/');
  for (const tab of await page.locator('.hs__tabs [role="tab"]').all()) {
    const r = await tab.evaluate((el) => {
      const b = el.getBoundingClientRect();
      return { l: b.left, r: b.right, sw: el.scrollWidth, cw: el.clientWidth };
    });
    expect(r.l).toBeGreaterThanOrEqual(0);
    expect(r.r).toBeLessThanOrEqual(320);
    expect(r.sw).toBeLessThanOrEqual(r.cw + 1);
  }
});

test('encabezado: el panel de servicios abre, incluye Rebranding y Meta Ads, y cierra con Escape', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  const btn = page.locator('[data-svc-toggle]');
  await btn.click();
  await expect(btn).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.psv a[data-svc]')).toHaveCount(7);
  await expect(page.locator('.psv a[data-svc="rebranding"]')).toBeVisible();
  await expect(page.locator('.psv a[data-svc="meta-ads"]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(btn).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#panel-servicios')).toBeHidden();
});

test('diseño web: alterna escritorio y celular, y avisa si un ejemplo no tiene vista móvil', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/#diseno-web');
  const vw = page.locator('[data-vw]');
  await vw.locator('[data-modo-btn="movil"]').click();
  await expect(vw).toHaveAttribute('data-modo', 'movil');
  await vw.locator('[data-proj-btn="faro"]').click();
  await expect(vw).toHaveAttribute('data-modo', 'escritorio');
  await expect(vw.locator('[data-vw-note]')).toContainText('solo tiene vista de escritorio');
  await expect(vw.locator('figcaption')).toContainText('Ejemplo conceptual');
});

test('servicios: el catálogo muestra la información sin abrir nada y el índice lleva a cada servicio', async ({ page }) => {
  await page.goto('/servicios/');
  for (const h of ['Lo que resuelve', 'Modalidades', 'Qué incluye', 'Qué no incluye']) {
    await expect(page.getByRole('heading', { name: h }).first()).toBeVisible();
  }
  await page.locator('.cat-idx a[href="#branding"]').click();
  await expect(page).toHaveURL(/#branding$/);
  await expect(page.locator('#branding h2')).toBeInViewport();
});

test('portada: los siete servicios disponibles muestran qué resuelve y qué incluye', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.sb')).toHaveCount(7);
  for (const id of ['diseno-web', 'branding', 'rebranding', 'social-brand-kit', 'meta-ads', 'presencia-digital', 'soluciones-integradas']) {
    await expect(page.locator(`#${id}.sb`).getByRole('heading', { name: 'Qué incluye' })).toBeVisible();
  }
  await expect(page.locator('#soluciones-integradas .sb__dest')).toContainText('Rebranding + Desarrollo web');
});

test('imágenes de ejemplo: siempre rotuladas como conceptuales', async ({ page }) => {
  for (const ruta of ['/', '/servicios/', '/servicios/branding/', '/servicios/meta-ads/']) {
    await page.goto(ruta);
    const figs = page.locator('.sb__visual figure, .cat__arte figure, .sh__arte figure');
    const n = await figs.count();
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) await expect(figs.nth(i)).toContainText('Ejemplo conceptual');
  }
});

test('rebranding: el comparador antes y después se maneja con teclado', async ({ page }) => {
  await page.goto('/#rebranding');
  const r = page.locator('#rebranding [data-range]');
  await r.focus();
  await page.keyboard.press('Home');
  await expect(r).toHaveValue('0');
  await page.keyboard.press('End');
  await expect(r).toHaveValue('100');
});

test('social y Meta Ads: los botones cambian la pantalla del celular', async ({ page }) => {
  await page.goto('/');
  for (const sel of ['#social-brand-kit', '#meta-ads']) {
    const btn = page.locator(`${sel} button[data-v]`).nth(1);
    await btn.click();
    await expect(btn).toHaveAttribute('aria-pressed', 'true');
  }
});

test('Meta Ads: la inversión publicitaria se presenta separada de la gestión y sin cifras de resultados', async ({ page }) => {
  await page.goto('/servicios/meta-ads/');
  await expect(page.locator('main')).toContainText('Inversión y gestión son cosas distintas');
  await expect(page.locator('main')).not.toContainText(/ROAS|garantizad[oa]s? (ventas|resultados)/i);
});

test('cotizar: los servicios nuevos se pueden preseleccionar desde un enlace', async ({ page }) => {
  for (const id of ['rebranding', 'rebranding-web', 'meta-ads']) {
    await page.goto(`/cotizar/?servicio=${id}`);
    await expect(page.locator(`input[name="servicio"][value="${id}"]`)).toBeChecked();
  }
});
