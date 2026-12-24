// Vista previa en vivo dentro del editor. Actualiza solo las zonas con data-tina-field.
import { init } from '/admin/bridge.js';

const leer = (o, ruta) => ruta.split('.').reduce((v, k) => (v == null ? v : v[k]), o);
const url = (v) => (/^https?:/.test(v) ? v : v.startsWith('/assets/') ? '/src' + v : v);
const vacia =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='1600'%3E%3Crect width='100%25' height='100%25' fill='%23e5e5e5'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' font-family='sans-serif' font-size='56' fill='%23555'%3EElige una imagen%3C/text%3E%3C/svg%3E";
const zonas = (raiz) => [raiz, ...raiz.querySelectorAll('[data-tina-field]')].filter((e) => e.dataset?.tinaField);

function listas(datos, id) {
  document.querySelectorAll('[data-lista]').forEach((caja) => {
    const ruta = caja.dataset.lista;
    const [qid, campo] = ruta.split('---');
    const valores = leer(datos, campo);
    if (qid !== id || !Array.isArray(valores)) return;
    const desde = Number(caja.dataset.desde || 0);
    const items = () => [...caja.children].filter((e) => zonas(e).some((z) => z.dataset.tinaField.startsWith(ruta + '.')));
    const total = Math.max(valores.length - desde, 0);
    while (items().length > Math.max(total, 1)) items().at(-1).remove();
    while (items().length && items().length < total) {
      const n = items().length + desde;
      const copia = items().at(-1).cloneNode(true);
      zonas(copia).forEach((z) => {
        const resto = z.dataset.tinaField.slice(ruta.length + 1).split('.').slice(1);
        z.dataset.tinaField = [ruta, n, ...resto].join('.');
      });
      items().at(-1).after(copia);
    }
    items().forEach((e) => (e.style.display = total ? '' : 'none'));
  });
}

window.addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.source !== window.parent || e.data?.type !== 'updateData') return;
  const { id, data } = e.data;
  listas(data, id);
  document.querySelectorAll(`[data-tina-field^="${id}---"]`).forEach((zona) => {
    const v = leer(data, zona.dataset.tinaField.split('---')[1]);
    const img = zona.matches('img') ? zona : zona.querySelector('img');
    if (img) {
      const valor = v || '';
      if (img.dataset.valor !== valor) {
        if (img.dataset.valor !== undefined) {
          img.removeAttribute('srcset');
          img.src = valor ? url(valor) : vacia;
        }
        img.dataset.valor = valor;
      }
    } else if (Array.isArray(v)) zona.textContent = v.join(', ');
    else if (zona.textContent !== (v ?? '')) zona.textContent = v ?? '';
  });
});

init();
