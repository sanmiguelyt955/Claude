/* Conector APIMART: genera imágenes y videos. (DropCut es el editor: ahí no se genera.)
 * Muse Video 2: https://docs.apimart.ai/en/api-reference/videos/muse-video-ext/generation.md (revisado el 23 dic 2026)
 * Hasta 20 imágenes, 5 videos (40 MiB y 120 s cada uno) y 5 audios (32 MiB). 4–30 s o «auto», 720p. */
const esHttps = (u) => { try { return new URL(String(u)).protocol === 'https:'; } catch { return false; } };
const MODOS_MUSE = { referencia: 'reference', primer_cuadro: 'first_frame', primer_ultimo: 'first_last', mixto: null, video_guia: 'video_to_video', editar: 'edit', extender: 'extend' };
const MODOS_CON_VIDEO = ['video_guia', 'editar', 'extender'];
const FORMATOS_MUSE = ['9:16', '16:9', '1:1', '4:3', '3:4', '3:2', '2:3', '21:9', 'auto'];
const MAX_DATOS_MUSE = 30 * 1048576;
const esImagen = (u) => esHttps(u) || /^data:image\/(png|jpe?g|webp);base64,/i.test(String(u));
const listaDe = (x) => (Array.isArray(x) ? x : []).map(String);
/** Valida y arma el cuerpo para muse-video-2-ext. Lanza Error con un mensaje claro si algo no cuadra. */
function armarPedidoMuse(a) {
  const prompt = String(a.prompt || '').trim();
  if (!prompt) throw new Error('Falta «prompt»: Muse lo exige aunque haya imágenes o videos.');
  const fotos = listaDe(a.image_urls && a.image_urls.length ? a.image_urls : a.image_url ? [a.image_url] : []), videos = listaDe(a.video_urls), audios = listaDe(a.audio_urls);
  const continuar = a.extend_from_task_id ? String(a.extend_from_task_id) : '';
  if (fotos.length > 20) throw new Error('Muse Video 2 acepta hasta 20 imágenes.');
  if (videos.length > 5) throw new Error('Muse Video 2 acepta hasta 5 videos de guía.');
  if (audios.length > 5) throw new Error('Muse Video 2 acepta hasta 5 audios de guía.');
  if (fotos.some((u) => !esImagen(u))) throw new Error('Cada imagen debe ser un enlace https público o un data URI de PNG, JPG o WebP.');
  if ([...videos, ...audios].some((u) => !esHttps(u))) throw new Error('Cada video o audio debe ser un enlace https público. Para un archivo local usa preparar_subida.');
  const datos = fotos.filter((u) => u.startsWith('data:')).reduce((n, u) => n + Math.floor((u.length - u.indexOf(',') - 1) * 3 / 4), 0);
  if (datos > MAX_DATOS_MUSE) throw new Error('Las imágenes en data URI pasan de 30 MB en total: súbelas con preparar_subida.');
  if (continuar && !/^task_[A-Za-z0-9_-]{1,120}$/.test(continuar)) throw new Error('«extend_from_task_id» no es un task_id válido.');
  if (continuar && videos.length) throw new Error('Usa «video_urls» o «extend_from_task_id», no los dos.');
  const hayVideo = videos.length > 0 || !!continuar;
  const modo = a.modo || (continuar ? 'extender' : videos.length ? 'video_guia' : (fotos.length || audios.length) ? 'referencia' : null);
  if (modo && !Object.hasOwn(MODOS_MUSE, modo)) throw new Error('«modo» es ' + Object.keys(MODOS_MUSE).join(', ') + '.');
  if (MODOS_CON_VIDEO.includes(modo) && !hayVideo) throw new Error(`El modo ${modo} necesita un video en «video_urls» o un «extend_from_task_id».`);
  if (continuar && !MODOS_CON_VIDEO.includes(modo)) throw new Error('«extend_from_task_id» solo sirve con video_guia, editar o extender.');
  if (modo === 'referencia' && !(fotos.length + videos.length + audios.length)) throw new Error('El modo referencia necesita al menos una imagen, un video o un audio.');
  if (['primer_cuadro', 'primer_ultimo', 'mixto'].includes(modo)) {
    if (videos.length) throw new Error(`El modo ${modo} no usa videos. Con un video de guía usa video_guia.`);
    if (modo === 'primer_cuadro' && fotos.length !== 1) throw new Error('El modo primer_cuadro usa exactamente 1 imagen.');
    if (modo === 'primer_ultimo' && fotos.length < 2) throw new Error('El modo primer_ultimo necesita 2 imágenes: la que abre y la que cierra.');
    if (modo === 'mixto' && !fotos.length) throw new Error('El modo mixto necesita al menos una imagen.');
  }
  const duracion = a.duration == null ? 10 : a.duration === 'auto' ? 'auto' : Math.round(Number(a.duration));
  if (duracion !== 'auto' && !(duracion >= 4 && duracion <= 30)) throw new Error('«duration» va de 4 a 30 segundos, o «auto».');
  const formato = a.size || '9:16';
  if (!FORMATOS_MUSE.includes(formato)) throw new Error('«size» no válido: ' + FORMATOS_MUSE.join(', ') + '.');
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

/* ---------- Subida temporal con enlace firmado (15 min): el archivo pasa a APIMART, que lo borra a los 3 días ---------- */
const TIPOS_SUBIDA = { 'video/mp4': ['videos', 'mp4'], 'video/quicktime': ['videos', 'mov'], 'video/webm': ['videos', 'webm'], 'image/jpeg': ['images', 'jpg'], 'image/png': ['images', 'png'], 'image/webp': ['images', 'webp'] };
const MAX_SUBIDA = 40 * 1048576;
async function llaveFirma(env) {
  return crypto.subtle.importKey('raw', new TextEncoder().encode('subida-temporal:' + env.APIMART_API_KEY), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}
const aHex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
async function crearBoleto(env, ahora = Date.now()) {
  const vence = Math.floor(ahora / 1000) + 900;
  return vence + '.' + aHex(await crypto.subtle.sign('HMAC', await llaveFirma(env), new TextEncoder().encode(String(vence))));
}
async function boletoValido(env, boleto, ahora = Date.now()) {
  const m = /^(\d{10})\.([0-9a-f]{64})$/.exec(boleto);
  if (!m || Number(m[1]) < ahora / 1000) return false;
  const firma = Uint8Array.from(m[2].match(/../g), (h) => parseInt(h, 16));
  return crypto.subtle.verify('HMAC', await llaveFirma(env), firma, new TextEncoder().encode(m[1]));
}
async function recibirSubida(request, env, boleto) {
  const resp = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json' } });
  if (!env.APIMART_API_KEY || !(await boletoValido(env, boleto))) return resp({ error: 'Enlace de subida vencido o no válido. Pide otro.' }, 404);
  const tipo = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!Object.hasOwn(TIPOS_SUBIDA, tipo)) return resp({ error: 'Manda el content-type del archivo: ' + Object.keys(TIPOS_SUBIDA).join(', ') + '.' }, 415);
  if (Number(request.headers.get('content-length') || 0) > MAX_SUBIDA) return resp({ error: 'El archivo pasa de 40 MB.' }, 413);
  const datos = await request.arrayBuffer();
  if (!datos.byteLength || datos.byteLength > MAX_SUBIDA) return resp({ error: 'El archivo está vacío o pasa de 40 MB.' }, 413);
  const [ruta, ext] = TIPOS_SUBIDA[tipo];
  const f = new FormData(); f.append('file', new Blob([datos], { type: tipo }), 'referencia.' + ext);
  const r = await fetch(`https://api.apimart.ai/v1/uploads/${ruta}?retention_days=3`, { method: 'POST', headers: { Authorization: 'Bearer ' + env.APIMART_API_KEY }, body: f });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j?.url) return resp({ error: `APIMART respondió ${r.status}: ${String(j?.error?.message || 'sin detalle').slice(0, 300)}` }, 502);
  return resp({ url: j.url, bytes: j.bytes ?? datos.byteLength, vence: j.expires_at ? new Date(j.expires_at * 1000).toISOString() : null });
}

export default {
  async fetch(request, env, ctx) {
    const headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Content-Type": "application/json"
    };
    const url = new URL(request.url);

    const EXT = {
      "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif",
      "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm"
    };
    const publicUrl = (key) => `${(env.PUBLIC_URL || "").replace(/\/$/, "")}/${key}`;
    const makeKey = (ext) => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const textResult = (id, data) =>
      new Response(
        JSON.stringify({
          jsonrpc: "2.0",
          id,
          result: { content: [{ type: "text", text: typeof data === "string" ? data : JSON.stringify(data, null, 2) }] }
        }),
        { headers }
      );

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    // Subida temporal para Claude (enlace firmado que da preparar_subida)
    if (request.method === "PUT" && url.pathname.startsWith("/subir-temporal/")) {
      return recibirSubida(request, env, url.pathname.slice("/subir-temporal/".length));
    }

    // Página para subir archivos desde el celular o la computadora
    if (request.method === "GET" && url.pathname === "/subir") {
      const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Subir archivos</title>
<style>body{font-family:sans-serif;max-width:480px;margin:24px auto;padding:0 16px}input,button{width:100%;padding:12px;margin:8px 0;font-size:16px;box-sizing:border-box}a{word-break:break-all}</style></head><body>
<h2>Subir imágenes o videos</h2>
<input id="pw" type="password" placeholder="Contraseña">
<input id="f" type="file" multiple accept="image/*,video/*">
<button id="b">Subir</button><div id="out"></div>
<script>
document.getElementById("b").onclick=async function(){
 var out=document.getElementById("out");var files=document.getElementById("f").files;
 if(!files.length){out.textContent="Elige al menos un archivo";return;}
 var fd=new FormData();fd.append("password",document.getElementById("pw").value);
 for(var i=0;i<files.length;i++){fd.append("files",files[i]);}
 out.textContent="Subiendo...";
 try{var r=await fetch("/upload",{method:"POST",body:fd});var d=await r.json();
 if(!r.ok){out.textContent=d.error||"Error";return;}
 out.innerHTML=d.urls.map(function(u){return "<p><a href='"+u+"' target='_blank'>"+u+"</a></p>";}).join("");}
 catch(e){out.textContent="Error: "+e.message;}
};
</script></body></html>`;
      return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    }

    // Recibe los archivos de la página /subir
    if (request.method === "POST" && url.pathname === "/upload") {
      try {
        if (!env.BUCKET || !env.PUBLIC_URL) {
          return new Response(JSON.stringify({ error: "Falta configurar BUCKET o PUBLIC_URL" }), { status: 500, headers });
        }
        const form = await request.formData();
        if (env.UPLOAD_PASSWORD && form.get("password") !== env.UPLOAD_PASSWORD) {
          return new Response(JSON.stringify({ error: "Contraseña incorrecta" }), { status: 401, headers });
        }
        const urls = [];
        for (const file of form.getAll("files")) {
          if (typeof file === "string") continue;
          const ext = EXT[file.type] || (file.name.split(".").pop() || "bin").toLowerCase();
          const key = makeKey(ext);
          await env.BUCKET.put(key, file.stream(), { httpMetadata: { contentType: file.type || "application/octet-stream" } });
          urls.push(publicUrl(key));
        }
        return new Response(JSON.stringify({ urls }), { status: 200, headers });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), { status: 500, headers });
      }
    }

    if (request.method === "GET") {
      return new Response(
        JSON.stringify({ status: "online", message: "Servidor MCP APIMart activo con soporte de imagen, video y archivos" }),
        { status: 200, headers }
      );
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Método no permitido" }), { status: 405, headers });
    }

    try {
      const body = await request.json();
      const { method, params, id } = body;

      if (method === "initialize") {
        return new Response(
          JSON.stringify({
            jsonrpc: "2.0",
            id,
            result: {
              protocolVersion: "2024-11-05",
              capabilities: { tools: {} },
              serverInfo: { name: "apimart-mcp", version: "1.5.0" }
            }
          }),
          { headers }
        );
      }

      if (method === "notifications/initialized") {
        return new Response(null, { status: 204, headers });
      }

      if (method === "tools/list") {
        return new Response(
          JSON.stringify({
            jsonrpc: "2.0",
            id,
            result: {
              tools: [
                {
                  name: "crear_imagen",
                  description: "Genera una imagen con APIMart. Por defecto usa gpt-image-2.6-ext a 1K (precio fijo 0.085 créditos). Elige la variante con 'version': flare (rápida, borradores) o sunburst (detalle, logos, producto). Acepta imágenes de referencia y relación de aspecto.",
                  inputSchema: {
                    type: "object",
                    properties: {
                      prompt: { type: "string", description: "Descripción de la imagen" },
                      model: { type: "string", description: "Modelo. Usa gpt-image-2.6-ext (precio fijo). NO uses gpt-image-2.6-sunburst ni gpt-image-2.6-flare: se cobran por tokens y salen unas 5 veces más caros.", default: "gpt-image-2.6-ext" },
                      version: { type: "string", enum: ["flare", "sunburst"], description: "Solo para modelos -ext de 2.5/2.6: flare (rápida) o sunburst (detalle). Mismo precio a 1K." },
                      resolution: { type: "string", enum: ["1K", "2K", "4K"], description: "Resolución. Usa 1K (0.085 créditos); 2K y 4K cuestan mucho más.", default: "1K" },
                      size: { type: "string", description: "Relación de aspecto, ej. 9:16 o 1:1" },
                      image_urls: { type: "array", items: { type: "string" }, description: "URLs públicas de imágenes de referencia" }
                    },
                    required: ["prompt"]
                  }
                },
                {
                  name: "crear_video",
                  description: "Genera video con APIMart. Por defecto usa Muse Video 2 (muse-video-2-ext): crea desde texto o fotos, REPLICA un viral usando el video original como guía (modo video_guia, con las fotos del producto en image_urls), edita un video o lo extiende. En el prompt nombra cada archivo por tipo y orden: @Image1, @Video1, @Audio1. CUESTA DINERO: con Muse, sin confirmo_gasto: true solo devuelve el pedido y NO genera nada; pide siempre el sí de Sanmi antes. Devuelve un task_id para consultar_generacion.",
                  inputSchema: {
                    type: "object",
                    properties: {
                      prompt: { type: "string", description: "Descripción del video, en inglés (los diálogos, en el idioma del público). Di el papel de cada archivo." },
                      model: { type: "string", description: "Por defecto muse-video-2-ext. Otros modelos de APIMart solo usan prompt, image_url y duration.", default: "muse-video-2-ext" },
                      modo: { type: "string", enum: ["referencia", "primer_cuadro", "primer_ultimo", "mixto", "video_guia", "editar", "extender"], description: "Solo Muse. referencia (por defecto con fotos) = solo guían; primer_cuadro = 1 foto abre el video; primer_ultimo = la 1.ª abre y la 2.ª cierra; mixto = la 1.ª abre y las demás guían; video_guia (por defecto con video) = crea uno nuevo a partir del video; editar = cambia lo que pida el prompt; extender = crea solo la continuación." },
                      image_urls: { type: "array", items: { type: "string" }, description: "Solo Muse. Hasta 20 imágenes: enlaces https públicos o data URI." },
                      video_urls: { type: "array", items: { type: "string" }, description: "Solo Muse. Hasta 5 videos de guía: enlaces https (MP4, MOV, WebM), de hasta 40 MB y 120 s." },
                      audio_urls: { type: "array", items: { type: "string" }, description: "Solo Muse. Hasta 5 audios de guía: enlaces https, de hasta 32 MB." },
                      extend_from_task_id: { type: "string", description: "Solo Muse. task_id de un video de Muse ya terminado, en lugar de video_urls." },
                      image_url: { type: "string", description: "Una sola imagen (compatible con los demás modelos)." },
                      duration: { type: ["number", "string"], description: "Muse: de 4 a 30 segundos o auto, por defecto 10. Otros modelos: por defecto 5." },
                      size: { type: "string", enum: ["9:16", "16:9", "1:1", "4:3", "3:4", "3:2", "2:3", "21:9", "auto"], description: "Solo Muse. Por defecto 9:16." },
                      sin_sonido: { type: "boolean", description: "Solo Muse. true = video sin pista de audio." },
                      negativo: { type: "string", description: "Solo Muse. Lo que NO debe aparecer." },
                      confirmo_gasto: { type: "boolean", description: "true SOLO después de que Sanmi aprobó el gasto." }
                    },
                    required: ["prompt"]
                  }
                },
                {
                  name: "preparar_subida",
                  description: "Da un enlace que vale 15 minutos para subir un archivo local (video o imagen, hasta 40 MB) al almacén temporal de APIMart, que lo borra a los 3 días. Úsalo para el video de guía de una réplica. Sube con: curl -T archivo.mp4 -H \"content-type: video/mp4\" \"<enlace>\". La respuesta trae url para video_urls o image_urls. No genera nada.",
                  inputSchema: { type: "object", properties: {} }
                },
                {
                  name: "consultar_generacion",
                  description: "Consulta el estado de una tarea de generación de imagen o vídeo mediante su task_id.",
                  inputSchema: {
                    type: "object",
                    properties: { task_id: { type: "string", description: "ID de la tarea retornado por crear_imagen o crear_video" } },
                    required: ["task_id"]
                  }
                },
                {
                  name: "ver_resultado",
                  description: "Descarga una imagen por URL y la devuelve para poder verla (máximo 8 MB). Si es video, solo devuelve sus datos.",
                  inputSchema: {
                    type: "object",
                    properties: { url: { type: "string", description: "URL de la imagen" } },
                    required: ["url"]
                  }
                },
                {
                  name: "guardar_archivo",
                  description: "Copia una imagen o video desde una URL (por ejemplo un resultado de APIMart que caduca) a almacenamiento permanente y devuelve el enlace permanente.",
                  inputSchema: {
                    type: "object",
                    properties: { url: { type: "string", description: "URL del archivo a guardar" } },
                    required: ["url"]
                  }
                },
                {
                  name: "listar_archivos",
                  description: "Lista los archivos guardados en el almacenamiento (los que el usuario subió o se guardaron) con su enlace.",
                  inputSchema: {
                    type: "object",
                    properties: { limite: { type: "number", description: "Cuántos mostrar (por defecto 30)", default: 30 } }
                  }
                }
              ]
            }
          }),
          { headers }
        );
      }

      if (method === "tools/call") {
        const { name, arguments: args } = params;
        const apiKey = env.APIMART_API_KEY;

        // Herramientas de archivos (no necesitan la clave de APIMart)
        if (name === "ver_resultado") {
          const img = await fetch(args.url);
          const type = img.headers.get("content-type") || "application/octet-stream";
          const buf = new Uint8Array(await img.arrayBuffer());
          if (!type.startsWith("image/")) {
            return textResult(id, { aviso: "No es una imagen, no se puede mostrar aquí.", tipo: type, bytes: buf.length, url: args.url });
          }
          if (buf.length > 8 * 1024 * 1024) {
            return textResult(id, { aviso: "La imagen pesa más de 8 MB, es demasiado grande para mostrarla.", bytes: buf.length });
          }
          let bin = "";
          for (let i = 0; i < buf.length; i += 0x8000) {
            bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
          }
          return new Response(
            JSON.stringify({
              jsonrpc: "2.0",
              id,
              result: { content: [{ type: "image", data: btoa(bin), mimeType: type }] }
            }),
            { headers }
          );
        }

        if (name === "guardar_archivo") {
          if (!env.BUCKET || !env.PUBLIC_URL) {
            return textResult(id, "Falta configurar BUCKET o PUBLIC_URL en el Worker.");
          }
          const file = await fetch(args.url);
          if (!file.ok) return textResult(id, `No se pudo descargar (código ${file.status}).`);
          const type = (file.headers.get("content-type") || "application/octet-stream").split(";")[0];
          const key = makeKey(EXT[type] || "bin");
          await env.BUCKET.put(key, file.body, { httpMetadata: { contentType: type } });
          return textResult(id, { guardado: true, url: publicUrl(key), tipo: type });
        }

        if (name === "listar_archivos") {
          if (!env.BUCKET || !env.PUBLIC_URL) {
            return textResult(id, "Falta configurar BUCKET o PUBLIC_URL en el Worker.");
          }
          const list = await env.BUCKET.list({ limit: args.limite || 30 });
          return textResult(
            id,
            list.objects.map((o) => ({ url: publicUrl(o.key), bytes: o.size, subido: o.uploaded }))
          );
        }

        // Herramientas de APIMart
        if (!apiKey) {
          return new Response(
            JSON.stringify({
              jsonrpc: "2.0",
              id,
              error: { code: -32603, message: "Error: No se ha configurado la variable APIMART_API_KEY." }
            }),
            { headers }
          );
        }

        if (name === "crear_imagen") {
          let model = args.model || "gpt-image-2.6-ext";
          let version = args.version;
          // Protección de créditos: si piden la versión cara (por tokens), se cambia a la -ext de precio fijo
          const caro = model.match(/^gpt-image-(2\.5|2\.6)-(flare|sunburst)$/);
          if (caro) {
            model = `gpt-image-${caro[1]}-ext`;
            version = version || caro[2];
          }
          const payload = { prompt: args.prompt, model };
          if (version && /-ext$/.test(model) && !/^gpt-image-2-ext$/.test(model)) payload.version = version;
          if (/^gpt-image-/.test(model)) payload.resolution = args.resolution || "1K";
          if (args.size) payload.size = args.size;
          if (args.image_urls && args.image_urls.length) payload.image_urls = args.image_urls;

          const response = await fetch("https://api.apimart.ai/v1/images/generations", {
            method: "POST",
            headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          const data = await response.json();
          return textResult(id, { enviado: payload.model + (payload.version ? ` (${payload.version})` : "") + (payload.resolution ? ` @ ${payload.resolution}` : ""), respuesta: data });
        }

        if (name === "preparar_subida") {
          return textResult(id, { enlace: `${url.origin}/subir-temporal/${await crearBoleto(env)}`, vale: "15 minutos", como: 'curl -T archivo.mp4 -H "content-type: video/mp4" "<enlace>"' });
        }

        if (name === "crear_video" && /^muse-video/.test(args.model || "muse-video-2-ext")) {
          let pedido;
          try { pedido = armarPedidoMuse(args); }
          catch (e) { return new Response(JSON.stringify({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: "Error: " + e.message }], isError: true } }), { headers }); }
          if (args.confirmo_gasto !== true) {
            return textResult(id, { generado: false, aviso: "No se generó nada. Pide el sí de Sanmi y vuelve a llamar con confirmo_gasto: true. Con video de guía, APIMart puede cobrar también sus segundos.", pedido });
          }
          const response = await fetch("https://api.apimart.ai/v1/videos/generations", {
            method: "POST",
            headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() },
            body: JSON.stringify(pedido)
          });
          return textResult(id, await response.json());
        }

        if (name === "crear_video") {
          const payload = {
            prompt: args.prompt,
            model: args.model || "kling",
            duration: args.duration || 5
          };
          if (args.image_url) payload.image_url = args.image_url;

          const response = await fetch("https://api.apimart.ai/v1/videos/generations", {
            method: "POST",
            headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          return textResult(id, await response.json());
        }

        if (name === "consultar_generacion") {
          const response = await fetch(`https://api.apimart.ai/v1/tasks/${args.task_id}`, {
            method: "GET",
            headers: { "Authorization": `Bearer ${apiKey}` }
          });
          return textResult(id, await response.json());
        }

        return new Response(
          JSON.stringify({ jsonrpc: "2.0", id, error: { code: -32601, message: `Herramienta desconocida: ${name}` } }),
          { headers }
        );
      }

      return new Response(
        JSON.stringify({ jsonrpc: "2.0", id, error: { code: -32601, message: "Método no soportado" } }),
        { headers }
      );

    } catch (err) {
      return new Response(
        JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32603, message: err.message } }),
        { headers }
      );
    }
  }
};

export { armarPedidoMuse, crearBoleto, boletoValido };
