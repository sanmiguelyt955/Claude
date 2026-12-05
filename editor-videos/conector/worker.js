/**
 * Conector «editor-videos»: une la app del celular con Claude (Desktop / claude.ai).
 *
 *  - /{CLAVE}/mcp        → servidor MCP (JSON-RPC por HTTP) para que Claude lea y cree moldes y textos.
 *  - /{CLAVE}/api/datos  → GET devuelve todo; PUT recibe lo del celular, lo fusiona y devuelve el resultado.
 *
 * Datos en KV (binding DATOS, llave "datos"): { moldes: [], textos: [], borrados: { id: fecha } }.
 * La CLAVE es un secreto del Worker (no está en este archivo). Quien no la sepa recibe 404.
 */

const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*' } });
const ok = (id, texto) => json({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: typeof texto === 'string' ? texto : JSON.stringify(texto, null, 2) }] } });
const err = (id, mensaje, codigo = -32603) => json({ jsonrpc: '2.0', id, error: { code: codigo, message: mensaje } });
const ahora = () => Date.now();
const nuevoId = (p) => p + ahora().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- datos ---------- */
async function leerDatos(env) {
  const d = (await env.DATOS.get('datos', 'json')) || {};
  return { moldes: d.moldes || [], textos: d.textos || [], borrados: d.borrados || {} };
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
  return { moldes: unir([...(a.moldes || []), ...(b.moldes || [])]), textos: unir([...(a.textos || []), ...(b.textos || [])]), borrados };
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
  };
}
function limpiarMolde(m, previo = {}) {
  const dur = num(m.dur ?? previo.dur, 15, 1, 180);
  const capas = m.texts ?? previo.texts ?? [];
  if (!Array.isArray(capas)) throw new Error('«texts» debe ser una lista.');
  return {
    id: previo.id || (typeof m.id === 'string' && m.id ? m.id : nuevoId('m')),
    name: String(m.name ?? previo.name ?? 'Molde sin nombre').slice(0, 80),
    dur, fit: (m.fit ?? previo.fit) === 'contain' ? 'contain' : 'cover',
    origVol: num(m.origVol ?? previo.origVol, 0, 0, 100),
    music: { vol: num(m.music?.vol ?? previo.music?.vol, 80, 0, 100), start: num(m.music?.start ?? previo.music?.start, 0, 0, 3600), delay: num(m.music?.delay ?? previo.music?.delay, 0, 0, 60) },
    texts: capas.map((c) => limpiarCapa(c, dur)),
    actualizado: ahora(),
  };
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
      texts: { type: 'array', items: CAPA },
    } },
  },
  {
    name: 'guardar_molde', description: 'Cambia un molde existente. Solo manda los campos que cambian; «texts» reemplaza todas las capas.',
    inputSchema: { type: 'object', required: ['id'], properties: { id: { type: 'string' }, name: { type: 'string' }, dur: { type: 'number' }, fit: { type: 'string', enum: ['cover', 'contain'] }, origVol: { type: 'number' }, music: { type: 'object' }, texts: { type: 'array', items: CAPA } } },
  },
  { name: 'anadir_capa', description: 'Añade un texto o comentario a un molde existente.', inputSchema: { type: 'object', required: ['id', 'capa'], properties: { id: { type: 'string' }, capa: CAPA } } },
  { name: 'borrar_molde', description: 'Borra un molde (también del celular al sincronizar).', inputSchema: { type: 'object', required: ['id'], properties: { id: { type: 'string' } } } },
  { name: 'listar_textos', description: 'Lista la biblioteca de textos guardados.', inputSchema: { type: 'object', properties: {} } },
  { name: 'guardar_texto', description: 'Guarda un texto en la biblioteca de textos (para reutilizarlo en la app).', inputSchema: { type: 'object', required: ['texto'], properties: { texto: { type: 'string' } } } },
  { name: 'borrar_texto', description: 'Quita un texto de la biblioteca.', inputSchema: { type: 'object', required: ['texto'], properties: { texto: { type: 'string' } } } },
];
const INSTRUCCIONES = 'Conector del «Editor de videos» de Sanmi (app web en su iPhone). Aquí se guardan los MOLDES: plantillas de video vertical 720×1280 con textos que aparecen en segundos concretos, el volumen del audio original y el de la canción. En la app, un molde se aplica a uno o muchos clips (pestaña Lote). Los tiempos se reescalan si el clip dura distinto. Usa «||» dentro de un texto para variantes (video 1 usa la primera, video 2 la segunda…). Después de crear o cambiar algo, dile a Sanmi que toque «Sincronizar ahora» en la app (pestaña Moldes → Conexiones).';

async function llamar(env, id, nombre, a) {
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
    case 'guardar_texto': {
      const texto = String(a.texto || '').trim().slice(0, 500); if (!texto) throw new Error('Falta «texto».');
      const tid = 't:' + texto; d.textos = d.textos.filter((t) => t.id !== tid); d.textos.push({ id: tid, texto, actualizado: ahora() });
      delete d.borrados[tid]; await guardarDatos(env, d);
      return ok(id, 'Texto guardado en la biblioteca.');
    }
    case 'borrar_texto': {
      const tid = 't:' + String(a.texto || '').trim(); d.textos = d.textos.filter((t) => t.id !== tid); d.borrados[tid] = ahora(); await guardarDatos(env, d);
      return ok(id, 'Texto quitado.');
    }
  }
  return err(id, `Herramienta desconocida: ${nombre}`, -32601);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET, PUT, POST, OPTIONS', 'access-control-allow-headers': 'content-type, authorization, mcp-protocol-version, mcp-session-id', 'access-control-max-age': '86400' } });
    if (request.method === 'GET' && url.pathname === '/') return json({ servicio: 'editor-videos', estado: 'ok' });
    if (!env.CLAVE) return new Response('No encontrado', { status: 404 });
    const base = `/${env.CLAVE}`;

    if (url.pathname === `${base}/api/datos`) {
      if (request.method === 'GET') return json(await leerDatos(env));
      if (request.method === 'PUT') {
        let b; try { b = await request.json(); } catch { return json({ error: 'JSON no válido' }, 400); }
        if (JSON.stringify(b).length > 2_000_000) return json({ error: 'Demasiado grande' }, 413);
        return json(await guardarDatos(env, fusionar(await leerDatos(env), b)));
      }
      return json({ error: 'Usa GET o PUT' }, 405);
    }

    if (url.pathname !== `${base}/mcp`) return new Response('No encontrado', { status: 404 });
    if (request.method !== 'POST') return new Response('Usa POST (MCP por HTTP)', { status: 405 });
    let body; try { body = await request.json(); } catch { return err(null, 'JSON no válido', -32700); }
    const { id, method, params } = body;
    if (method === 'initialize') return json({ jsonrpc: '2.0', id, result: { protocolVersion: '2025-03-26', capabilities: { tools: {} }, serverInfo: { name: 'editor-videos', version: '1.0.0' }, instructions: INSTRUCCIONES } });
    if (method?.startsWith('notifications/')) return new Response(null, { status: 202 });
    if (method === 'ping') return json({ jsonrpc: '2.0', id, result: {} });
    if (method === 'tools/list') return json({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    if (method === 'tools/call') {
      try { return await llamar(env, id, params?.name || '', params?.arguments || {}); }
      catch (e) { return json({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: 'Error: ' + e.message }], isError: true } }); }
    }
    return err(id, `Método no soportado: ${method}`, -32601);
  },
};

export { fusionar, limpiarMolde };
