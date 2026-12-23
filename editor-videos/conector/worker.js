/**
 * Conector «editor-videos»: une la app del celular con Claude (Desktop / claude.ai).
 *
 *  - /{CLAVE}/mcp        → servidor MCP (JSON-RPC por HTTP) para que Claude lea y cree moldes y textos.
 *  - /{CLAVE}/api/datos  → GET devuelve todo; PUT recibe lo del celular, lo fusiona y devuelve el resultado.
 *  - /{CLAVE}/api/ocr       → POST {imagenes:[dataURL]} → textos que se ven en cada cuadro (Rayos X). IA de Workers AI.
 *  - /{CLAVE}/api/detectar  → POST {audio: WAV en base64} (hasta ~30 s) → letra (Whisper) y canciones candidatas, verificadas con lrclib.net.
 *  - /{CLAVE}/api/subtitulos → POST {audio: WAV en base64 (hasta ~30 s), idioma?} → frases con su segundo de inicio y fin (Whisper).
 *  - /{CLAVE}/api/buscar    → GET ?q=…&n=12 → canciones con miniatura, título, canal y duración (solo metadatos, no baja audio).
 *       Orden: YouTube Data API v3 (si hay YT_API_KEY) → Deezer → iTunes. Si una falla o no da nada, se usa la siguiente.
 *       Los resultados se guardan 6 h en la caché de Cloudflare (ahorra cuota de YouTube y responde al instante).
 *
 * Datos en KV (binding DATOS, llave "datos"): { moldes: [], textos: [], publicaciones: [], borrados: { id: fecha } }.
 * Binding IA = Workers AI (cuota diaria gratis).
 *  - /subir/{boleto}      → PUT con un video o imagen: lo pasa al almacén temporal de APIMART (boleto de un solo uso, 15 min).
 * La CLAVE es un secreto del Worker (no está en este archivo). Quien no la sepa recibe 404.
 * Secretos opcionales: AUDD (huella de canciones) y YT_API_KEY (búsqueda en YouTube Data API v3).
 * El audio no se baja aquí: lo baja el servidor de canciones (yt-dlp), que es donde se configura PROXY_URL.
 */

const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*' } });
const ok = (id, texto) => json({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: typeof texto === 'string' ? texto : JSON.stringify(texto, null, 2) }] } });
const err = (id, mensaje, codigo = -32603) => json({ jsonrpc: '2.0', id, error: { code: codigo, message: mensaje } });
const ahora = () => Date.now();
const nuevoId = (p) => p + ahora().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- datos ---------- */
async function leerDatos(env) {
  const d = (await env.DATOS.get('datos', 'json')) || {};
  return { moldes: d.moldes || [], textos: d.textos || [], publicaciones: d.publicaciones || [], borrados: d.borrados || {} };
}
async function guardarDatos(env, d) { await env.DATOS.put('datos', JSON.stringify(d)); return d; }

/** Misma regla que la app: se queda la versión más nueva de cada id; lo borrado después de su última edición desaparece. */
function fusionar(a, b) {
  const borrados = { ...(a.borrados || {}) };
  for (const [k, v] of Object.entries(b.borrados || {})) borrados[k] = Math.max(borrados[k] || 0, v);
  const unir = (xs) => {
    const mapa = new Map();
    for (const x of xs) {
      if (!x || typeof x.id !== 'string') continue;
      const p = mapa.get(x.id);
      if (!p || (x.actualizado || 0) > (p.actualizado || 0)) mapa.set(x.id, x);
    }
    return [...mapa.values()].filter((x) => !(borrados[x.id] && borrados[x.id] >= (x.actualizado || 0)));
  };
  const col = (k) => unir([...(a[k] || []), ...(b[k] || [])]);
  return { moldes: col('moldes'), textos: col('textos'), publicaciones: col('publicaciones').slice(-500), borrados };
}

/* ---------- validación de moldes ---------- */
const ESTILOS = ['contorno', 'caja', 'plano'], FUENTES = ['sans', 'impact', 'serif'];
const num = (v, def, min, max) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def; };
function limpiarCapa(c, dur) {
  if (!c || typeof c.text !== 'string' || !c.text.trim()) throw new Error('Cada capa necesita «text».');
  const kind = c.kind === 'comentario' ? 'comentario' : 'texto';
  const start = num(c.start, 0, 0, dur), end = num(c.end, Math.min(dur, start + 3), 0, dur);
  return {
    kind, text: c.text.slice(0, 500), start, end: Math.max(end, start + 0.1),
    y: num(c.y, kind === 'comentario' ? 62 : 35, 0, 100), size: num(c.size, 64, 20, 160),
    color: /^#[0-9a-f]{6}$/i.test(c.color || '') ? c.color : '#ffffff',
    estilo: ESTILOS.includes(c.estilo) ? c.estilo : 'contorno', fuente: FUENTES.includes(c.fuente) ? c.fuente : 'sans',
    usuario: typeof c.usuario === 'string' ? c.usuario.slice(0, 40) : (kind === 'comentario' ? 'maria_82' : ''),
    avatar: typeof c.avatar === 'string' ? c.avatar.slice(0, 40) : (kind === 'comentario' ? 'random' : ''),
  };
}
const PARTES = ['gancho', 'cuerpo', 'showcase'];
function limpiarEstructura(e, dur) {
  if (e == null) return null;
  if (!Array.isArray(e) || !e.length || e.length > 30) throw new Error('«estructura» debe ser una lista de 1 a 30 partes.');
  return e.map((p) => ({
    parte: PARTES.includes(p?.parte) ? p.parte : 'cuerpo', dur: num(p?.dur, Math.min(3, dur), 0.2, 180),
    vel: num(p?.vel, 1, 0.25, 4), zoom: num(p?.zoom, 1, 1, 4), vol: num(p?.vol, 100, 0, 100),
  }));
}
function limpiarTapas(t, dur) {
  if (!Array.isArray(t)) return [];
  return t.slice(0, 20).map((z) => ({
    modo: z?.modo === 'color' ? 'color' : 'dif', color: /^#[0-9a-f]{6}$/i.test(z?.color || '') ? z.color : '#000000',
    x: num(z?.x, 20, 0, 100), y: num(z?.y, 8, 0, 100), w: num(z?.w, 60, 1, 100), h: num(z?.h, 8, 1, 100),
    start: num(z?.start, 0, 0, dur), end: z?.end == null ? null : num(z.end, dur, 0, dur),
  }));
}
function limpiarMolde(m, previo = {}) {
  const dur = num(m.dur ?? previo.dur, 15, 1, 180);
  const capas = m.texts ?? previo.texts ?? [];
  if (!Array.isArray(capas)) throw new Error('«texts» debe ser una lista.');
  const salida = {
    id: previo.id || (typeof m.id === 'string' && m.id ? m.id : nuevoId('m')),
    name: String(m.name ?? previo.name ?? 'Molde sin nombre').slice(0, 80),
    dur, fit: (m.fit ?? previo.fit) === 'contain' ? 'contain' : 'cover',
    origVol: num(m.origVol ?? previo.origVol, 0, 0, 100),
    music: {
      vol: num(m.music?.vol ?? previo.music?.vol, 80, 0, 100), start: num(m.music?.start ?? previo.music?.start, 0, 0, 3600),
      delay: num(m.music?.delay ?? previo.music?.delay, 0, 0, 60),
      libId: typeof (m.music?.libId ?? previo.music?.libId) === 'string' ? (m.music?.libId ?? previo.music?.libId).slice(0, 60) : null,
    },
    texts: capas.map((c) => limpiarCapa(c, dur)),
    tapas: limpiarTapas(m.tapas ?? previo.tapas, dur),
    actualizado: ahora(),
  };
  const est = limpiarEstructura(m.estructura ?? previo.estructura, dur);
  if (est) salida.estructura = est;
  return salida;
}

/* ---------- herramientas MCP ---------- */
const CAPA = {
  type: 'object', required: ['text', 'start', 'end'],
  properties: {
    kind: { type: 'string', enum: ['texto', 'comentario'], description: '«texto» = rótulo normal; «comentario» = burbuja tipo respuesta a comentario de TikTok.' },
    text: { type: 'string', description: 'Texto. Separa variantes con «||» y cada video del lote usa una distinta.' },
    start: { type: 'number', description: 'Segundo en que aparece.' },
    end: { type: 'number', description: 'Segundo en que desaparece.' },
    y: { type: 'number', description: 'Altura en % de la pantalla (0 arriba, 100 abajo). Normal: 30-35 arriba, 70 abajo.' },
    size: { type: 'number', description: 'Tamaño de letra en px sobre 720×1280 (20-160, normal 64).' },
    color: { type: 'string', description: 'Color #rrggbb.' },
    estilo: { type: 'string', enum: ESTILOS }, fuente: { type: 'string', enum: FUENTES },
    usuario: { type: 'string', description: 'Solo para «comentario»: nombre de usuario que se ve en la burbuja.' },
  },
};
const ESTRUCTURA = {
  type: 'array', description: 'Partes del video en orden. gancho = lo que se ve el primer segundo; cuerpo = el producto en uso; showcase = el producto de cerca (el drop de la canción cae al empezar el primer showcase). Al multiplicar, cada parte usa un clip distinto.',
  items: { type: 'object', required: ['parte', 'dur'], properties: {
    parte: { type: 'string', enum: PARTES }, dur: { type: 'number', description: 'Segundos de esa parte.' },
    vel: { type: 'number', description: 'Velocidad 0.25-4 (normal 1).' }, zoom: { type: 'number', description: 'Zoom 1-4 (normal 1).' },
    vol: { type: 'number', description: 'Volumen del audio original de esa parte 0-100.' },
  } },
};
const TAPAS = {
  type: 'array', description: 'Zonas tapadas (por ejemplo una marca de agua). Posición y tamaño en % de la pantalla.',
  items: { type: 'object', properties: {
    modo: { type: 'string', enum: ['dif', 'color'], description: 'dif = difuminado; color = rectángulo de color.' }, color: { type: 'string' },
    x: { type: 'number' }, y: { type: 'number' }, w: { type: 'number' }, h: { type: 'number' },
    start: { type: 'number' }, end: { type: ['number', 'null'], description: 'null = todo el video.' },
  } },
};
const TOOLS_PUB = [
  { name: 'listar_publicaciones', description: 'Lista los videos exportados desde la app: fecha planeada, red, texto (caption), estado, enlace, números (vistas, likes…) y la combinación de clips (gancho, cuerpo, showcase, canción). Sirve para ver qué gancho funciona mejor.', inputSchema: { type: 'object', properties: {} } },
  { name: 'guardar_publicacion', description: 'Actualiza una publicación: números (por ejemplo sacados de vidIQ o Metricool), enlace, estado, fecha planeada, red o caption.', inputSchema: { type: 'object', required: ['id'], properties: {
    id: { type: 'string' }, vistas: { type: 'number' }, likes: { type: 'number' }, comentarios: { type: 'number' }, compartidos: { type: 'number' },
    url: { type: 'string' }, estado: { type: 'string', enum: ['plan', 'publicado'] }, fecha: { type: 'string', description: 'Fecha y hora ISO 8601.' },
    caption: { type: 'string' }, red: { type: 'string', enum: ['tiktok', 'instagram', 'youtube', 'facebook'] },
  } } },
];
const TOOLS = [
  { name: 'listar_moldes', description: 'Lista los moldes guardados (id, nombre, duración y textos).', inputSchema: { type: 'object', properties: {} } },
  { name: 'leer_molde', description: 'Devuelve un molde completo en JSON.', inputSchema: { type: 'object', required: ['id'], properties: { id: { type: 'string' } } } },
  {
    name: 'crear_molde', description: 'Crea un molde nuevo. Aparece en la app del celular al sincronizar.',
    inputSchema: { type: 'object', required: ['name', 'dur', 'texts'], properties: {
      name: { type: 'string' }, dur: { type: 'number', description: 'Duración del video en segundos.' },
      fit: { type: 'string', enum: ['cover', 'contain'], description: 'cover = llena la pantalla recortando; contain = completo con barras.' },
      origVol: { type: 'number', description: 'Volumen del audio original del clip, 0-100 (normal 0).' },
      music: { type: 'object', properties: { vol: { type: 'number' }, start: { type: 'number' }, delay: { type: 'number' } } },
      texts: { type: 'array', items: CAPA }, estructura: ESTRUCTURA, tapas: TAPAS,
    } },
  },
  {
    name: 'guardar_molde', description: 'Cambia un molde existente. Solo manda los campos que cambian; «texts» reemplaza todas las capas.',
    inputSchema: { type: 'object', required: ['id'], properties: { id: { type: 'string' }, name: { type: 'string' }, dur: { type: 'number' }, fit: { type: 'string', enum: ['cover', 'contain'] }, origVol: { type: 'number' }, music: { type: 'object' }, texts: { type: 'array', items: CAPA }, estructura: ESTRUCTURA, tapas: TAPAS } },
  },
  { name: 'anadir_capa', description: 'Añade un texto o comentario a un molde existente.', inputSchema: { type: 'object', required: ['id', 'capa'], properties: { id: { type: 'string' }, capa: CAPA } } },
  { name: 'borrar_molde', description: 'Borra un molde (también del celular al sincronizar).', inputSchema: { type: 'object', required: ['id'], properties: { id: { type: 'string' } } } },
  { name: 'listar_textos', description: 'Lista la biblioteca de textos guardados.', inputSchema: { type: 'object', properties: {} } },
  { name: 'guardar_texto', description: 'Guarda un texto en la biblioteca de textos (para reutilizarlo en la app).', inputSchema: { type: 'object', required: ['texto'], properties: { texto: { type: 'string' } } } },
  { name: 'borrar_texto', description: 'Quita un texto de la biblioteca.', inputSchema: { type: 'object', required: ['texto'], properties: { texto: { type: 'string' } } } },
];
const TOOLS_VIDEO = [
  { name: 'apimart_editar_video', description: 'Edita un video YA HECHO con Wan 2.7 en APIMART (lo que Sanmi hacía a mano en el Playground): cambia el producto, el fondo, la ropa o el estilo dejando igual el resto. El video de referencia debe ser un enlace https público de 2 a 10 s (mp4 o mov, hasta 100 MB); acepta hasta 4 fotos del producto. CUESTA DINERO (≈ 0,07 USD por segundo en 720P, ≈ 0,11 en 1080P): sin «confirmo_gasto: true» solo devuelve el precio y NO genera nada. Pide siempre el visto bueno de Sanmi antes de confirmar. Devuelve un task_id: consulta el resultado con apimart_ver_tarea.', inputSchema: { type: 'object', required: ['video_url', 'prompt'], properties: {
    video_url: { type: 'string', description: 'Enlace https público al video de referencia (2–10 s).' },
    prompt: { type: 'string', description: 'Qué cambiar, en una instrucción. Ej.: «Cambia el asiento de baño gris de todo el video por el producto de la imagen uno. Mantén el resto igual.»' },
    imagenes: { type: 'array', items: { type: 'string' }, description: 'Hasta 4 fotos https del producto (limpias, sin letras). La primera es «la imagen uno».' },
    resolucion: { type: 'string', enum: ['720P', '1080P'], description: 'Por defecto 720P (más barato).' },
    duracion: { type: 'number', description: '0 = todo el video (por defecto) o de 2 a 10 s tomados desde el inicio.' },
    formato: { type: 'string', enum: ['16:9', '9:16', '1:1', '4:3', '3:4'], description: 'Si se omite, igual que el video de entrada.' },
    audio: { type: 'string', enum: ['original', 'regenerar'], description: 'original = conserva el sonido del video; regenerar (por defecto) = APIMART crea sonido nuevo.' },
    negativo: { type: 'string', description: 'Lo que NO debe aparecer (hasta 500 letras).' },
    semilla: { type: 'number', description: 'Mismo número = resultado parecido (útil para repetir).' },
    confirmo_gasto: { type: 'boolean', description: 'true SOLO después de que Sanmi aprobó el precio.' },
  } } },
  { name: 'apimart_video_referencias', description: 'Crea, edita o extiende un video con Muse Video 2 en APIMART (muse-video-2-ext). Acepta imágenes, VIDEOS y audios de guía, así que sirve para REPLICAR un viral: modo «video_guia» con el video original en «videos» y las fotos del producto en «imagenes». También anima una foto (primer_cuadro), va de una foto a otra (primer_ultimo), cambia algo de un video (editar) o lo continúa (extender). En el prompt cada archivo se nombra por tipo y orden: @Image1, @Video1, @Audio1. 4–30 s, 720p. Para dar enlace a un archivo local usa antes apimart_preparar_subida. CUESTA DINERO: sin «confirmo_gasto: true» solo devuelve el pedido y NO genera nada. Pide siempre el visto bueno de Sanmi antes de confirmar. Devuelve un task_id: consulta con apimart_ver_tarea.', inputSchema: { type: 'object', required: ['prompt'], properties: {
    prompt: { type: 'string', description: 'Qué pasa en el video, en inglés (los diálogos, en el idioma del público). Di qué papel tiene cada archivo: «follow the shots and timing of @Video1», «the product from @Image1».' },
    imagenes: { type: 'array', items: { type: 'string' }, description: 'Hasta 20 imágenes: enlaces https públicos o data URI (PNG/JPG/WebP).' },
    videos: { type: 'array', items: { type: 'string' }, description: 'Hasta 5 videos de guía: enlaces https públicos (MP4, MOV, WebM), de hasta 40 MB y 120 s cada uno.' },
    audios: { type: 'array', items: { type: 'string' }, description: 'Hasta 5 audios de guía: enlaces https públicos (MP3, WAV, M4A), de hasta 32 MB.' },
    modo: { type: 'string', enum: ['referencia', 'primer_cuadro', 'primer_ultimo', 'mixto', 'video_guia', 'editar', 'extender'], description: 'referencia (por defecto si no hay videos) = los archivos solo guían; primer_cuadro = 1 imagen abre el video; primer_ultimo = la 1.ª abre, la 2.ª cierra y las demás guían; mixto = la 1.ª abre y las demás guían; video_guia (por defecto si hay videos) = crea uno nuevo a partir del video; editar = cambia lo que pida el prompt en el video; extender = crea solo la continuación.' },
    continuar_tarea: { type: 'string', description: 'task_id de un video de Muse ya terminado en esta cuenta, en lugar de «videos». Solo para video_guia, editar o extender (por defecto, extender).' },
    duracion: { type: ['number', 'string'], description: 'De 4 a 30 segundos, o «auto». Por defecto 10.' },
    formato: { type: 'string', enum: ['9:16', '16:9', '1:1', '4:3', '3:4', '3:2', '2:3', '21:9', 'auto'], description: 'Por defecto 9:16 (Reels/TikTok).' },
    sin_sonido: { type: 'boolean', description: 'true = video sin pista de audio.' },
    negativo: { type: 'string', description: 'Lo que NO debe aparecer.' },
    confirmo_gasto: { type: 'boolean', description: 'true SOLO después de que Sanmi aprobó el gasto.' },
  } } },
  { name: 'apimart_preparar_subida', description: 'Da un enlace de UN SOLO USO (15 minutos) para subir un archivo local (video o imagen, hasta 40 MB) al almacén temporal de APIMART, que lo borra a los 3 días. Sube el archivo con: curl -T archivo.mp4 -H "content-type: video/mp4" "<enlace>". La respuesta trae «url»: úsala en «videos» o «imagenes». No genera videos.', inputSchema: { type: 'object', properties: {} } },
  { name: 'apimart_ver_tarea', description: 'Consulta una tarea de APIMART (edición con Wan o video con Muse) por su task_id. Devuelve en_proceso, listo (con el enlace del video, válido 72 horas) o fallo. Suele tardar 4–5 minutos; no consultes más de una vez cada 30 s.', inputSchema: { type: 'object', required: ['task_id'], properties: { task_id: { type: 'string' } } } },
];
const INSTRUCCIONES = 'Conector del «Editor de videos» de Sanmi (app web en su iPhone). Aquí se guardan los MOLDES: plantillas de video vertical 720×1280. Un molde tiene una «estructura» (partes gancho → cuerpo → showcase con su duración, velocidad y zoom), textos y comentarios que aparecen en segundos concretos, zonas tapadas, el volumen del audio original y el de la canción. En la app se usa con «Usar molde»: se eligen clips para cada parte y luego «Multiplicar» crea muchos videos sin repetir combinación. El drop de la canción cae al empezar el primer showcase. Usa «||» dentro de un texto para variantes (video 1 usa la primera, video 2 la segunda…). Después de crear o cambiar algo, dile a Sanmi que toque «Sincronizar ahora» en la app (Ajustes → Conexiones).';

/* ---------- APIMART: editar video con Wan 2.7 (video de referencia + fotos del producto) ----------
 * Es lo que Sanmi hacía a mano en el Playground: cambiar el producto, el fondo, la ropa… de un video ya hecho.
 * Documentación: https://docs.apimart.ai/en/api-reference/videos/wan2.7-videoedit/generation
 * La llave es el secreto APIMART_API_KEY del Worker (wrangler secret put APIMART_API_KEY). Nunca va en este archivo.
 * Límites de APIMART: el video de entrada dura de 2 a 10 s (mp4 o mov, hasta 100 MB) y hasta 4 fotos de referencia.
 * El enlace del resultado dura 72 horas: hay que bajarlo o copiarlo a Drive/R2 antes. */
const APIMART = 'https://api.apimart.ai';
const PRECIO_SEG = { '720P': 0.0664, '1080P': 0.1096 }; // dólares por segundo (nivel Gold, lista de APIMART)
const esHttps = (u) => { try { return new URL(String(u)).protocol === 'https:'; } catch { return false; } };

/** Valida lo que pidió Claude y arma el cuerpo exacto que APIMART espera. Lanza Error con un mensaje claro si algo no cuadra. */
function armarPedidoEdicion(a) {
  if (!esHttps(a.video_url)) throw new Error('«video_url» debe ser un enlace https público al video de referencia (mp4 o mov, de 2 a 10 s, hasta 100 MB).');
  const fotos = (Array.isArray(a.imagenes) ? a.imagenes : []).map(String);
  if (fotos.length > 4) throw new Error('APIMART acepta hasta 4 fotos de referencia.');
  if (fotos.some((u) => !esHttps(u))) throw new Error('Cada foto de «imagenes» debe ser un enlace https público.');
  const prompt = String(a.prompt || '').trim();
  if (prompt.length > 5000) throw new Error('El prompt pasa de 5000 letras.');
  const resolucion = String(a.resolucion || '720P').toUpperCase();
  if (!PRECIO_SEG[resolucion]) throw new Error('«resolucion» es 720P o 1080P.');
  const duracion = a.duracion == null ? 0 : Math.round(Number(a.duracion));
  if (!(duracion === 0 || (duracion >= 2 && duracion <= 10))) throw new Error('«duracion» es 0 (todo el video) o un número de 2 a 10 segundos.');
  const cuerpo = { model: 'wan2.7-videoedit', video_urls: [String(a.video_url)], resolution: resolucion, duration: duracion, watermark: false };
  if (prompt) cuerpo.prompt = prompt;
  if (fotos.length) cuerpo.image_urls = fotos;
  if (a.negativo) cuerpo.negative_prompt = String(a.negativo).slice(0, 500);
  if (['16:9', '9:16', '1:1', '4:3', '3:4'].includes(a.formato)) cuerpo.size = a.formato;
  if (a.semilla != null && Number.isInteger(Number(a.semilla)) && Number(a.semilla) >= 0) cuerpo.seed = Number(a.semilla);
  cuerpo.metadata = { audio_setting: a.audio === 'original' ? 'origin' : 'auto' };
  return cuerpo;
}
/** Precio estimado: se cobra por segundo del resultado. Si la duración es 0 (todo el video) se calcula con el máximo, 10 s. */
const precioEdicion = (cuerpo) => +(((cuerpo.duration || 10)) * PRECIO_SEG[cuerpo.resolution]).toFixed(2);

/* ---------- APIMART: Muse Video 2 (crear, replicar, editar y extender) ----------
 * Documentación (revisada el 23 dic 2026): https://docs.apimart.ai/en/api-reference/videos/muse-video-ext/generation.md
 * Hasta 30 archivos y 200 MiB: 20 imágenes, 5 videos (40 MiB y 120 s cada uno) y 5 audios (32 MiB). 4–30 s o «auto», 720p. */
const MODOS_MUSE = { referencia: 'reference', primer_cuadro: 'first_frame', primer_ultimo: 'first_last', mixto: null, video_guia: 'video_to_video', editar: 'edit', extender: 'extend' };
const MODOS_CON_VIDEO = ['video_guia', 'editar', 'extender'];
const FORMATOS_MUSE = ['9:16', '16:9', '1:1', '4:3', '3:4', '3:2', '2:3', '21:9', 'auto'];
const MAX_DATOS_MUSE = 30 * 1048576; // tope propio para data URI: un pedido más grande no cabe bien en el Worker
const esImagen = (u) => esHttps(u) || /^data:image\/(png|jpe?g|webp);base64,/i.test(String(u));
const listaDe = (x) => (Array.isArray(x) ? x : []).map(String);
/** Valida y arma el cuerpo para muse-video-2-ext. Lanza Error con un mensaje claro si algo no cuadra. */
function armarPedidoMuse(a) {
  const prompt = String(a.prompt || '').trim();
  if (!prompt) throw new Error('Falta «prompt»: Muse lo exige aunque haya imágenes o videos.');
  const fotos = listaDe(a.imagenes), videos = listaDe(a.videos), audios = listaDe(a.audios);
  const continuar = a.continuar_tarea ? String(a.continuar_tarea) : '';
  if (fotos.length > 20) throw new Error('Muse Video 2 acepta hasta 20 imágenes.');
  if (videos.length > 5) throw new Error('Muse Video 2 acepta hasta 5 videos de guía.');
  if (audios.length > 5) throw new Error('Muse Video 2 acepta hasta 5 audios de guía.');
  if (fotos.some((u) => !esImagen(u))) throw new Error('Cada imagen debe ser un enlace https público o un data URI de PNG, JPG o WebP.');
  if ([...videos, ...audios].some((u) => !esHttps(u))) throw new Error('Cada video o audio debe ser un enlace https público. Para un archivo local usa apimart_preparar_subida.');
  const datos = fotos.filter((u) => u.startsWith('data:')).reduce((n, u) => n + Math.floor((u.length - u.indexOf(',') - 1) * 3 / 4), 0);
  if (datos > MAX_DATOS_MUSE) throw new Error('Las imágenes en data URI pasan de 30 MB en total: súbelas con apimart_preparar_subida.');
  if (continuar && !/^task_[A-Za-z0-9_-]{1,120}$/.test(continuar)) throw new Error('«continuar_tarea» no es un task_id válido.');
  if (continuar && videos.length) throw new Error('Usa «videos» o «continuar_tarea», no los dos.');
  const hayVideo = videos.length > 0 || !!continuar;
  const modo = a.modo || (continuar ? 'extender' : videos.length ? 'video_guia' : (fotos.length || audios.length) ? 'referencia' : null);
  if (modo && !Object.hasOwn(MODOS_MUSE, modo)) throw new Error('«modo» es ' + Object.keys(MODOS_MUSE).join(', ') + '.');
  if (MODOS_CON_VIDEO.includes(modo) && !hayVideo) throw new Error(`El modo ${modo} necesita un video en «videos» o un «continuar_tarea».`);
  if (continuar && !MODOS_CON_VIDEO.includes(modo)) throw new Error('«continuar_tarea» solo sirve con video_guia, editar o extender.');
  if (modo === 'referencia' && !(fotos.length + videos.length + audios.length)) throw new Error('El modo referencia necesita al menos una imagen, un video o un audio.');
  if (['primer_cuadro', 'primer_ultimo', 'mixto'].includes(modo)) {
    if (videos.length) throw new Error(`El modo ${modo} no usa videos. Con un video de guía usa video_guia.`);
    if (modo === 'primer_cuadro' && fotos.length !== 1) throw new Error('El modo primer_cuadro usa exactamente 1 imagen.');
    if (modo === 'primer_ultimo' && fotos.length < 2) throw new Error('El modo primer_ultimo necesita 2 imágenes: la que abre y la que cierra.');
    if (modo === 'mixto' && !fotos.length) throw new Error('El modo mixto necesita al menos una imagen.');
  }
  const duracion = a.duracion == null ? 10 : a.duracion === 'auto' ? 'auto' : Math.round(Number(a.duracion));
  if (duracion !== 'auto' && !(duracion >= 4 && duracion <= 30)) throw new Error('«duracion» va de 4 a 30 segundos, o «auto».');
  const formato = a.formato || '9:16';
  if (!FORMATOS_MUSE.includes(formato)) throw new Error('«formato» no válido: ' + FORMATOS_MUSE.join(', ') + '.');
  const cuerpo = { model: 'muse-video-2-ext', prompt, duration: duracion, resolution: '720p', aspect_ratio: formato };
  if (fotos.length) cuerpo.image_urls = fotos;
  if (videos.length) cuerpo.video_urls = videos;
  if (audios.length) cuerpo.audio_urls = audios;
  if (continuar) cuerpo.extend_from_task_id = continuar;
  if (modo && MODOS_MUSE[modo]) cuerpo.generation_type = MODOS_MUSE[modo];
  if (a.sin_sonido === true) cuerpo.generate_audio = false;
  if (a.negativo) cuerpo.negative_prompt = String(a.negativo).slice(0, 1000);
  return cuerpo;
}

/* ---------- Subir un archivo local a APIMART con un boleto de un solo uso ----------
 * El boleto evita enseñar la CLAVE del conector y la llave de APIMART. El archivo no se guarda aquí: pasa directo a APIMART (3 días). */
const TIPOS_SUBIDA = { 'video/mp4': ['videos', 'mp4'], 'video/quicktime': ['videos', 'mov'], 'video/webm': ['videos', 'webm'], 'image/jpeg': ['images', 'jpg'], 'image/png': ['images', 'png'], 'image/webp': ['images', 'webp'] };
const MAX_SUBIDA = 40 * 1048576;
async function crearBoleto(env) {
  const boleto = crypto.randomUUID();
  await env.DATOS.put('subida:' + boleto, '1', { expirationTtl: 900 });
  return boleto;
}
async function recibirSubida(request, env, boleto) {
  if (!/^[0-9a-f-]{36}$/.test(boleto) || !(await env.DATOS.get('subida:' + boleto))) return json({ error: 'Enlace de subida vencido o ya usado. Pide otro.' }, 404);
  const tipo = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  const destino = Object.hasOwn(TIPOS_SUBIDA, tipo) ? TIPOS_SUBIDA[tipo] : null;
  if (!destino) return json({ error: 'Manda el content-type del archivo: ' + Object.keys(TIPOS_SUBIDA).join(', ') + '.' }, 415);
  if (Number(request.headers.get('content-length') || 0) > MAX_SUBIDA) return json({ error: 'El archivo pasa de 40 MB.' }, 413);
  if (!env.APIMART_API_KEY) return json({ error: 'Falta el secreto APIMART_API_KEY en el Worker.' }, 501);
  await env.DATOS.delete('subida:' + boleto);
  const datos = await request.arrayBuffer();
  if (!datos.byteLength || datos.byteLength > MAX_SUBIDA) return json({ error: 'El archivo está vacío o pasa de 40 MB.' }, 413);
  const f = new FormData(); f.append('file', new Blob([datos], { type: tipo }), 'referencia.' + destino[1]);
  const r = await fetch(`${APIMART}/v1/uploads/${destino[0]}?retention_days=3`, { method: 'POST', headers: { authorization: 'Bearer ' + env.APIMART_API_KEY }, body: f });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j?.url) return json({ error: `APIMART respondió ${r.status}: ${String(j?.error?.message || 'sin detalle').slice(0, 300)}` }, 502);
  return json({ url: j.url, bytes: j.bytes ?? datos.byteLength, vence: j.expires_at ? new Date(j.expires_at * 1000).toISOString() : null });
}

async function apimart(env, metodo, ruta, cuerpo) {
  if (!env.APIMART_API_KEY) throw new Error('Falta el secreto APIMART_API_KEY en el Worker. Se agrega con: wrangler secret put APIMART_API_KEY');
  const r = await fetch(APIMART + ruta, { method: metodo, headers: { authorization: 'Bearer ' + env.APIMART_API_KEY, 'content-type': 'application/json', ...(metodo === 'POST' ? { 'idempotency-key': crypto.randomUUID() } : {}) }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch { /* texto plano */ }
  if (!r.ok) throw new Error(`APIMART respondió ${r.status}: ${(j?.error?.message || j?.message || t).toString().slice(0, 300)}`);
  return j;
}
/** Manda la edición. Devuelve el task_id con el que se consulta el resultado. */
async function enviarEdicion(env, cuerpo) {
  const j = await apimart(env, 'POST', '/v1/videos/generations', cuerpo);
  const tarea = j?.data?.[0]?.task_id;
  if (!tarea) throw new Error('APIMART no devolvió task_id: ' + JSON.stringify(j).slice(0, 200));
  return tarea;
}
/** Estado normalizado de una tarea: {estado: 'en_proceso'|'listo'|'fallo', url?, error?} */
async function consultarTarea(env, tarea) {
  if (!/^[A-Za-z0-9_-]{4,120}$/.test(String(tarea))) throw new Error('«task_id» no válido.');
  const t = (await apimart(env, 'GET', '/v1/tasks/' + tarea))?.data || {};
  if (t.status === 'completed') {
    const u = t.result?.videos?.[0]?.url; const url = Array.isArray(u) ? u[0] : u;
    return url ? { estado: 'listo', url, segundos: t.result.videos[0].seconds ?? null, costo_usd: t.cost ?? null, creditos: t.credits_cost ?? null, nota: 'El enlace dura 72 horas: bájalo o cópialo antes.' } : { estado: 'fallo', error: 'Terminó pero no trae enlace de video.' };
  }
  if (t.status === 'failed') return { estado: 'fallo', error: t.error?.message || 'APIMART marcó la tarea como fallida.' };
  return { estado: 'en_proceso', estado_apimart: t.status || 'desconocido', progreso: t.progress ?? null };
}

/* ---------- IA (Workers AI) ---------- */
const MODELO_VISION = '@cf/mistralai/mistral-small-3.1-24b-instruct';
const MODELO_TEXTO = '@cf/qwen/qwen3.8-27b';
const MODELO_VOZ = '@cf/openai/whisper-large-v3-turbo';
function sacarJSON(t) {
  const s = String(t || ''), i = s.indexOf('{'), j = s.lastIndexOf('}');
  if (i < 0 || j <= i) return null;
  try { return JSON.parse(s.slice(i, j + 1)); } catch { return null; }
}
const respuestaIA = (r) => r?.response ?? r?.choices?.[0]?.message?.content ?? '';
async function leerCuadro(env, dataUrl) {
  const pedido = 'Lee TODOS los textos superpuestos (rótulos, subtítulos, burbujas de comentario) en este cuadro de un video vertical. '
    + 'Copia el texto exacto, con emojis si los hay. Ignora logos y textos de la interfaz de la app. '
    + 'Responde SOLO JSON: {"textos":[{"texto":"","y":0,"tipo":"texto"}]} donde y es la altura del centro del texto en % (0 arriba, 100 abajo) '
    + 'y tipo es "comentario" si está dentro de una burbuja blanca de comentario, si no "texto". Si no hay textos: {"textos":[]}.';
  const r = await env.IA.run(MODELO_VISION, { messages: [{ role: 'user', content: [{ type: 'text', text: pedido }, { type: 'image_url', image_url: { url: dataUrl } }] }], max_tokens: 500 });
  const j = sacarJSON(respuestaIA(r)) || { textos: [] };
  return (Array.isArray(j.textos) ? j.textos : []).filter((x) => x && typeof x.texto === 'string' && x.texto.trim())
    .slice(0, 8).map((x) => ({ texto: x.texto.trim().slice(0, 300), y: num(x.y, 35, 0, 100), tipo: x.tipo === 'comentario' ? 'comentario' : 'texto' }));
}
const palabras = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2);
function coincidencia(letra, oida) {
  const a = new Set(palabras(letra)), b = palabras(oida);
  if (!b.length || !a.size) return 0;
  return b.filter((w) => a.has(w)).length / b.length;
}
async function lrclib(params) {
  const r = await fetch('https://lrclib.net/api/search?' + new URLSearchParams(params), { headers: { 'user-agent': 'editor-videos (https://github.com/sanmiguelyt955/claude)' } });
  return r.ok ? r.json() : [];
}
async function porHuella(env, audioB64) {
  // Opcional: solo si Sanmi guarda una clave de AudD (secreto AUDD). Reconoce también canciones sin letra.
  if (!env.AUDD) return null;
  const f = new FormData(); f.append('api_token', env.AUDD); f.append('audio', audioB64);
  const r = await fetch('https://api.audd.io/', { method: 'POST', body: f }).then((x) => x.json()).catch(() => null);
  const x = r?.result; return x?.title ? { titulo: x.title, artista: x.artist || '', coincidencia: 100, verificada: true, fuente: 'huella (AudD)' } : null;
}
async function detectarCancion(env, audioB64) {
  const huella = await porHuella(env, audioB64);
  if (huella) return { letra: '', idioma: '', candidatos: [huella] };
  const voz = await env.IA.run(MODELO_VOZ, { audio: audioB64 });
  const letra = String(voz?.text || '').trim(), idioma = voz?.transcription_info?.language || '';
  if (palabras(letra).length < 4) return { letra, idioma, candidatos: [], aviso: 'No se entiende letra en este pedazo (puede ser instrumental). Prueba con otro tramo donde se cante.' };
  const r = await env.IA.run(MODELO_TEXTO, { messages: [
    { role: 'system', content: 'Eres experto en música de todo el mundo y en canciones virales de TikTok. Responde SOLO JSON: {"candidatos":[{"titulo":"","artista":""}]} con hasta 5 canciones cuya letra contenga el fragmento, la más probable primero. Si no sabes, {"candidatos":[]}.' },
    { role: 'user', content: 'Fragmento de letra (transcrito automáticamente, puede tener errores): ' + letra.slice(0, 600) },
  ], max_tokens: 400 });
  const ideas = (sacarJSON(respuestaIA(r))?.candidatos || []).filter((c) => c?.titulo).slice(0, 5);
  const salida = [];
  for (const c of ideas) {
    const xs = await lrclib({ track_name: c.titulo, artist_name: c.artista || '' }).catch(() => []);
    const mejor = xs.map((x) => ({ x, p: coincidencia(x.plainLyrics, letra) })).sort((u, v) => v.p - u.p)[0];
    salida.push({ titulo: mejor?.x?.trackName || c.titulo, artista: mejor?.x?.artistName || c.artista || '', coincidencia: Math.round((mejor?.p || 0) * 100), verificada: (mejor?.p || 0) >= 0.5 });
  }
  if (!salida.some((c) => c.verificada)) {
    // segundo intento: buscar en lrclib por las palabras oídas
    const xs = await lrclib({ q: palabras(letra).slice(0, 8).join(' ') }).catch(() => []);
    for (const x of xs.slice(0, 10)) {
      const p = coincidencia(x.plainLyrics, letra);
      if (p >= 0.5) salida.push({ titulo: x.trackName, artista: x.artistName, coincidencia: Math.round(p * 100), verificada: true });
    }
  }
  salida.sort((u, v) => (v.verificada - u.verificada) || (v.coincidencia - u.coincidencia));
  return { letra, idioma, candidatos: salida.slice(0, 6) };
}

/** Subtítulos: Whisper da las frases con su tiempo. Se parten en trozos cortos (máx. ~5 palabras), como los de TikTok. */
async function subtitular(env, audioB64, idioma) {
  const pedido = { audio: audioB64, task: 'transcribe', vad_filter: true };
  if (/^[a-z]{2}$/.test(idioma || '')) pedido.language = idioma;
  const r = await env.IA.run(MODELO_VOZ, pedido);
  const out = [];
  for (const sg of r.segments || []) {
    const texto = String(sg.text || '').trim(); if (!texto) continue;
    const palabras = (sg.words || []).filter((w) => String(w.word || '').trim());
    if (palabras.length > 6) {
      for (let i = 0; i < palabras.length; i += 5) {
        const g = palabras.slice(i, i + 5);
        out.push({ inicio: +g[0].start.toFixed(2), fin: +g[g.length - 1].end.toFixed(2), texto: g.map((w) => String(w.word).trim()).join(' ') });
      }
    } else out.push({ inicio: +(+sg.start).toFixed(2), fin: +(+sg.end).toFixed(2), texto });
  }
  if (!out.length && String(r.text || '').trim()) out.push({ inicio: 0, fin: 0, texto: String(r.text).trim() });
  return { texto: String(r.text || '').trim(), idioma: r.transcription_info?.language || idioma || '', segmentos: out };
}

/* ---------- buscador de audio: metadatos con respaldo (YouTube Data API v3 → Deezer → iTunes) ---------- */
const AGENTE = { 'user-agent': 'editor-videos (https://github.com/sanmiguelyt955/claude)' };
const ESPERA_MS = 8000;
const deHtml = (t) => String(t || '').replace(/&(#\d+|#x[0-9a-f]+|amp|lt|gt|quot|apos);/gi, (m, c) => {
  const k = c.toLowerCase(); if (k[0] === '#') return String.fromCodePoint(k[1] === 'x' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10));
  return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[k];
});
/** «PT1H2M3S» → 3723 segundos (duración ISO 8601 de YouTube). */
function isoASegundos(d) {
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(String(d || ''));
  return m && d !== 'P0D' ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : null;
}
async function pedirJSON(u, extra = {}) {
  const r = await fetch(u, { headers: AGENTE, signal: AbortSignal.timeout(ESPERA_MS), ...extra });
  if (!r.ok) { const e = new Error(`respondió ${r.status}`); e.status = r.status; throw e; }
  return r.json();
}
async function buscarYouTubeAPI(clave, q, n) {
  const api = 'https://www.googleapis.com/youtube/v3/';
  let d;
  try { d = await pedirJSON(api + 'search?' + new URLSearchParams({ part: 'snippet', type: 'video', maxResults: String(n), q, key: clave })); }
  catch (e) { throw new Error(e.status === 403 ? 'cuota diaria agotada o clave sin permiso (403)' : e.status === 400 ? 'clave no válida (400)' : e.message); }
  const items = (d.items || []).filter((i) => i.id?.videoId); if (!items.length) return [];
  // La búsqueda no trae la duración: una segunda llamada (1 unidad de cuota) la pide para todos a la vez.
  const v = await pedirJSON(api + 'videos?' + new URLSearchParams({ part: 'contentDetails', id: items.map((i) => i.id.videoId).join(','), key: clave })).catch(() => ({ items: [] }));
  const dur = Object.fromEntries((v.items || []).map((x) => [x.id, isoASegundos(x.contentDetails?.duration)]));
  return items.map((i) => {
    const id = i.id.videoId, s = i.snippet || {}, t = s.thumbnails || {};
    return { id: 'yt:' + id, titulo: deHtml(s.title), canal: deHtml(s.channelTitle), dur: dur[id] ?? null,
      miniatura: (t.high || t.medium || t.default || {}).url || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      fuente: 'YouTube', url: `https://www.youtube.com/watch?v=${id}`, oir: null };
  });
}
async function buscarDeezer(q, n) {
  const d = await pedirJSON('https://api.deezer.com/search?' + new URLSearchParams({ q, limit: String(n) }));
  if (d.error) throw new Error(d.error.message || 'error de Deezer');
  return (d.data || []).filter((x) => x.readable !== false).map((x) => ({
    id: 'dz:' + x.id, titulo: x.title, canal: x.artist?.name || '', dur: x.duration || null,
    miniatura: x.album?.cover_medium || x.album?.cover || x.artist?.picture_medium || null,
    fuente: 'Deezer', url: null, oir: x.preview || null, // la vista previa dura 30 s: solo para escuchar, no se guarda
  }));
}
async function buscarITunes(q, n) {
  const d = await pedirJSON('https://itunes.apple.com/search?' + new URLSearchParams({ term: q, media: 'music', entity: 'song', limit: String(n) }));
  return (d.results || []).filter((x) => x.trackName).map((x) => ({
    id: 'it:' + x.trackId, titulo: x.trackName, canal: x.artistName || '', dur: x.trackTimeMillis ? Math.round(x.trackTimeMillis / 1000) : null,
    miniatura: x.artworkUrl100 ? x.artworkUrl100.replace(/\/\d+x\d+bb\./, '/300x300bb.') : null,
    fuente: 'iTunes', url: null, oir: x.previewUrl || null,
  }));
}
/** Prueba cada fuente en orden y devuelve la primera que da resultados. Nunca lanza error: lo que falló va en «avisos». */
async function buscarAudio(env, q, n) {
  const fuentes = [];
  if (env.YT_API_KEY) fuentes.push(['YouTube', () => buscarYouTubeAPI(env.YT_API_KEY, q, n)]);
  fuentes.push(['Deezer', () => buscarDeezer(q, n)], ['iTunes', () => buscarITunes(q, n)]);
  const avisos = [];
  for (const [nombre, buscar] of fuentes) {
    try {
      const xs = (await buscar()).filter((x) => x.titulo).slice(0, n);
      if (xs.length) return { origen: nombre, resultados: xs, avisos };
      avisos.push(`${nombre}: sin resultados`);
    } catch (e) { avisos.push(`${nombre}: ${String(e.message || e).slice(0, 160)}`); }
  }
  return { origen: null, resultados: [], avisos };
}
/** Caché de 6 h en Cloudflare (la llave no lleva la CLAVE). */
async function buscarConCache(env, q, n, ctx) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const llave = new Request(`https://cache.editor-videos.invalid/buscar?${new URLSearchParams({ q: q.toLowerCase(), n: String(n), yt: env.YT_API_KEY ? '1' : '0' })}`);
  if (cache) { const g = await cache.match(llave).catch(() => null); if (g) return g.json(); }
  const res = await buscarAudio(env, q, n);
  if (cache && res.resultados.length) {
    const guardar = cache.put(llave, new Response(JSON.stringify(res), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=21600' } })).catch(() => {});
    if (ctx?.waitUntil) ctx.waitUntil(guardar); else await guardar;
  }
  return res;
}

async function llamar(env, id, nombre, a, origen = '') {
  const d = await leerDatos(env);
  const buscar = () => { const m = d.moldes.find((x) => x.id === a.id); if (!m) throw new Error(`No existe el molde «${a.id}». Usa listar_moldes.`); return m; };
  switch (nombre) {
    case 'listar_moldes':
      return ok(id, d.moldes.length ? d.moldes.map((m) => ({ id: m.id, nombre: m.name, duracion: m.dur, textos: m.texts.map((t) => `${t.start}-${t.end}s: ${t.text}`) })) : 'No hay moldes todavía. Se suben cuando la app sincroniza por primera vez.');
    case 'leer_molde': return ok(id, buscar());
    case 'crear_molde': {
      const m = limpiarMolde({ ...a, id: undefined });
      d.moldes.push(m); await guardarDatos(env, d);
      return ok(id, `Molde creado: «${m.name}» (id ${m.id}). Toca «Sincronizar ahora» en la app para verlo.`);
    }
    case 'guardar_molde': {
      const p = buscar(), m = limpiarMolde(a, p);
      d.moldes = d.moldes.map((x) => (x.id === m.id ? m : x)); await guardarDatos(env, d);
      return ok(id, `Molde «${m.name}» actualizado.`);
    }
    case 'anadir_capa': {
      const p = buscar(), m = limpiarMolde({ texts: [...p.texts, a.capa] }, p);
      d.moldes = d.moldes.map((x) => (x.id === m.id ? m : x)); await guardarDatos(env, d);
      return ok(id, `Capa añadida. El molde tiene ${m.texts.length} capas.`);
    }
    case 'borrar_molde': {
      buscar(); d.moldes = d.moldes.filter((x) => x.id !== a.id); d.borrados[a.id] = ahora(); await guardarDatos(env, d);
      return ok(id, 'Molde borrado.');
    }
    case 'listar_textos': return ok(id, d.textos.map((t) => t.texto));
    case 'listar_publicaciones': {
      const xs = d.publicaciones.slice().sort((u, v) => (v.fecha || '').localeCompare(u.fecha || ''));
      return ok(id, xs.length ? xs.map(({ id: pid, nombre: n, fecha, red, estado, caption, url: u, vistas, likes, comentarios, compartidos, combo }) => ({ id: pid, video: n, fecha, red, estado, caption, url: u, vistas, likes, comentarios, compartidos, combo })) : 'Aún no hay videos exportados ni publicaciones.');
    }
    case 'guardar_publicacion': {
      const p = d.publicaciones.find((x) => x.id === a.id); if (!p) throw new Error(`No existe la publicación «${a.id}». Usa listar_publicaciones.`);
      for (const k of ['vistas', 'likes', 'comentarios', 'compartidos']) if (a[k] != null) p[k] = num(a[k], 0, 0, 1e12);
      if (typeof a.url === 'string') p.url = a.url.slice(0, 500);
      if (['plan', 'publicado'].includes(a.estado)) p.estado = a.estado;
      if (typeof a.fecha === 'string' && !Number.isNaN(Date.parse(a.fecha))) p.fecha = new Date(a.fecha).toISOString();
      if (typeof a.caption === 'string') p.caption = a.caption.slice(0, 2200);
      if (['tiktok', 'instagram', 'youtube', 'facebook'].includes(a.red)) p.red = a.red;
      p.actualizado = ahora(); await guardarDatos(env, d);
      return ok(id, 'Publicación actualizada. Sanmi verá los números en Publicar → Estadísticas al sincronizar.');
    }
    case 'guardar_texto': {
      const texto = String(a.texto || '').trim().slice(0, 500); if (!texto) throw new Error('Falta «texto».');
      const tid = 't:' + texto; d.textos = d.textos.filter((t) => t.id !== tid); d.textos.push({ id: tid, texto, actualizado: ahora() });
      delete d.borrados[tid]; await guardarDatos(env, d);
      return ok(id, 'Texto guardado en la biblioteca.');
    }
    case 'apimart_editar_video': {
      const cuerpo = armarPedidoEdicion(a), precio = precioEdicion(cuerpo);
      if (a.confirmo_gasto !== true) return ok(id, { generado: false, precio_estimado_usd: precio, resolucion: cuerpo.resolution, segundos: cuerpo.duration || 'todo el video (se estima con 10 s)', aviso: 'No se generó nada. Pide el «sí» de Sanmi y vuelve a llamar con confirmo_gasto: true.', pedido: cuerpo });
      const tarea = await enviarEdicion(env, cuerpo);
      return ok(id, { generado: true, task_id: tarea, precio_estimado_usd: precio, siguiente: 'Espera unos 4–5 minutos y consulta con apimart_ver_tarea.' });
    }
    case 'apimart_video_referencias': {
      const cuerpo = armarPedidoMuse(a);
      const resumen = { modelo: 'Muse Video 2', segundos: cuerpo.duration, formato: cuerpo.aspect_ratio, imagenes: (cuerpo.image_urls || []).length, videos: (cuerpo.video_urls || []).length, audios: (cuerpo.audio_urls || []).length, modo: Object.keys(MODOS_MUSE).find((k) => MODOS_MUSE[k] && MODOS_MUSE[k] === cuerpo.generation_type) || a.modo || 'solo texto' };
      if (a.confirmo_gasto !== true) return ok(id, { generado: false, ...resumen, aviso: 'No se generó nada. El precio por segundo lo muestra APIMART (con video de guía puede cobrar también sus segundos); pide el «sí» de Sanmi y vuelve a llamar con confirmo_gasto: true.', pedido: cuerpo });
      const tarea = await enviarEdicion(env, cuerpo);
      return ok(id, { generado: true, task_id: tarea, ...resumen, siguiente: 'Consulta con apimart_ver_tarea cada 30 s o más. El enlace del video caduca: bájalo en cuanto esté listo.' });
    }
    case 'apimart_ver_tarea': return ok(id, await consultarTarea(env, a.task_id));
    case 'apimart_preparar_subida': return ok(id, { enlace: `${origen}/subir/${await crearBoleto(env)}`, vale: 'un solo uso, 15 minutos', como: 'curl -T archivo.mp4 -H "content-type: video/mp4" "<enlace>"' });
    case 'borrar_texto': {
      const tid = 't:' + String(a.texto || '').trim(); d.textos = d.textos.filter((t) => t.id !== tid); d.borrados[tid] = ahora(); await guardarDatos(env, d);
      return ok(id, 'Texto quitado.');
    }
  }
  return err(id, `Herramienta desconocida: ${nombre}`, -32601);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, PUT, POST, OPTIONS', 'access-control-allow-headers': 'content-type, authorization, mcp-protocol-version, mcp-session-id', 'access-control-max-age': '86400' } });
    if (request.method === 'GET' && url.pathname === '/') return json({ servicio: 'editor-videos', estado: 'ok' });
    if (!env.CLAVE) return new Response('No encontrado', { status: 404 });
    const base = `/${env.CLAVE}`;

    if (url.pathname.startsWith('/subir/') && request.method === 'PUT') return recibirSubida(request, env, url.pathname.slice(7));

    if (url.pathname === `${base}/api/datos`) {
      if (request.method === 'GET') return json(await leerDatos(env));
      if (request.method === 'PUT') {
        let b; try { b = await request.json(); } catch { return json({ error: 'JSON no válido' }, 400); }
        if (JSON.stringify(b).length > 2_000_000) return json({ error: 'Demasiado grande' }, 413);
        return json(await guardarDatos(env, fusionar(await leerDatos(env), b)));
      }
      return json({ error: 'Usa GET o PUT' }, 405);
    }

    if (url.pathname === `${base}/api/ocr` && request.method === 'POST') {
      if (!env.IA) return json({ error: 'Falta la IA en el conector.' }, 501);
      let b; try { b = await request.json(); } catch { return json({ error: 'JSON no válido' }, 400); }
      const imgs = (Array.isArray(b?.imagenes) ? b.imagenes : []).filter((x) => typeof x === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(x) && x.length < 700_000).slice(0, 12);
      if (!imgs.length) return json({ error: 'Manda de 1 a 12 imágenes (data URL, menos de 500 KB cada una).' }, 400);
      const salida = [];
      for (const im of imgs) { try { salida.push(await leerCuadro(env, im)); } catch (e) { salida.push({ error: String(e.message || e).slice(0, 200) }); } }
      return json({ cuadros: salida });
    }
    if (url.pathname === `${base}/api/detectar` && request.method === 'POST') {
      if (!env.IA) return json({ error: 'Falta la IA en el conector.' }, 501);
      let b; try { b = await request.json(); } catch { return json({ error: 'JSON no válido' }, 400); }
      const audio = typeof b?.audio === 'string' ? b.audio : '';
      if (audio.length < 2000 || audio.length > 5_500_000 || !/^[A-Za-z0-9+/=]+$/.test(audio.slice(0, 200))) return json({ error: 'Manda {audio: WAV en base64} de 5 a 30 segundos (máx. 4 MB).' }, 400);
      try { return json(await detectarCancion(env, audio)); } catch (e) { return json({ error: 'No se pudo: ' + String(e.message || e).slice(0, 200) }, 502); }
    }

    if (url.pathname === `${base}/api/subtitulos` && request.method === 'POST') {
      if (!env.IA) return json({ error: 'Falta la IA en el conector.' }, 501);
      let b; try { b = await request.json(); } catch { return json({ error: 'JSON no válido' }, 400); }
      const audio = String(b.audio || '');
      if (audio.length < 2000 || audio.length > 5_500_000 || !/^[A-Za-z0-9+/=]+$/.test(audio.slice(0, 200))) return json({ error: 'Manda {audio: WAV en base64} de hasta 30 segundos (máx. 4 MB).' }, 400);
      try { return json(await subtitular(env, audio, b.idioma)); } catch (e) { return json({ error: 'No se pudo: ' + String(e.message || e).slice(0, 200) }, 502); }
    }
    if (url.pathname === `${base}/api/buscar` && request.method === 'GET') {
      const q = (url.searchParams.get('q') || '').trim(), n = num(url.searchParams.get('n') ?? undefined, 12, 1, 25); // sin «n», 12 (Number(null) sería 0)
      if (!q || q.length > 120) return json({ error: 'Escribe qué buscar (hasta 120 letras).' }, 400);
      return json(await buscarConCache(env, q, n, ctx));
    }
    if (url.pathname !== `${base}/mcp`) return new Response('No encontrado', { status: 404 });
    if (request.method !== 'POST') return new Response('Usa POST (MCP por HTTP)', { status: 405 });
    let body; try { body = await request.json(); } catch { return err(null, 'JSON no válido', -32700); }
    const { id, method, params } = body;
    if (method === 'initialize') return json({ jsonrpc: '2.0', id, result: { protocolVersion: '2025-03-26', capabilities: { tools: {} }, serverInfo: { name: 'editor-videos', version: '1.0.0' }, instructions: INSTRUCCIONES } });
    if (method?.startsWith('notifications/')) return new Response(null, { status: 202 });
    if (method === 'ping') return json({ jsonrpc: '2.0', id, result: {} });
    if (method === 'tools/list') return json({ jsonrpc: '2.0', id, result: { tools: [...TOOLS, ...TOOLS_PUB, ...TOOLS_VIDEO] } });
    if (method === 'tools/call') {
      try { return await llamar(env, id, params?.name || '', params?.arguments || {}, url.origin); }
      catch (e) { return json({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: 'Error: ' + e.message }], isError: true } }); }
    }
    return err(id, `Método no soportado: ${method}`, -32601);
  },
};

export { armarPedidoEdicion, armarPedidoMuse, precioEdicion, enviarEdicion, consultarTarea, fusionar, limpiarMolde, coincidencia, sacarJSON, buscarAudio, isoASegundos, deHtml };
