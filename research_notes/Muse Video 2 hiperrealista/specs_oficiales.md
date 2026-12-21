# Muse Video 2: identidad, especificaciones oficiales y parámetros por plataforma (al 21 dic 2026)

## ¿Quién desarrolla Muse Video 2, cuándo salió y en qué se diferencia de la versión 1?

### Takeaway
Muse Video 2 es de **Meta** (Meta Superintelligence Labs, MSL). Salió el **16 de diciembre de 2026**, junto con Muse Image 2. Sucede a «Muse Video», que solo se mostró como *preview* el 7 jul 2026 (clips de 10 s) y nunca llegó a una versión pública con API. La v2 trae clips de 4–30 s con sonido sincronizado, referencias de imagen, video y audio, continuar (extend) y editar. Al salir quedó **n.º 1 en Arena** en texto a video, imagen a video y edición de video.

### Cited Findings
- Muse Image y Muse Video (v1) son «los primeros modelos de generación de medios desarrollados por Meta Superintelligence Labs». Muse Image salió el 7 jul 2026; Muse Video solo tuvo *preview*, «construido sobre la misma base de preentrenamiento». Meta reconoció entonces fallos en la sincronía audio-video y en el movimiento rápido físicamente realista. En Arena (texto a video), la v1 era 3.ª al 5 jul 2026 — [Meta AI blog, 7 jul 2026](https://ai.meta.com/blog/introducing-muse-image-muse-video-msl/)
- La v1 entró en beta cerrada con socios en agosto de 2026: clips de 10 s con audio nativo y sin fecha pública — [TestingCatalog, 19 ago 2026](https://www.testingcatalog.com/exclusive-early-outputs-of-muse-video-model-from-meta/). Al 29 sep 2026 seguía sin precio, resolución ni duración publicados — [OrcaRouter](https://www.orcarouter.ai/blog/muse-video)
- MSL está dirigido por Alexandr Wang — [Kompozy, 8 jul 2026](https://kompozy.io/news/meta-muse-video-preview); [hilo de Alexandr Wang](https://www.nitter.cf/alexandr_wang/status/2074579670712934428)
- Lanzamiento de la v2: anuncio oficial del 16 dic 2026, «Introducing Muse Video 2 and Muse Image 2» — [research.meta.ai](https://research.meta.ai/blog/muse-video2-and-image2). Blog para desarrolladores del 15 dic 2026: «disponibles en Meta Model API y Muse Code» — [dev.meta.ai blog](https://dev.meta.ai/resources/blog/build-with-muse-image-2-and-muse-video-2)
- Nota de prensa de Meta:
  - Clips de hasta 30 s con audio sincronizado. Muse (la app) puede unir varias escenas a partir de un solo pedido. Extender un clip «mantiene el movimiento, la luz y el audio».
  - Llega a Instagram, Edits, WhatsApp y Messenger, y moverá la generación de video en los anuncios de Meta.
  - Todo lo generado en Muse o Meta AI lleva marca de agua invisible.
  - Fuente: [about.fb.com, dic 2026](https://about.fb.com/news/2026/12/introducing-muse-image-2-muse-video-2-new-ai-features/). La marca se llama «Content Seal», según [4SAPI](https://blog.4sapi.com/blog/meta-muse-video-2-30-second-ai-video-api) (fuente secundaria).
- Arena al 16 dic 2026 ([VentureBeat](https://venturebeat.com/technology/metas-muse-video-2-overtakes-google-as-the-highest-scoring-ai-video-model-globally-offering-30-second-clips-for-2-40)):

  | Prueba | Muse Video 2 | Segundo lugar |
  |---|---|---|
  | Texto a video | 1595 | Gemini Omni 1.2 Flash, 1539 |
  | Imagen a video | 1580 | Gemini Omni 1.2 Flash, 1508 |
  | Edición de video | 1451 | Wan 3.0, 27 puntos menos |

  Según el mismo artículo, la v1 está hoy 12.ª en texto a video.
- The Decoder: Arena pone a Muse Video 2 primero en 5 de sus 6 rankings de video. En texto a video con sonido supera al siguiente por más de 50 puntos Elo — [The Decoder, 17 dic 2026](https://the-decoder.com/meta-launches-muse-video-2-and-muse-image-2-ai-models/)
- DesignArena (Intelligence.ai) también lo pone n.º 1, con «36 s de media por generación» (tuit citado por [VentureBeat](https://venturebeat.com/technology/metas-muse-video-2-overtakes-google-as-the-highest-scoring-ai-video-model-globally-offering-30-second-clips-for-2-40))
- Meta no dijo si el acuerdo de licencia con Midjourney (ago 2025) aportó algo a los modelos Muse — [VentureBeat](https://venturebeat.com/technology/metas-muse-video-2-overtakes-google-as-the-highest-scoring-ai-video-model-globally-offering-30-second-clips-for-2-40)

### Inferences
- «Muse Video 2» no es un modelo de origen dudoso: es de Meta, con documentación oficial completa. Sitios como muse-video.co dicen expresamente que no están afiliados a Meta ([muse-video.co](https://muse-video.co/muse-video-2)). No hay que confundirlo con su modelo propio «Muse», que es otro producto.
- Lo nuevo frente a la v1:
  - pasa de 10 s a 4–30 s;
  - acepta referencias multimodales (20 imágenes, 5 videos y 5 audios);
  - puede continuar, editar y clonar voz;
  - corrige la sincronía audio-video, el punto débil que Meta admitió en la v1.

### Gaps
- No hay paper técnico con arquitectura, parámetros ni datos de entrenamiento. Solo se sabe que hay un «modelo planificador» que lee el prompt antes de renderizar (ver la sección de prompting).
- No se encontró una tabla oficial de diferencias entre v1 y v2 más allá de lo anterior.

---

## Modos, resolución, formatos, duración, fps, audio y límites de referencias (oficial de Meta)

### Takeaway
Según la documentación oficial de Meta Model API (modelo `muse-video-2.0`):
- **720p** es la única resolución. Hay 6 formatos (**16:9 por defecto**, 9:16, 4:3, 3:4, 1:1, 21:9).
- Dura de **4 a 30 s** (por defecto 10). Sale en **MP4 H.264 a 24 fps con audio AAC**.
- Admite hasta **20 imágenes, 5 videos y 5 audios** de referencia.
- Modos: crear (texto, imágenes de referencia o primer cuadro), continuar (`previous_video`) y editar (`reference_videos`).

### Cited Findings
- Modelo y flujo de la API: `muse-video-2.0`. Se crea la tarea con `POST /v1/videos` (JSON), se consulta `GET /v1/videos/{id}` hasta que diga `completed` y se baja de `GET /v1/videos/{id}/content`. Base: `https://api.meta.ai/v1`, con autenticación Bearer.
  - Cada render tarda **1–4 min**.
  - El video se guarda **30 días** y luego se borra.
  - El SDK de OpenAI (`videos.create`, multipart) **no sirve**: hay que llamar por HTTP con JSON.
  - Fuente: [dev.meta.ai/docs/muse-video](https://dev.meta.ai/docs/muse-video)
- Parámetros ([misma fuente](https://dev.meta.ai/docs/muse-video)):

  | Parámetro | Qué acepta |
  |---|---|
  | `prompt` | Texto; las entradas se nombran `@Image1`, `@Video1`, `@Audio1` (distinguen mayúsculas y cuentan desde 1 por tipo) |
  | `reference_images` | Hasta **20**, cada una `file_id` o `image_url` (URL pública o data URL base64) |
  | `reference_videos` | Hasta **5**, cada uno `video_url`, `file_id` o `video_id` |
  | `reference_audios` | Hasta **5**, cada uno `audio_url` o `file_id`; **128 MiB en total**; mejor WAV |
  | `previous_video` | Clip a continuar desde su último cuadro |
  | `duration` | 4–30 s, por defecto 10 |
  | `ratio` | 16:9 (por defecto), 9:16, 4:3, 3:4, 1:1, 21:9 |
  | `resolution` | Solo `720p` |
  | `safety_identifier` | ≤64 caracteres, para identificar al usuario final |

- Tamaños de salida: 16:9 = 1280×720, **9:16 = 720×1280**, 4:3 = 960×720, 3:4 = 720×960, 1:1 = 720×720, 21:9 = 1680×720. Formato: «MP4 con video H.264 a 24 fps y pista de audio AAC» — [dev.meta.ai/docs/muse-video](https://dev.meta.ai/docs/muse-video)
- Reglas del video de entrada (si no se cumplen, la API lo rechaza):
  - MP4 o MOV;
  - exactamente uno de los tamaños de salida;
  - exactamente 24 fps;
  - sin metadatos de rotación;
  - cada clip de al menos 4 s, y ≤30 s de video entre todos los de un pedido.
  - Fuente: [dev.meta.ai/docs/muse-video](https://dev.meta.ai/docs/muse-video). En Muse Code además: cada clip <50 MiB, y la herramienta convierte con ffmpeg — [Muse Code: video](https://dev.meta.ai/docs/muse-code/video-generation)
- Imágenes: Muse Code pasa hasta 20 en PNG, JPEG, GIF o WebP — [Muse Code: video](https://dev.meta.ai/docs/muse-code/video-generation). Algunos sitios no dejan que la API baje la imagen y devuelven 400, así que conviene subirlas con la Files API — [dev.meta.ai/docs/muse-video](https://dev.meta.ai/docs/muse-video)
- Una continuación devuelve **solo el clip nuevo**: hay que unirlo con ffmpeg. Al continuar, el clip anterior tiene que medir lo mismo que el formato pedido — [dev.meta.ai/docs/muse-video](https://dev.meta.ai/docs/muse-video)
- Seguridad:
  - Se revisan juntos el prompt, las referencias y el video generado.
  - Se bloquean celebridades de primera línea, políticos nacionales y personajes icónicos de grandes estudios, también si salen en una imagen de referencia.
  - Un video bloqueado termina en `failed` con `content_policy_violation` y `retryable: false`.
  - El mismo prompt puede pasar en una corrida y fallar en otra.
  - Muse Video 2 **no tiene retención cero de datos (ZDR)**.
  - Fuente: [dev.meta.ai/docs/muse-video](https://dev.meta.ai/docs/muse-video)
- Precio oficial: **0,08 USD por segundo generado y 0,08 USD por segundo de video de entrada** (al editar o continuar). El audio y las imágenes de referencia van incluidos — [Pricing and rate limits](https://dev.meta.ai/docs/pricing-rate-limits); [dev.meta.ai/models/muse-video](https://dev.meta.ai/models/muse-video). Un clip de 30 s cuesta 2,40 USD — [VentureBeat](https://venturebeat.com/technology/metas-muse-video-2-overtakes-google-as-the-highest-scoring-ai-video-model-globally-offering-30-second-clips-for-2-40)
  - Contradicción: 4SAPI dice que Meta «no publicó el precio» ([4SAPI](https://blog.4sapi.com/blog/meta-muse-video-2-30-second-ai-video-api)). Las páginas oficiales de Meta lo desmienten.
- Límites que Meta reconoce ([dev.meta.ai/docs/muse-video](https://dev.meta.ai/docs/muse-video)):
  - la identidad del personaje se mantiene con referencias, «pero no siempre exactamente»;
  - la calidad de la voz varía y puede cambiar de un clip a otro;
  - la música (melodía y tempo) no siempre continúa bien al extender.
- Dónde está disponible:
  - **Para desarrolladores:** Meta Model API, Muse Code (CLI desde la v1.5.0) y Runway Dev API.
  - **Plataformas:** fal, Higgsfield y Runway. Los socios de fal confirman 720p, 24 fps, los 6 formatos y los modos texto, imagen, referencia, continuar y video a video.
  - **Apps de Meta:** Muse (web, iOS y Android), Meta AI, Instagram, Edits, WhatsApp y Messenger.
  - Fuentes: [VentureBeat](https://venturebeat.com/technology/metas-muse-video-2-overtakes-google-as-the-highest-scoring-ai-video-model-globally-offering-30-second-clips-for-2-40); [fal blog](https://fal.ai/learn/devs/muse-image-2-and-muse-video-2)
  - Endpoints de fal: `meta/muse-video-2/text-to-video`, `/image-to-video`, `/reference-to-video`, `/continue-video` y `/video-to-video` — [fal blog](https://fal.ai/learn/devs/muse-image-2-and-muse-video-2)
  - HeyGen, InVideo, Starpop e Imagine.art también lo ofrecen ([HeyGen](https://www.heygen.com/models/muse-video-2); [InVideo](https://invideo.io/ai-models/muse-video-2/); [Starpop](https://starpop.ai/ai-models/video/meta/muse-video-2); [Imagine.art](https://www.imagine.art/models/muse-video-2)). HeyGen anuncia «20 imágenes».

### Inferences
- Para hiperrealismo, el techo técnico es fijo: 720p y 24 fps. Si se quiere 1080p o 4K, hay que escalar después (en Meta no hay opción nativa).
- Para Reels y TikTok hay que pedir **9:16 explícitamente**: el valor por defecto es 16:9 tanto en Meta como en APIMART con solo texto.

### Gaps
- Meta no publica el tamaño máximo por imagen de referencia en la API (solo el total de 128 MiB para audios y los <50 MiB por clip en Muse Code).
- No hay *seed* ni *negative prompt* (APIMART también dice que se omitan).
- Hay restricciones geográficas del API: VentureBeat las menciona, pero el fragmento no dice qué países quedan fuera.

---

## API de APIMART (`muse-video-2-ext`) y la oferta de vidIQ

### Takeaway
**APIMART** revende el modelo como `muse-video-2-ext` (el alias antiguo `muse-video-ext` también funciona) en `POST https://api.apimart.ai/v1/videos/generations`, y la tarea se consulta en `GET /v1/tasks/{task_id}`. Su documentación ahora admite **10 adjuntos en total (≤100 MiB)**, video y audio de entrada, PDFs, editar y extender. Esto amplía lo que el Worker DropCut tiene programado (que solo usa imágenes, máximo 11 MB). **vidIQ** lo ofrece como `muse-video-2`: 720p, 4–30 s, siempre con audio, hasta 9 imágenes («ingredients») o un primer cuadro, a **130 créditos por 10 s**.

### Cited Findings
APIMART (fuente de todo este bloque: [docs.apimart.ai, Muse Video 2.0 Ext](https://docs.apimart.ai/en/api-reference/videos/muse-video-ext/generation.md)):
- Es asíncrona. La respuesta trae `data[0].task_id`. Se recomienda mucho el encabezado `Idempotency-Key`: un UUID por cada generación, que se repite tal cual en un reintento para no cobrar dos veces.
- Adjuntos:
  - hasta **10 adjuntos por pedido**, **≤100 MiB en total**;
  - cada adjunto que no sea imagen, ≤40 MiB;
  - URL HTTP(S) públicas, o data URL o base64;
  - para archivos locales, endpoints de subida.
- Parámetros:

  | Parámetro | Qué acepta |
  |---|---|
  | `prompt` | Obligatorio, en chino o inglés |
  | `image_urls` | `@Image1…`; alias: `images`, `image`, `reference_image`, `input_reference` |
  | `video_urls` | MP4, MOV, WebM o 3GP; ≤120 s por clip |
  | `audio_urls` | MP3, WAV, M4A, OGG, FLAC o AAC |
  | `document_urls` | PDFs |
  | `first_frame_image`, `last_frame_image` | Primer y último cuadro |
  | `image_with_roles` | Imágenes con su papel asignado |
  | `extend_from_task_id` | Reusa un video Muse ya terminado |
  | `aspect_ratio` | 1:1, 16:9, 9:16, 4:3, 3:4, 3:2, 2:3, 21:9 o `auto` |
  | `size` | Compatibilidad |
  | `n` | Solo 1 |
  | `duration` | 4–30, por defecto 10 |
  | `resolution` | `720p` o `auto` |
  | `output_format` | `mp4` |
  | `generate_audio` | Por defecto `true`; con `false` el MP4 sale **sin pista de audio** |
  | `nsfw_check` | Por defecto `false` |
  | `webhook`, `language` | Opcionales |

- Con solo texto, sin `aspect_ratio` (o con `auto`), sale **16:9 a 1280×720**. Con imágenes, `auto` sigue la referencia.
- Valores de `generation_type` (alias `video_mode`):
  - vacío: elige solo; con solo imágenes, la primera es el primer cuadro y el resto referencias;
  - `text_to_video`/`t2v`;
  - `frame`/`first_frame` (exactamente 1 imagen);
  - `first_last`/`transition` (≥2 imágenes);
  - `frames`;
  - `image_to_video`/`i2v`;
  - `reference`/`r2v`;
  - `video_to_video`/`v2v`;
  - `edit`;
  - `extend` (devuelve solo el clip nuevo).
- No admite máscaras, `seed`, `negative_prompt`, `width`, `height` ni `response_format`; `quality` no tiene efecto.
- Consulta del resultado:
  - preguntar cada 5–10 s;
  - el resultado está en `data.result.videos[0].url[0]`;
  - si viene `expires_at` (Unix), es la caducidad: hay que guardar el archivo antes;
  - un fallo puede llegar con HTTP 200, así que hay que mirar `data.status`;
  - errores: 409 por idempotencia, 429 por límite.
- En la documentación pública **no se encontró precio** por segundo.

Notas locales (contrastar con lo anterior):
- Nota de APIMART del 18 dic 2026, en el repo: hasta 10 imágenes y 11 MB, «no acepta video de referencia», enlace válido 72 h — `editor-videos/conector/APIMART.md`. **La documentación de APIMART ahora dice otra cosa**: video, audio, edit y extend, 100 MiB.
- Prueba real del 20 dic 2026 (`firmo/notas/edicion-murch-muse2.md`):
  - un clip de 15 s costó «1,8 créditos (0,18 USD)» y tardó 151 s;
  - salió a 1280×720 y 24 fps desde el conector APIMART sin 9:16;
  - el Worker DropCut sí dio 720×1280 nativo, con el producto idéntico en modo referencia.

vidIQ (consulta propia con `vidiq_generation_models_list`, 21 dic 2026; la llamada no cuesta créditos):
- `muse-video-2`: «realistic acting and visual effects, in one clip up to 30 seconds with sound, from text, a start frame or reference images».
- Solo 720p, de 4 a 30 s en pasos de 1 s, `audio: true`, `maxIngredients: 9`. Precio exacto: **130 créditos por 10 s a 720p**.
- Comparación a 10 s en la misma cuenta:

  | Modelo | Créditos por 10 s |
  |---|---|
  | MiniMax H3 (por defecto) | 60 |
  | HappyWan | 140 |
  | Gemini Omni Flash | 170 |
  | Seedance 2.5 | 380 |
  | Kling 4.5 | 400 |

- Reglas que el propio esquema de la herramienta vidIQ impone a Muse Video 2:
  - siempre con sonido;
  - sirve un primer cuadro, imágenes de referencia, o un primer cuadro junto con referencias;
  - **no** admite videoUrls (no edita videos);
  - antes de generar hay que mostrar el precio y pasar `expectedCredits` exacto, que debe coincidir aunque el precio baje.

### Inferences
- El precio en APIMART que muestra la prueba (0,18 USD por 15 s) es mucho menor que la tarifa de Meta (1,20 USD por 15 s). Puede ser un precio promocional, un proveedor intermedio o otra configuración; el sufijo «-ext» sugiere un proveedor externo. **Hay que verificarlo en la cuenta** antes de dar por hecho que APIMART es más barato.
- APIMART acepta formatos (3:2, 2:3) que la API de Meta no tiene. Probablemente los convierte; no está confirmado.
- vidIQ limita las referencias a 9 (Meta permite 20) y no deja editar ni extender. Para *extend* o *edit* conviene APIMART (`extend_from_task_id`, `edit`), fal o Meta directo.

### Gaps
- No hay precio público por segundo en APIMART.
- No hay página de ayuda de vidIQ dedicada a Muse Video 2: solo los datos de la herramienta.
- No se comprobó si APIMART pasa al modelo los 20 slots de imagen que acepta Meta: su límite es 10 adjuntos en total.

---

## Guía oficial de prompting, buenas prácticas y limitaciones del desarrollador

### Takeaway
Meta publicó una **skill oficial de prompting** (`muse-video-2-guide.md`) y fal añadió consejos de sus pruebas. Lo más útil para lograr hiperrealismo:
- escribir el prompt como un plano (quién, dónde, qué pasa, cámara);
- citar el diálogo literal;
- usar hojas de personaje o producto con varios ángulos;
- un keyframe hecho con un modelo de imagen para fijar la luz;
- ~10 s es el punto óptimo;
- «no speech» / «no music» cuando haga falta;
- frases en positivo (no nombrar lo que no se quiere).

### Cited Findings
Todo este bloque viene de la skill oficial [dev.meta.ai/docs/skills/muse-video-2-guide.md](https://dev.meta.ai/docs/skills/muse-video-2-guide.md), salvo lo marcado como fal. Meta indica a los agentes que lean esa skill y [muse-video.md](https://dev.meta.ai/docs/muse-video.md) — [dev.meta.ai blog](https://dev.meta.ai/resources/blog/build-with-muse-image-2-and-muse-video-2).

Referencias:
- Nombra cada entrada por su etiqueta y di para qué sirve: «el hombre de @Image1». Formato recomendado: «Maya from @Image1» en la primera mención, luego el nombre a secas.

Qué escribir y qué no:
- Describe solo lo que se ve y se oye. Las notas de producción («añadir título después») se renderizan dentro del video.
- Prefiere frases en positivo: nombrar algo indeseado puede hacer que aparezca.

Sonido:
- Los personajes pueden hablar aunque no haya diálogo: escribe «no speech».
- «no music» a veces se ignora; si el silencio importa, cambia el audio en posproducción.

Texto en pantalla:
- Escribe las palabras exactas entre comillas y di en qué superficie van.
- Aun así no hay garantía de ortografía en todos los cuadros; si falla, superpón el texto al editar.

Duración:
- ~10 s es el punto óptimo de calidad y obediencia al prompt.
- Las tomas largas siguen peor un guion detallado: se saltan planos, añaden cortes o cambian el orden.
- Desde ~20 s puede aparecer un *jump cut*: pide «one continuous shot, no cuts».
- Tabla oficial por duración:

  | Objetivo | Cómo hacerlo |
  |---|---|
  | ≤12 s | Una sola toma |
  | 13–29 s sin diálogo | Una sola toma; no dividir |
  | ≤30 s con diálogo | Una sola toma, revisar y reparar la segunda mitad |
  | >30 s | Apertura de 20–30 s más extensiones de 8–10 s |

Texto a video:
- Una idea por clip.
- Si el prompt es de otra persona, no lo reescribas demasiado: empeora el resultado.
- El modelo tiende a añadir luz de relleno. Para un look oscuro, haz un keyframe con un modelo de imagen y úsalo como referencia.
- En escenas de acción los objetos desaparecen de las manos: nombra cada objeto que sostiene cada personaje.
- La cámara debe encajar con la acción: «static camera» con un sprint rara vez funciona. El movimiento grande cuesta detalle fino.

Referencias de imagen:
- Mejor una **hoja con varios ángulos** que una sola foto.
  - Para un personaje: frente, perfil, espalda y primer plano de la cara.
  - Para un producto: frente, lado, espalda, arriba y primeros planos de gráficos y materiales.
- Las imágenes pesan más que el texto que las contradice.
- Si el detalle fino importa, apunta a ≤10 sujetos distintos.
- Un *layout* aproximado obliga a pedir fotorrealismo varias veces. Evita «render», «Blender», «mannequin» y «placeholder»: salen personas tipo maniquí.
- Para un personaje no humano, da su tamaño explícito.
- Para empezar en un cuadro exacto: di que el clip abre directamente en esa imagen.

Edición:
- Instrucciones simples («make the jacket red»).
- No acumules «preserve 100%, ONLY change X»: puede devolver una copia sin cambios.
- Si la quiere continuar en vez de reestilizar, escribe «restyle @Video1, do not continue it».
- Si el intercambio de persona queda «pegado», haz primero el cambio en un cuadro con un modelo de imagen.

Voz:
- Clips de referencia de 10–12 s.
- No pongas adjetivos de voz.
- Voces parecidas se mezclan: un hablante por clip.

Extender:
- Pasa las referencias de personaje en todos los clips.
- Mejor pocas extensiones largas: cada traspaso apaga los agudos y mueve el color.
- Escribe «Hard cut to…» para un corte, o «Continue seamlessly…» para seguir la toma.

Movimiento desde un video:
- Hasta unas 4 tomas dan casi toda la mejora.

Consejos de fal ([fal blog](https://fal.ai/learn/devs/muse-image-2-and-muse-video-2)):
- Un «modelo planificador» lee el prompt antes de renderizar: escríbelo como si dieras instrucciones a alguien en el set.
- Varios planos en un clip con rangos de tiempo, por ejemplo «[0-2 seconds] … [2-4 seconds] Hard cut to…».
- «Start the video exactly on @Image1» sirve para fijar el primer cuadro junto con otras referencias.
- Si repite palabras del audio de voz, añade: «The voice clips only show how each voice sounds. Never repeat any of their words.»
- Una edición no reproduce exactamente el audio original.
- Cada video tarda 1–4 minutos.

### Inferences
Cosas aplicables a videos hiperrealistas de producto (dropshipping):
1. Hoja del producto con varios ángulos, o 2–3 fotos reales, y nombrarla: «the seat from @Image1».
2. Keyframe inicial fotorrealista hecho con un modelo de imagen (Muse Image 2 cuesta 0,01 USD por imagen) para fijar luz y look.
3. Clips de ~10 s en 9:16.
4. Diálogo literal entre comillas, o «no speech, no music» si la música se pone en la edición.
5. Describir la forma del producto en positivo.

La nota local (`firmo/notas/edicion-murch-muse2.md`) ya comprobó a mano dos cosas que coinciden con la guía oficial:
- describir el producto mal (como «asiento con aro») hizo que Muse inventara otro;
- decir solo «Latina» no bastó: hubo que describir el tono de piel y los rasgos.

### Gaps
- No hay lista oficial de palabras clave de cámara ni de estilo (como lentes o tipos de película).
- No hay datos oficiales sobre tasas de fallo, artefactos típicos (manos, física) ni sobre el realismo de la piel. Habrá que sacarlos de pruebas de la comunidad (lo cubren otros investigadores).
