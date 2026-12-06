// Motor de pantalla: dibuja el estado en vivo sobre un lienzo lógico de 1920x1080 escalado al contenedor.
// Lo usan el proyector, la vista previa y el monitor "en vivo" del operador.
import { timerText } from '../shared/model.js';
import { resolveSrc } from './store.js';
import { createOverlay, fitRect, zoomTransform } from './overlay.js';

const W = 1920, H = 1080;
const fitCache = new Map(); // tamaño de letra ya calculado para cada diapositiva + tema
const el = (cls, tag = 'div') => { const e = document.createElement(tag); e.className = cls; return e; };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function slideHtml(slide) {
  if (slide?.verses) return slide.verses.map(v => `<sup>${v.n}</sup>${esc(v.t)}`).join(' ');
  return esc(slide?.text).replace(/\n/g, '<br>');
}

/**
 * @param {HTMLElement} container
 * @param {{muted?: boolean, chrome?: boolean}} opts  chrome=false oculta alerta/cuenta/logo/negro (vista previa)
 */
export function createScreen(container, opts = {}) {
  const mode = 'full';
  const root = el('pscreen');
  const bg = el('ps-bg'), media = el('ps-media'), dim = el('ps-dim');
  const zoomEl = el('ps-zoom'), ovBox = el('ps-ov'), overlay = createOverlay(); // la lupa mueve imagen y anotaciones juntas
  ovBox.append(overlay.svg); zoomEl.append(media, ovBox);
  const textA = el('ps-text'), textB = el('ps-text');
  const footer = el('ps-footer'), count = el('ps-count'), alertBar = el('ps-alert'), logo = el('ps-logo'), black = el('ps-black');
  const propsEl = el('ps-props');
  alertBar.append(el('ps-alert-in', 'span'));
  root.append(bg, dim, zoomEl, textA, textB, footer, propsEl, count, logo, alertBar, black);
  container.append(root);

  const fit = () => {
    const r = container.getBoundingClientRect();
    const s = Math.min(r.width / W, r.height / H) || 0.1;
    root.style.transform = `translate(-50%, -50%) scale(${s})`;
  };
  const ro = new ResizeObserver(fit); ro.observe(container); fit();

  let lastCount = '';
  let front = textA, back = textB, lastKey = '', lastBg = '', lastMedia = '', lastAlert = '', timer = null, state = null, seq = 0;

  function styleText(box, theme) {
    const m = theme.margin;
    Object.assign(box.style, {
      fontFamily: theme.font, color: theme.color, fontWeight: theme.bold ? '700' : '400', fontStyle: theme.italic ? 'italic' : 'normal',
      textTransform: theme.upper ? 'uppercase' : 'none', textAlign: theme.align, lineHeight: theme.lineHeight,
      justifyContent: { top: 'flex-start', middle: 'center', bottom: 'flex-end' }[theme.valign] ?? 'center',
      padding: `${m}%`, paddingBottom: `calc(${m}% + ${theme.footer ? 50 : 0}px)`,
      textShadow: theme.shadow ? '0 4px 14px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.9)' : 'none',
      webkitTextStroke: theme.outline ? `${theme.outline}px #000` : '0',
      transitionDuration: (lite() ? 0 : theme.fade ?? 350) + 'ms',
    });
  }

  // Ajusta la letra para que quepa. Busca por bisección (pocas mediciones) y recuerda el resultado.
  function autoFit(box, theme) {
    const inner = box.firstChild;
    const max = theme.size;
    const key = [mode, max, theme.font, theme.bold, theme.italic, theme.upper, theme.lineHeight, theme.margin, theme.footer, theme.outline, inner.innerHTML].join('|');
    const known = fitCache.get(key);
    if (known) { inner.style.fontSize = known + 'px'; return; }
    const cs = getComputedStyle(box);
    const maxH = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const fits = (s) => { inner.style.fontSize = s + 'px'; return inner.scrollHeight <= maxH; };
    let size = max;
    if (!fits(max)) {
      let lo = 18, hi = max;
      while (hi - lo > 2) { const mid = (lo + hi) >> 1; if (fits(mid)) lo = mid; else hi = mid; }
      size = lo; inner.style.fontSize = size + 'px';
    }
    if (fitCache.size > 600) fitCache.clear();
    fitCache.set(key, size);
  }
  const lite = () => (typeof opts.lite === 'function' ? !!opts.lite() : !!opts.lite);

  async function setBg(theme, my) {
    const b = theme.bg;
    const key = JSON.stringify(b) + lite();
    if (key === lastBg) return;
    lastBg = key;
    const url = (b.type === 'image' || b.type === 'video') ? await resolveSrc(b.src) : '';
    if (my !== seq) return;
    bg.replaceChildren();
    bg.style.background = b.type === 'none' ? 'transparent' : b.type === 'gradient' ? `linear-gradient(160deg, ${b.color}, ${b.color2})` : (b.color || '#000');
    if (b.type === 'image' && url) { bg.style.background = `#000 url("${url}") center / cover no-repeat`; }
    if (b.type === 'video' && url) {
      const v = el('', 'video'); v.muted = true; v.loop = true; v.playsInline = true;
      if (lite()) { v.preload = 'metadata'; v.src = url + '#t=0.5'; bg.append(v); } // bajo consumo: solo un cuadro fijo
      else { v.src = url; v.autoplay = true; bg.append(v); v.play().catch(() => {}); }
    }
  }

  /** Pinta el logo: un tema (su fondo y su letra) o una imagen. Si mientras tanto cambió, se descarta. */
  async function paintLogo(L, key) {
    const text = (txt, extra = {}) => { const s = el('', 'span'); s.textContent = txt || ''; Object.assign(s.style, extra); return s; };
    let node;
    if (L.theme) {
      const t = L.theme, b = t.bg || {};
      const stage = el('ps-logo-theme');
      if (b.type === 'image' && b.src) { const u = await resolveSrc(b.src); if (u) stage.style.background = `#000 url("${u}") center / cover no-repeat`; }
      else if (b.type === 'video' && b.src) {
        const u = await resolveSrc(b.src);
        if (u && !lite()) { const v = el('', 'video'); v.src = u; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; stage.append(v); }
        else stage.style.background = b.color || '#000';
      }
      else if (b.type === 'gradient') stage.style.background = `linear-gradient(160deg, ${b.color}, ${b.color2})`;
      else stage.style.background = b.color || '#000';
      stage.append(text(L.text, {
        position: 'relative', fontFamily: t.font, color: t.color, fontWeight: t.bold ? '700' : '400', fontStyle: t.italic ? 'italic' : 'normal',
        textShadow: t.shadow ? '0 4px 14px rgba(0,0,0,.85)' : 'none', fontSize: '110px', textAlign: 'center', padding: '0 80px', lineHeight: 1.2,
      }));
      node = stage;
    } else if (L.src) {
      const url = await resolveSrc(L.src);
      if (url) { node = el('', 'img'); node.src = url; node.alt = ''; }
    }
    if (!node) node = text(L.text, { fontSize: '120px', fontWeight: '700', padding: '0 80px', textAlign: 'center' });
    if (logo.dataset.k !== key) return; // ya cambió: no se pinta un logo viejo
    logo.replaceChildren(node);
  }

  let mediaSeq = 0;
  async function setMedia(m) {
    const key = m ? m.kind + m.src + lite() : '';
    if (key === lastMedia) return;
    lastMedia = key;
    const mine = ++mediaSeq; // solo cuenta cuando cambia el medio (otras actualizaciones no lo cancelan)
    const url = m ? await resolveSrc(m.src) : '';
    if (mine !== mediaSeq) return;
    if (!m || !url) { media.replaceChildren(); return; }
    if (m.kind === 'image') {
      // Se espera a que la imagen esté lista antes de cambiarla: sin parpadeo al pasar de página.
      const i = el('', 'img'); i.alt = ''; i.src = url;
      try { await i.decode(); } catch { /* se muestra igual */ }
      if (mine !== mediaSeq) return;
      media.replaceChildren(i);
      paintOverlay();
      return;
    }
    media.replaceChildren();
    if (m.kind === 'video') {
      const v = el('', 'video'); v.playsInline = true; v.muted = !!opts.muted; v.controls = false;
      media.append(v);
      if (lite()) { v.preload = 'metadata'; v.src = url + '#t=0.5'; }
      else { v.src = url; v.autoplay = true; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); }
    }
  }

  function tick() {
    const cd = state?.countdown;
    if (!cd?.on || opts.chrome === false) { count.classList.remove('on'); return; }
    count.classList.add('on');
    count.classList.toggle('big', !state.pres || state.clear);
    const html = (cd.label ? `<small>${esc(cd.label)}</small>` : '') + `<b>${timerText(cd)}</b>`;
    if (html !== lastCount) { lastCount = html; count.innerHTML = html; }
  }

  /** Props: gráficos o textos encima de la diapositiva, cada uno en su sitio. */
  let lastProps = '';
  async function paintProps(list) {
    const key = JSON.stringify(list) + lite();
    if (key === lastProps) return;
    lastProps = key;
    const nodes = await Promise.all(list.map(async (p) => {
      const box = el('ps-prop pos-' + (p.pos || 'br'));
      box.style.setProperty('--sz', (Number(p.size) || 25) + '%');
      if (p.kind === 'text') {
        const t = el('ps-prop-text', 'span'); t.textContent = p.text || p.name || '';
        if (p.color) t.style.color = p.color;
        if (p.bgColor) t.style.background = p.bgColor;
        box.append(t);
      } else {
        const url = await resolveSrc(p.src);
        if (!url) return null;
        if (p.kind === 'video' && !lite()) { const v = el('', 'video'); v.src = url; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; box.append(v); }
        else { const i = el('', 'img'); i.src = url + (p.kind === 'video' ? '#t=0.5' : ''); i.alt = ''; box.append(i); }
      }
      return box;
    }));
    if (lastProps !== key) return;
    propsEl.replaceChildren(...nodes.filter(Boolean));
  }

  /** Puntero, anotaciones y lupa del presentador sobre la página de PDF que se está mostrando. */
  function paintOverlay() {
    const img = media.firstChild, live = state;
    if (live?.pres?.type !== 'pdf' || live.clear || img?.tagName !== 'IMG' || !img.naturalWidth) { ovBox.style.display = 'none'; zoomEl.style.transform = ''; return; }
    const asp = img.naturalWidth / img.naturalHeight, r = fitRect(asp, W, H);
    Object.assign(ovBox.style, { display: 'block', inset: 'auto', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    overlay.update(live.ov, asp);
    zoomEl.style.transform = zoomTransform(live.ov?.zoom, asp, W, H);
  }

  async function update(live) {
    state = live;
    const my = ++seq;
    const pres = live.pres, slide = pres?.slides[live.index];
    const chrome = opts.chrome !== false;
    root.classList.toggle('empty', !pres);
    // Capa de fondo: si el operador puso uno («De fondo»), sustituye al fondo del tema y se queda entre diapositivas.
    const layer = live.bg && pres?.type !== 'media' && pres?.type !== 'pdf' ? live.bg : null;
    if (layer) { setBg({ bg: { type: layer.kind, color: '#000', color2: '#000', src: layer.src } }, my); dim.style.background = `rgba(0,0,0,${pres ? 0.3 : 0})`; }
    else if (pres) { setBg(pres.theme, my); dim.style.background = `rgba(0,0,0,${(pres.theme.dim || 0) / 100})`; }
    else { lastBg = ''; bg.replaceChildren(); bg.style.background = '#000'; dim.style.background = 'transparent'; }
    paintProps(chrome ? live.props ?? [] : []);
    setMedia(pres && !live.clear ? slide?.media : null);
    paintOverlay();
    const nextMedia = pres?.slides[live.index + 1]?.media; // se precarga la página siguiente para que el cambio sea instantáneo
    if (nextMedia?.kind === 'image' && !lite() && opts.chrome !== false) resolveSrc(nextMedia.src).then(u => { if (u) new Image().src = u; });

    const showText = !!pres && !live.clear && !slide?.media && !!slide?.text;
    const key = showText ? pres.id + '|' + live.index + '|' + JSON.stringify(pres.theme) + '|' + slide.text : '';
    if (key !== lastKey) {
      lastKey = key;
      [front, back] = [back, front];
      back.classList.remove('on');
      if (showText) {
        front.innerHTML = `<div class="ps-inner">${slideHtml(slide)}</div>`;
        styleText(front, pres.theme);
        autoFit(front, pres.theme);
        front.classList.add('on');
      } else front.classList.remove('on');
    }
    const foot = showText && pres.theme.footer ? slide.footer : '';
    footer.textContent = foot || '';
    footer.style.color = pres?.theme.color ?? '#fff';
    footer.style.fontFamily = pres?.theme.font ?? '';
    footer.classList.toggle('on', !!foot);

    black.classList.toggle('on', chrome && !!live.black);
    logo.classList.toggle('on', chrome && !!live.logo?.on);
    if (chrome && live.logo?.on) {
      const lk = JSON.stringify([live.logo.src, live.logo.text, live.logo.theme]);
      if (logo.dataset.k !== lk) { logo.dataset.k = lk; paintLogo(live.logo, lk); }
    }
    const a = chrome && live.alert?.on ? live.alert.text : '';
    alertBar.classList.toggle('still', lite());
    if (a !== lastAlert) {
      lastAlert = a;
      const span = alertBar.firstChild;
      span.textContent = a;
      span.style.animation = 'none'; void span.offsetWidth;
      span.style.animation = a && !lite() ? `ps-marquee ${Math.max(12, a.length * 0.28)}s linear infinite` : 'none';
    }
    alertBar.classList.toggle('on', !!a);
    tick();
    clearInterval(timer);
    if (live.countdown?.on && chrome) timer = setInterval(tick, lite() ? 500 : 250);
  }

  return { update, destroy() { clearInterval(timer); ro.disconnect(); root.remove(); } };
}
