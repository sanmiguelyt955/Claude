// Modelo de datos y lógica compartida entre el navegador y el servidor (sin dependencias).

export const APP_NAME = 'Proclama';
export const VERSION = '0.5.0';

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const FONTS = [
  ['system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif', 'Sans (sistema)'],
  ['Arial, Helvetica, sans-serif', 'Arial'],
  ['"Arial Black", "Arial Bold", Gadget, sans-serif', 'Arial Black'],
  ['Verdana, Geneva, sans-serif', 'Verdana'],
  ['"Trebuchet MS", Tahoma, sans-serif', 'Trebuchet'],
  ['Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif', 'Impact'],
  ['Georgia, "Times New Roman", serif', 'Georgia (serif)'],
  ['"Courier New", Courier, monospace', 'Courier'],
];

export function defaultTheme(over = {}) {
  return {
    id: uid(), name: 'Tema', font: FONTS[0][0], size: 96, color: '#ffffff', bold: true, italic: false,
    upper: false, align: 'center', valign: 'middle', shadow: true, outline: 0, lineHeight: 1.25, margin: 7,
    bg: { type: 'gradient', color: '#0b1d3a', color2: '#1b4d8f', src: '' }, dim: 0, footer: true, fade: 350,
    ...over,
  };
}

const SAMPLE_SONGS = [
  {
    title: 'Santo, Santo, Santo', author: 'Reginald Heber · trad. Juan B. Cabrera', copyright: 'Dominio público', order: '',
    text: `Verso 1
¡Santo! ¡Santo! ¡Santo! Señor omnipotente,
Siempre el labio mío loores te dará;

¡Santo! ¡Santo! ¡Santo! Te adoro reverente,
Dios en tres personas, bendita Trinidad.

Verso 2
¡Santo! ¡Santo! ¡Santo! En numeroso coro
Santos escogidos te adoran sin cesar,

De alegría llenos, y sus coronas de oro
Rinden ante el trono y el cristalino mar.

Verso 3
¡Santo! ¡Santo! ¡Santo! La inmensa muchedumbre
De ángeles que cumplen tu santa voluntad,

Ante ti se postra, bañada de tu lumbre,
Ante ti que has sido, que eres y serás.

Verso 4
¡Santo! ¡Santo! ¡Santo! La gloria de tu nombre
Vemos en tus obras en cielo, tierra y mar;

¡Santo! ¡Santo! ¡Santo! Te adorará todo hombre,
Dios en tres personas, bendita Trinidad.`,
  },
  {
    title: 'Sublime Gracia', author: 'John Newton', copyright: 'Dominio público', order: '',
    text: `Verso 1
Sublime gracia del Señor,
Que a un infeliz salvó;
Fui ciego, mas hoy veo yo,
Perdido y Él me halló.

Verso 2
Su gracia me enseñó a temer,
Mis dudas ahuyentó;
¡Oh, cuán precioso fue a mi ser
Cuando Él me transformó!

Verso 3
En los peligros o aflicción
Que yo he tenido aquí,
Su gracia siempre me libró
Y me guiará feliz.

Verso 4
Y cuando en Sion por siglos mil
Brillando esté cual sol,
Yo cantaré por siempre allí
Su amor que me salvó.`,
  },
];

export function defaultDb() {
  const tSong = defaultTheme({ id: 'tema-canciones', name: 'Canciones (azul)' });
  const tBible = defaultTheme({
    id: 'tema-biblia', name: 'Biblia (oscuro)', size: 80, bold: false, align: 'left',
    bg: { type: 'gradient', color: '#141414', color2: '#3b2a12', src: '' },
  });
  const tClean = defaultTheme({
    id: 'tema-claro', name: 'Claro', color: '#1a1a1a', shadow: false,
    bg: { type: 'color', color: '#f4f1ea', color2: '#f4f1ea', src: '' },
  });
  return {
    version: 1,
    songs: SAMPLE_SONGS.map((s, i) => ({ id: 'ejemplo-' + (i + 1), ccli: '', themeId: '', ...s })),
    media: [],
    pdfs: [],
    themes: [tSong, tBible, tClean],
    schedule: { name: 'Culto', items: [] },
    props: [],     // gráficos que se ponen encima de todo (logo en la esquina, rótulo con nombre…)
    messages: [    // mensajes con datos para rellenar: {Nombre} se pide al mostrarlo
      { id: 'msg-padres', name: 'Llamar a padres', text: 'Padres de {Niño}, favor de pasar a {Lugar}' },
      { id: 'msg-auto', name: 'Mover auto', text: 'Favor de mover el auto con placas {Placas}' },
    ],
    settings: {
      churchName: 'Mi Iglesia', songThemeId: tSong.id, bibleThemeId: tBible.id, textThemeId: tSong.id,
      bibleVersion: 'rv1909', versesPerSlide: 1, logoSrc: '', lowPower: true,
    },
  };
}

/**
 * Capa que el presentador dibuja encima de una página de PDF (puntero láser, anotaciones y lupa). Todas las
 * coordenadas son fracciones de la página (0 a 1), así se ven igual en cualquier pantalla.
 *  pointer: { x, y, c } · strokes: [{ c, a, w, p: [[x, y], ...] }] · draft: trazo en curso · zoom: { x, y, w, h } · sv: versión de strokes
 */
export const emptyOv = () => ({ pointer: null, strokes: [], draft: null, zoom: null, sv: 0 });

/** Lo que debe mostrar el logo según los ajustes: un tema si se eligió uno, si no la imagen, si no el nombre. */
export function logoFromSettings(db) {
  const t = db.settings.logoThemeId ? (db.themes ?? []).find(x => x.id === db.settings.logoThemeId) : null;
  return { src: t ? '' : (db.settings.logoSrc || ''), text: db.settings.churchName || '', theme: t ? structuredClone(t) : null };
}

export function defaultLive() {
  return {
    rev: 0, pres: null, index: 0, black: false, clear: false, ov: emptyOv(),
    logo: { on: false, src: '', text: '', theme: null },
    alert: { on: false, text: '' },
    countdown: { on: false, endAt: 0, label: '', up: false },
    stageMsg: '',
    bg: null,          // capa de fondo propia: { kind, src, name } que se queda aunque cambien las diapositivas
    props: [],         // props en pantalla (copias)
    audio: { on: false, src: '', name: '', loop: false, n: 0 }, // lo reproduce la ventana del operador
    auto: { sec: 0, loop: false, at: 0 }, // avance automático
  };
}

/** Campos {así} de un mensaje, sin repetir. */
export const messageTokens = (text) => [...new Set([...String(text ?? '').matchAll(/\{([^{}]{1,40})\}/g)].map(m => m[1].trim()))];
/** Rellena un mensaje con los valores dados (los que falten se quitan). */
export const fillMessage = (text, values = {}) => String(text ?? '').replace(/\{([^{}]{1,40})\}/g, (_, k) => values[k.trim()] ?? '').replace(/\s{2,}/g, ' ').trim();

/** Grupos de una presentación en orden de aparición: [{ label, index }] (primer índice de cada grupo). */
export function slideGroups(pres) {
  const out = [];
  (pres?.slides ?? []).forEach((s, i) => { if (s.label && s.label !== (pres.slides[i - 1]?.label)) out.push({ label: s.label, index: i }); });
  return out;
}
/** Siguiente diapositiva (después de la actual, dando la vuelta) cuyo grupo empieza con «word» (p. ej. 'coro', 'verso 2'). */
export function findGroup(pres, word, from = -1) {
  const w = norm(word), groups = slideGroups(pres);
  const hits = groups.filter(g => norm(g.label) === w || norm(g.label).startsWith(w + ' ') || (w.length > 1 && norm(g.label).startsWith(w)));
  if (!hits.length) return -1;
  return (hits.find(g => g.index > from) ?? hits[0]).index;
}

// ---------- Canciones ----------

const SECTION_WORDS = [
  ['verso', 'Verso'], ['verse', 'Verso'], ['estrofa', 'Verso'], ['coro', 'Coro'], ['chorus', 'Coro'], ['estribillo', 'Coro'],
  ['pre-coro', 'Pre-coro'], ['precoro', 'Pre-coro'], ['pre coro', 'Pre-coro'], ['pre-chorus', 'Pre-coro'], ['prechorus', 'Pre-coro'],
  ['puente', 'Puente'], ['bridge', 'Puente'], ['intro', 'Intro'], ['final', 'Final'], ['ending', 'Final'], ['outro', 'Final'],
  ['interludio', 'Interludio'], ['interlude', 'Interludio'], ['tag', 'Tag'], ['instrumental', 'Instrumental'], ['slide', 'Diapositiva'],
];

/** Si la línea es un encabezado de sección ("Coro", "[Verso 2]", "Chorus 1:") devuelve su nombre normalizado. */
export function sectionHeader(line) {
  let s = String(line).trim();
  const bracket = /^\[(.+)\]$/.exec(s);
  if (bracket) s = bracket[1].trim();
  s = s.replace(/:$/, '').trim();
  const m = /^([A-Za-zÁÉÍÓÚáéíóúñÑ]+(?:[- ][A-Za-z]+)?)\s*(\d{0,2})\s*(?:\(?x\s*\d+\)?)?$/.exec(s);
  if (!m) return bracket ? s : null;
  const word = norm(m[1]);
  const hit = SECTION_WORDS.find(([k]) => k === word);
  if (!hit) return bracket ? s : null;
  return hit[1] + (m[2] ? ' ' + Number(m[2]) : '');
}

/** Texto de canción -> [{ label, slides: [texto] }]. Línea en blanco = nueva diapositiva. */
export function parseSongSections(text) {
  const sections = [];
  let cur = null, buf = [];
  const flush = () => {
    const t = buf.join('\n').trim();
    buf = [];
    if (!t) return;
    if (!cur) { cur = { label: '', slides: [] }; sections.push(cur); }
    cur.slides.push(t);
  };
  for (const raw of String(text ?? '').replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trimEnd();
    const head = sectionHeader(line);
    if (head) { flush(); cur = { label: head, slides: [] }; sections.push(cur); continue; }
    if (!line.trim()) { flush(); continue; }
    buf.push(line.trim());
  }
  flush();
  return sections.filter(s => s.slides.length);
}

/** Abreviatura de una sección: "Verso 2" -> "v2", "Coro" -> "c", "Puente" -> "p", "Pre-coro" -> "pc". */
export function sectionAbbr(label) {
  const m = /^(.*?)(?:\s+(\d+))?$/.exec(norm(label));
  const map = { verso: 'v', coro: 'c', 'pre-coro': 'pc', puente: 'p', intro: 'i', final: 'f', interludio: 'in', tag: 't', instrumental: 'ins', diapositiva: 'd' };
  return (map[m[1]] ?? m[1]) + (m[2] ?? '');
}

/** Aplica el orden de la canción ("V1 C V2 C P C"). Si no hay orden, usa el orden escrito. */
export function orderSections(sections, order) {
  const tokens = String(order ?? '').split(/[\s,]+/).map(norm).filter(Boolean);
  if (!tokens.length) return sections;
  const out = [];
  for (const tok of tokens) {
    const alias = tok.replace(/^b(\d*)$/, 'p$1'); // B = bridge/puente
    const found = sections.find(s => sectionAbbr(s.label) === alias)
      ?? sections.find(s => sectionAbbr(s.label) === alias + '1')
      ?? sections.find(s => sectionAbbr(s.label).replace(/\d+$/, '') === alias);
    if (found) out.push(found);
  }
  return out.length ? out : sections;
}

export function themeById(db, id, fallbackId) {
  return db.themes.find(t => t.id === id) ?? db.themes.find(t => t.id === fallbackId) ?? db.themes[0] ?? defaultTheme();
}

export function songToPresentation(song, db, themeId) {
  const sections = orderSections(parseSongSections(song.text), song.order);
  const footer = [song.title, song.author, song.copyright && '© ' + song.copyright.replace(/^©\s*/, ''), song.ccli && 'CCLI ' + song.ccli]
    .filter(Boolean).join(' · ');
  const slides = [];
  for (const sec of sections) for (const text of sec.slides) slides.push({ text, label: sec.label, footer: slides.length ? '' : footer });
  if (!slides.length) slides.push({ text: '', label: '', footer });
  return {
    id: uid(), type: 'song', title: song.title, slides,
    theme: themeById(db, themeId || song.themeId, db.settings.songThemeId),
  };
}

export function textToPresentation(title, text, db, themeId) {
  const slides = String(text ?? '').replace(/\r\n?/g, '\n').split(/\n\s*\n/).map(t => t.trim()).filter(Boolean)
    .map(t => ({ text: t, label: '', footer: '' }));
  if (!slides.length) slides.push({ text: '', label: '', footer: '' });
  return { id: uid(), type: 'text', title: title || 'Texto', slides, theme: themeById(db, themeId, db.settings.textThemeId) };
}

export function mediaToPresentation(media, db) {
  return {
    id: uid(), type: 'media', title: media.name,
    slides: [{ text: '', label: media.kind === 'video' ? 'Video' : 'Imagen', footer: '', media: { kind: media.kind, src: media.src } }],
    theme: defaultTheme({ id: 'media', bg: { type: 'color', color: '#000000', color2: '#000000', src: '' } }),
  };
}

// ---------- PDF (cada página es una diapositiva) ----------

/** Días que un PDF se conserva en el historial sin abrirse. Pasado ese tiempo se quita junto con sus páginas. */
export const PDF_KEEP_DAYS = 14;
const DAY = 86400e3;

/** Nombre de la imagen de una página: p0007 (grande, para proyectar) o t0007 (miniatura). */
export const pdfKey = (kind, n) => kind + String(n).padStart(4, '0');
export const pdfSrc = (pdf, kind, n) => pdf.pattern.replace('{k}', pdfKey(kind, n));
export const pdfLastUse = (pdf) => pdf.lastOpened ?? pdf.addedAt ?? 0;
export const pdfDaysLeft = (pdf, now = Date.now()) => Math.max(0, Math.ceil(PDF_KEEP_DAYS - (now - pdfLastUse(pdf)) / DAY));
export const expiredPdfs = (db, now = Date.now()) => (db.pdfs ?? []).filter(p => now - pdfLastUse(p) > PDF_KEEP_DAYS * DAY);

/** Un PDF guardado -> presentación con una diapositiva (imagen) por página. */
export function pdfToPresentation(pdf) {
  const slides = [];
  for (let n = 1; n <= pdf.pages; n++) {
    slides.push({ text: '', label: '', footer: '', media: { kind: 'image', src: pdfSrc(pdf, 'p', n), thumb: pdfSrc(pdf, 't', n) } });
  }
  return {
    id: uid(), type: 'pdf', pdfId: pdf.id, title: pdf.name, slides,
    theme: defaultTheme({ id: 'pdf', bg: { type: 'color', color: '#000000', color2: '#000000', src: '' } }),
  };
}

// ---------- Estado en vivo ----------

/** Reductor puro del estado en vivo. Devuelve un objeto nuevo con rev + 1. */
export function liveReducer(live, action) {
  const l = { ...defaultLive(), ...live };
  const n = l.pres ? l.pres.slides.length : 0;
  const clamp = (i) => Math.max(0, Math.min(n - 1, i | 0));
  const on = (cur, v) => (v === undefined || v === null ? !cur : !!v);
  switch (action.type) {
    case 'show':
      l.auto = { sec: Number(action.auto?.sec) || 0, loop: !!action.auto?.loop, at: action.now ?? Date.now() };
      l.pres = action.pres; l.index = Math.max(0, Math.min((action.pres?.slides.length ?? 1) - 1, action.index | 0));
      l.black = false; l.clear = false; l.logo = { ...l.logo, on: false }; l.ov = emptyOv();
      break;
    case 'next': if (n) { l.index = clamp(l.index + 1); l.clear = false; } break;
    case 'prev': if (n) { l.index = clamp(l.index - 1); l.clear = false; } break;
    case 'goto': if (n) { l.index = clamp(action.index); l.clear = false; l.black = false; } break;
    case 'black': l.black = on(l.black, action.value); break;
    case 'clear': l.clear = on(l.clear, action.value); break;
    case 'logo':
      // El logo puede ser una imagen (src) o un tema entero (theme: su fondo y su letra, con el nombre de la iglesia).
      l.logo = { on: on(l.logo.on, action.value), src: action.src ?? l.logo.src, text: action.text ?? l.logo.text, theme: action.theme ?? null };
      break;
    case 'close': l.pres = null; l.index = 0; l.clear = false; l.ov = emptyOv(); l.auto = { sec: 0, loop: false, at: 0 }; break;
    case 'overlay': l.ov = { ...(l.ov ?? emptyOv()), ...action.patch }; break; // puntero, anotaciones y lupa del presentador
    case 'alert': {
      const text = action.text ?? l.alert.text;
      l.alert = { text, on: !!text && on(l.alert.on, action.value) };
      break;
    }
    case 'countdown': {
      const secs = Number(action.seconds) || 0;
      l.countdown = secs > 0 && action.value !== false
        ? { on: true, endAt: (action.now ?? Date.now()) + secs * 1000, label: action.label ?? '', up: false }
        : { on: false, endAt: 0, label: '', up: false };
      break;
    }
    case 'stage': l.stageMsg = String(action.text ?? ''); break;
    case 'bg': l.bg = action.media ? { kind: action.media.kind, src: action.media.src, name: action.media.name ?? '' } : null; break;
    case 'prop': {
      const has = l.props.some(p => p.id === action.prop.id);
      const want = action.value === undefined ? !has : !!action.value;
      l.props = l.props.filter(p => p.id !== action.prop.id);
      if (want) l.props = [...l.props, structuredClone(action.prop)];
      break;
    }
    case 'audio':
      // keep: solo cambia «repetir» sin volver a empezar la canción
      l.audio = action.src ? { on: true, src: action.src, name: action.name ?? '', loop: !!action.loop, n: action.keep ? l.audio.n : (l.audio?.n ?? 0) + 1 } : { ...l.audio, on: false };
      break;
    case 'auto': l.auto = { sec: Math.max(0, Number(action.sec) || 0), loop: !!action.loop, at: action.now ?? Date.now() }; break;
    case 'timer': { // cuenta regresiva hasta una hora del día, o cronómetro que sube
      const now = action.now ?? Date.now();
      if (action.value === false) l.countdown = { on: false, endAt: 0, label: '', up: false };
      else if (action.up) l.countdown = { on: true, endAt: now, label: action.label ?? '', up: true };
      else if (action.endAt > now) l.countdown = { on: true, endAt: action.endAt, label: action.label ?? '', up: false };
      break;
    }
    // Limpiar por capas, como las teclas F1–F6 de ProPresenter
    case 'clearAll':
      l.pres = null; l.index = 0; l.clear = false; l.black = false; l.ov = emptyOv(); l.bg = null; l.props = [];
      l.alert = { ...l.alert, on: false }; l.audio = { ...l.audio, on: false }; l.logo = { ...l.logo, on: false }; l.auto = { sec: 0, loop: false, at: 0 };
      break;
    case 'clearMedia': l.bg = null; if (l.pres?.type === 'media') { l.pres = null; l.index = 0; } break;
    case 'clearProps': l.props = []; break;
    default: return live;
  }
  // Al cambiar de página se limpian puntero, anotaciones y lupa (el presentador puede devolver las de esa página en la misma acción).
  if (action.type !== 'show' && action.type !== 'overlay' && l.index !== (live?.index ?? 0)) {
    l.ov = { ...emptyOv(), ...(action.ov ?? {}) };
    if (l.auto?.sec) l.auto = { ...l.auto, at: action.now ?? Date.now() }; // el avance automático cuenta desde la última diapositiva
  }
  l.rev = (live?.rev ?? 0) + 1;
  return l;
}

/** Texto del temporizador en vivo: cuenta atrás o cronómetro. */
export const timerText = (cd, now = Date.now()) => fmtClock(cd.up ? now - cd.endAt : cd.endAt - now);

/** Qué toca hacer con el avance automático ahora: 'next', 'first' (vuelve al inicio), 'stop' o null. */
export function autoStep(live, now = Date.now()) {
  const a = live?.auto, n = live?.pres?.slides.length ?? 0;
  if (!a?.sec || !n || live.black || now - a.at < a.sec * 1000) return null;
  if (live.index < n - 1) return 'next';
  return a.loop && n > 1 ? 'first' : 'stop';
}

export function fmtClock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
  const p = (x) => String(x).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(ss)}` : `${p(m)}:${p(ss)}`;
}
