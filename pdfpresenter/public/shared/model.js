// Modelo de datos de PDFPresenter (sin dependencias del navegador: lo usan el servidor, las páginas y las pruebas).
export const APP_NAME = 'PDFPresenter';
export const VERSION = '1.2.1';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const DAY = 86400e3;

// ---------- Historial «Mis PDF» ----------
/** Días que un PDF se conserva en el historial sin abrirse. Pasado ese tiempo se quita junto con sus páginas. */
export const PDF_KEEP_DAYS = 14;
/** Nombre de archivo de una página: p0001 (página) o t0001 (miniatura). */
export const pdfKey = (kind, n) => kind + String(n).padStart(4, '0');
export const pdfSrc = (pdf, kind, n) => pdf.pattern.replace('{k}', pdfKey(kind, n));
export const pdfLastUse = (pdf) => pdf.lastOpened ?? pdf.addedAt ?? 0;
export const pdfDaysLeft = (pdf, now = Date.now()) => Math.max(0, Math.ceil(PDF_KEEP_DAYS - (now - pdfLastUse(pdf)) / DAY));
export const expiredPdfs = (db, now = Date.now()) => (db.pdfs ?? []).filter(p => now - pdfLastUse(p) > PDF_KEEP_DAYS * DAY);

/** Un PDF guardado -> presentación con una diapositiva (imagen) por página. */
export function pdfToPresentation(pdf) {
  const slides = [];
  for (let n = 1; n <= pdf.pages; n++) slides.push({ media: { kind: 'image', src: pdfSrc(pdf, 'p', n), thumb: pdfSrc(pdf, 't', n) } });
  return { id: uid(), type: 'pdf', pdfId: pdf.id, title: pdf.name, slides };
}

// ---------- Calidad de imagen (y modo rendimiento) ----------
/**
 * Tamaño máximo con que se prepara cada página. Una página nunca pasa de ese recuadro (respeta su forma):
 * un PDF 16:9 queda exactamente a ese tamaño; uno A4 apaisado, a esa altura.
 *  perf: modo rendimiento, para computadoras modestas · hd: nítido en proyectores Full HD · qhd: pantallas 2K
 */
export const RENDER = {
  perf: { w: 1280, h: 720, q: 0.8, thumb: 200, tq: 0.62 },
  hd: { w: 1920, h: 1080, q: 0.86, thumb: 320, tq: 0.7 },
  qhd: { w: 2560, h: 1440, q: 0.86, thumb: 320, tq: 0.7 },
};
export const QUALITIES = [
  { id: 'perf', name: 'Rendimiento', res: '720p', size: '1280×720', desc: 'Para computadoras modestas. Abre los PDF y cambia de página más rápido. Se ve bien en la mayoría de proyectores.' },
  { id: 'hd', name: 'Alta', res: '1080p', size: '1920×1080', desc: 'Texto nítido en proyectores y televisores Full HD (1080p). Necesita un poco más de memoria.' },
  { id: 'qhd', name: 'Máxima', res: '2K', size: '2560×1440', desc: 'Para pantallas o proyectores 2K (1440p). Tarda más en preparar el PDF y usa más memoria: solo en computadoras potentes.' },
];
/** Calidad elegida. Las versiones anteriores solo guardaban perf (true/false). */
export const qualityOf = (settings) => (RENDER[settings?.quality] ? settings.quality : settings?.perf === false ? 'hd' : 'perf');
export const renderOpts = (settings) => RENDER[qualityOf(settings)];
/** Cambia la calidad; el modo rendimiento (sin animaciones, menos envíos) va unido a la calidad «perf». */
export function setQuality(settings, id) { settings.quality = RENDER[id] ? id : 'perf'; settings.perf = settings.quality === 'perf'; return settings; }

export function defaultDb() {
  return { pdfs: [], settings: { quality: 'perf', perf: true } }; // el modo rendimiento viene activado: pensado para computadoras modestas
}

/**
 * Capa que el presentador dibuja encima de la página (puntero láser, anotaciones y lupa). Coordenadas en fracciones
 * de la página (0 a 1), así se ven igual en cualquier pantalla.
 */
export const emptyOv = () => ({ pointer: null, strokes: [], draft: null, zoom: null, sv: 0 });

export function defaultLive() {
  return { rev: 0, pres: null, index: 0, black: false, ov: emptyOv() };
}

/** Reductor puro del estado en vivo (lo que ve el proyector). Devuelve un objeto nuevo con rev + 1. */
export function liveReducer(live, action) {
  const l = { ...defaultLive(), ...live };
  const n = l.pres ? l.pres.slides.length : 0;
  const clamp = (i) => Math.max(0, Math.min(n - 1, i | 0));
  switch (action.type) {
    case 'show':
      l.pres = action.pres; l.index = Math.max(0, Math.min((action.pres?.slides.length ?? 1) - 1, action.index | 0));
      l.black = false; l.ov = emptyOv();
      break;
    case 'next': if (n) l.index = clamp(l.index + 1); break;
    case 'prev': if (n) l.index = clamp(l.index - 1); break;
    case 'goto': if (n) { l.index = clamp(action.index); l.black = false; } break;
    case 'black': l.black = action.value === undefined || action.value === null ? !l.black : !!action.value; break;
    case 'close': l.pres = null; l.index = 0; l.black = false; l.ov = emptyOv(); break;
    case 'overlay': l.ov = { ...(l.ov ?? emptyOv()), ...action.patch }; break;
    default: return live;
  }
  // Al cambiar de página se limpian puntero, anotaciones y lupa (el presentador puede devolver las de esa página).
  if (action.type !== 'show' && action.type !== 'overlay' && l.index !== (live?.index ?? 0)) l.ov = { ...emptyOv(), ...(action.ov ?? {}) };
  l.rev = (live?.rev ?? 0) + 1;
  return l;
}
