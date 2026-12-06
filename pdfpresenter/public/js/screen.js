// Pantalla del proyector: la página actual sobre negro, con puntero, anotaciones, lupa y pantalla en negro.
// Lienzo lógico de 1920x1080 escalado a la ventana (el mismo cálculo que la consola del presentador).
import { resolveSrc } from './store.js';
import { createOverlay, fitRect, zoomTransform } from './overlay.js';

const W = 1920, H = 1080;
const el = (cls, tag = 'div') => { const e = document.createElement(tag); e.className = cls; return e; };

/** @param {HTMLElement} container @param {{ perf?: () => boolean }} opts */
export function createScreen(container, opts = {}) {
  const root = el('pscreen');
  const zoomEl = el('ps-zoom'), media = el('ps-media'), ovBox = el('ps-ov'), black = el('ps-black');
  const img = el('', 'img'); img.alt = ''; img.decoding = 'async';
  const overlay = createOverlay();
  media.append(img); ovBox.append(overlay.svg); zoomEl.append(media, ovBox);
  root.append(zoomEl, black);
  container.append(root);

  const fit = () => {
    const r = container.getBoundingClientRect();
    root.style.transform = `translate(-50%, -50%) scale(${Math.min(r.width / W, r.height / H) || 0.1})`;
  };
  new ResizeObserver(fit).observe(container); fit();

  let state = null, wanted = '';
  function paintOverlay() {
    const live = state;
    if (!live?.pres || !img.naturalWidth || img.hidden) { ovBox.style.display = 'none'; zoomEl.style.transform = ''; return; }
    const asp = img.naturalWidth / img.naturalHeight, r = fitRect(asp, W, H);
    Object.assign(ovBox.style, { display: 'block', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    overlay.update(live.ov, asp);
    zoomEl.style.transform = zoomTransform(live.ov?.zoom, asp, W, H);
  }
  img.onload = paintOverlay;

  async function update(live) {
    state = live;
    const slide = live.pres?.slides[live.index];
    const src = slide?.media.src ?? '';
    if (src !== wanted) {
      wanted = src;
      const url = await resolveSrc(src);
      if (wanted !== src) return; // mientras tanto pidieron otra página
      if (url) { img.src = url; img.hidden = false; } else { img.removeAttribute('src'); img.hidden = true; }
    }
    paintOverlay();
    black.classList.toggle('on', !!live.black);
    // Precarga la página siguiente para que el cambio sea instantáneo (en modo rendimiento no: ahorra memoria)
    const next = live.pres?.slides[live.index + 1]?.media.src;
    if (next && !opts.perf?.()) resolveSrc(next).then(u => { if (u) new Image().src = u; });
  }
  return { update };
}
