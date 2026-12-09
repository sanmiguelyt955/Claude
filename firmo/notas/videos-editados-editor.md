# Firmo · 3 videos editados con el Editor de videos (v5.21.1)

Editados manejando la app (Playwright) con `firmo/scripts/editar_con_editor.js`, un video por cada clip de la carpeta de
Drive «Firmo - Plataforma para bañar bebés». Salida: `firmo/videos/editados/Firmo_N_editado.mp4`
(1080×1920, 30 fps, H.264 + AAC, exportación rápida WebCodecs cuadro a cuadro).

## Preferencias de Sanmi (obligatorias en cada edición)
1. **Texto:** letra **Sistema**, **blanca con contorno negro en la letra**. NUNCA cajas o fondos (ni rojos ni blancos).
2. **Posición y tamaño:** arriba (y = 20 %), **centrado** (x = 50 %), letra pequeña (46–54 en lienzo de 720 px).
3. **Transiciones:** NINGUNA. Ni destellos de luz ni efectos entre clips; solo cortes limpios (al ritmo).
4. **Música:** primero canciones famosas y en tendencia, pero SOLO si encajan con la emoción del video; si no encajan, no se ponen.
   Orden de búsqueda: SoundCloud o YouTube primero; después las demás fuentes (Audius, Openverse/música libre).
5. **Voz del texto:** hablar directo al espectador (fórmula de la lección) y primera persona para el testimonio.
6. Cada clip de la carpeta es un video distinto para editar y subir (no mezclarlos).

## Lo aprendido de las lecciones (aplicado)
- Fórmula del gancho (lección «Qué texto poner»): **«Si tienes [público concreto + palabra clave], mira esto»**.
  Segmenta (solo se detiene quien tiene ese problema) y conecta con emoción. «Si eres fan de la Navidad» es demasiado amplio;
  «Si tienes hijos amantes de la Navidad» es mejor. Palabra clave = lo que la gente busca (bebé, bañar, bañera), no «si eres».
  Nota: el ejemplo de la lección está en SEGUNDA persona (le habla al espectador), no en primera.
- Estructura Gancho (dolor) → Cuerpo (alivio, testimonio en 1.ª persona: «Yo ya tengo las dos manos libres») → Showcase
  (beneficio en el Drop de la canción) → Cierre (un solo paso: «Más info en mi perfil 👆»). Sin prometer seguridad total.
- El primer cuadro es la portada: el texto del gancho debe verse entero desde el cuadro 0.
- La canción manda el ritmo: el Drop (entrada del estribillo) cae en el corte al producto; los cortes del showcase van a golpes.

## Los 3 videos
| Video | Canción | Gancho (a quién le hablo) | Cuerpo (yo) | Showcase | Dur. |
|---|---|---|---|---|---|
| 1 | Boom Clap – Charli XCX | Si tienes un bebé y te da miedo bañarlo, mira esto 👶 | Yo ya tengo las dos manos libres para lavarlo 🙌 | Así de fácil ✨ | 13,1 s |
| 2 | Everything On Fire – Maia Toakley | Si eres mamá y bañar a tu bebé te estresa, mira esto 😩 | Yo lo siento aquí y lo lavo tranquila | Ahora el baño es nuestro momento favorito 🥰 | 13,3 s |
| 3 | Boom Clap – Charli XCX | Si tienes un bebé resbaloso en la bañera, mira esto 👀 | Yo ya no lo sostengo con una sola mano 🙌 | Así de fácil ✨ | 9,4 s |
CTA en los 3: «Más info en mi perfil 👆». Audio original del clip en 0; solo suena la canción.

## Música: por qué estas canciones
Emoción: miedo → alivio → alegría/ternura → ganas de comprar.
- **Boom Clap** (Charli XCX): n.º 1 en popularidad de TikTok (vidIQ, 24-nov→7-dic-2026: 4,1 M vistas/h, crece 1,4×). Alegre, amor. 92 BPM, Drop 34,6 s.
- **Everything On Fire** (Maia Toakley): n.º 1 del nicho bebés/mamás (27 % de sus videos). Letra: «in my head we could handle everything». 144–148 BPM, Drop 61,8 s (verificado con la letra: «Everything on fire» a 60,8–61,6 s).
- Descartadas: «Cute Kids» (Happy Face Music, 152 BPM, drop 11,49 s; encaja pero no es famosa), Openverse/Audius (resubidas de licencia dudosa o sin fama).
- ⚠️ Canciones con derechos: en TikTok/Reels, elegir la MISMA canción desde la biblioteca de sonidos de la app; para anuncios pagados, música con licencia.

## Información técnica
**Pipeline**
1. Clips de Drive: `mcp__Google_Drive__download_file_content` guarda el mp4 en disco (no pasa por el contexto).
2. Chromium de pruebas no decodifica H.264 → clip a VP9 WebM: `ffmpeg -c:v libvpx-vp9 -crf 18 -b:v 0 -g 15 …`.
   **`-g 15` (fotograma clave cada 0,5 s) es clave**: sin él, la exportación rápida busca cuadros muy lento y la app cae sola al modo
   tiempo real (límite: previsto > duración×2,5 + 8 s). Con `-g 15` los 3 salieron en modo rápido.
3. Canción a WAV 44,1 kHz; `guardarCancionEnLib(blob, nombre, dur, drop)`; la app pone el Drop al empezar el showcase.
4. `crearProyecto` + sustituir `P.segs` con [gancho, cuerpo, showcase×2] (ini/fin en segundos del clip), `V521.ajustarAlRitmo(0)`,
   quitar `trans`, textos en `P.texts`, `#btn-exportar`.
5. El navegador exporta H.264 + Opus; se pasa a AAC sin recodificar el video: `ffmpeg -c:v copy -c:a aac -b:a 192k -movflags +faststart`.
6. Uso: `SOLO=2 node firmo/scripts/editar_con_editor.js <carpeta web> <salida>` repite un solo video.

**Cortes elegidos (segundos del clip original)**: v1 gancho 0–4,0 · cuerpo 4,4–9,6 · showcase 10,2–11,6 y 11,8–14,6.
v2 gancho 0–4,2 · cuerpo 5,0–10,4 · showcase 10,8–11,9 y 12,0–14,8. v3 gancho 0–4,2 · cuerpo 4,4–7,0 · showcase 7,0–8,0 y 8,1–10,0.
Clips: 480×854, 30 fps, h264+aac, sin voz (v1 15,0 s; v2 15,0 s; v3 10,0 s). Misma estructura: plano general sentándolo → primer plano del baño.

**Búsqueda de música (hechos medidos)**
- vidIQ `tiktok_trending_sound_search` (5 créditos/llamada): ranking por popularidad o por nicho (`query`).
- SoundCloud con `yt-dlp "scsearch8:consulta"` funciona desde la nube; las subidas oficiales de artistas suelen tener **DRM** («This video is DRM protected»): usar otra subida del mismo tema.
- YouTube: bloquea servidores en la nube («Sign in to confirm you're not a bot»); no se salta. Para YouTube, el servidor de casa (Tailscale) de la app.
- Openverse (CC0/CC-BY) y Audius: libres/gratis, pero casi nada famoso.
- BPM y Drop: librosa (`beat_track`, energía RMS por 0,1 s) + letra con Whisper (Cloudflare `@cf/openai/whisper` primero; faster-whisper local de respaldo,
  pasando el audio ya cargado con `librosa.load(..., sr=16000)` porque `av.open` falla con `metadata_errors` en este entorno).
- La biblioteca de canciones del editor vive solo en el iPhone (IndexedDB): la sincronización sube moldes, textos y publicaciones, no el audio.
  `video-nube` (biblioteca musical) y `musica/` del repo están vacías.

**Revisión (skill `video-claude`)**: `ver_video.py --sin-voz`: 393/398/282 cuadros a 30 fps, sin silencios, sin cuadros negros.
Golpe de la canción dentro de ±0,05 s del corte al showcase. Hojas de 1 fps con MM:SS para ver texto y cortes.

**App v5.21.1**: `animarCapa`: un texto sin animación que empieza en 0 (o termina con el video) ya no hace fundido, para que la portada lo muestre.

## Siguiente paso
Subir los 3 (A/B de gancho y canción) y comparar retención a 3 s y clics al perfil a las 48 h.
Sanmi va a pasar videos de referencia para entrenar el estilo: guardar cada análisis en `firmo/notas/` y en Obsidian.


## Versión 9 dic 2026 (noche): canciones con mood tierno (reparto aprobado por Sanmi)
| Video | Canción | Drop (estribillo en el producto) | Verificado |
|---|---|---|---|
| Firmo_1_espalda | Here Comes the Sun (cover, Monterey Collective) | 14.35 s → «Here comes the sun» a los 8.9–11.0 s del video | Whisper palabra a palabra; pista normalizada a -14 LUFS porque sonaba 10 dB más bajo |
| Firmo_2_sola | Count On Me – Bruno Mars (pista que Sanmi exportó desde su app v5.22) | 38.06 s → «You can count on me» a los 9.0–11.2 s | Whisper |
| Firmo_3_primerizo | Everything On Fire – Maia Toakley | 61.8 s | sin cambios |
| Firmo_4_se-para_PRUEBA-no-subir | I'm Yours – Jason Mraz | 39.36 s → «I won't hesitate» a los 8.8–10.3 s | Whisper |

- El 4 repite el clip del 1: **solo prueba, no se sube** (las redes detectan videos repetidos).
- Revisión: todos los cuadros a 30 fps (12 cambios de texto, todos instantáneos) y volumen cada 1000 ms.
- Derechos: al subir, quitar volumen y añadir la misma canción desde la biblioteca de TikTok/Reels.

## Ronda 5: cada texto se queda solo lo que se tarda en leerlo (VEL_VISTA 4,2 pal/s, mín. 1,5 s); el hueco hasta el siguiente queda sin texto; el cierre llega al final.

## Canciones extra que Sanmi subió a Drive (carpeta «Música para los videos», 9 dic 2026)
Medidas con librosa + Whisper palabra a palabra (no se usan en ningún video todavía; sin cambios en los 4 videos):
| Canción | BPM | Duración | Dónde cae la frase clave | Lectura |
|---|---|---|---|---|
| Golden Hour – JVKE | ~89 | 230 s | estribillo «She's got glitter for skin» a los ~35,6 s; «golden hour» ~54 s | Cálida y soñadora, famosa; la letra habla de pareja («love of my life»). Encaja mejor con primerizo (ternura) que con los demás. |
| Can't Help Falling in Love – Elvis | ~103 (balada lenta) | 179 s | «I can't help falling in love with you» a los ~21–31 s | La más tierna de todas, pero sin drop ni subida de energía: arriesgada para retención en 13 s. |
Pistas guardadas solo en el scratchpad de la sesión (los .wav pesan 30–40 MB); el original está en Drive.

## Tiempos de lectura (9 dic 2026, noche) — pedido de Sanmi: «los textos se quitan muy rápido»
Regla nueva del script: cada texto dura lo que se tarda en leer = máx(1,8 s; 0,5 s + palabras/3; 0,6 s + caracteres/15) + 0,3 s de margen. Cada texto ocupa exactamente una toma; la toma se ajusta con velocidad 0,55–1× para llegar a ese tiempo; si el ajuste al ritmo acorta una toma, el script la alarga.
| Video | Duración | Tiempo de cada texto (s) | Velocidad de las tomas |
|---|---|---|---|
| 1 espalda | 16,9 s | 5,8 · 4,8 · 2,5 · 3,8 | 0,95 / 0,94 / 0,89 / 0,74 |
| 2 sola | 18,6 s | 5,8 · 4,9 · 3,8 · 4,1 | 0,90 / 0,90 / 0,68 / 0,68 |
| 3 primerizo | 14,0 s | 4,6 · 3,8 · 2,1 · 3,5 | 0,86 / 0,68 / 0,66 / 0,58 |
| 4 prueba | 18,7 s | 5,0 · 4,8 · 4,8 · 4,1 | 1 / 1 / 0,55 / 0,68 |
Antes los textos duraban 1,1–2,0 s en los cierres (a ~4 palabras/s: ilegible). Ahora ~2,4 palabras/s.
Copy recortado (mismo mensaje) porque el clip 3 solo dura 10 s: video 3 y CTA del video 2.

## Calibración de lectura, ronda 3 (9 dic 2026) — «ahora te pasaste de tiempo»
Ronda 1: ~4 palabras/s en los cierres → muy rápido. Ronda 2: ~2,4 palabras/s → demasiado lento. Ronda 3 (actual): 3,2 palabras/s + 0,4 s de reacción + 0,1 s de margen (mínimo 1,8 s) → los textos duran ~2,0–2,9 palabras/s de pantalla. Un solo parámetro: `VEL_LECTURA` en `firmo/scripts/editar_con_editor.js`. Si Sanmi la siente lenta/rápida, se mueve ese número (3,6 = más rápido, 2,8 = más lento).
| Video | Duración | Texto 1 · 2 · 3 · cierre (s) |
|---|---|---|
| 1 espalda | 15,4 s | 5,5 · 4,5 · 2,1 · 3,3 |
| 2 sola | 16,6 s | 5,2 · 4,4 · 3,3 · 3,7 |
| 3 primerizo | 12,3 s | 4,0 · 3,3 · 2,0 · 3,0 |
| 4 prueba | 17,8 s | 5,0 · 4,8 · 4,4 · 3,6 |

## REGLA FIJA (Sanmi, 9 dic): duración original del video — ronda 4
- El video **siempre dura lo mismo que el clip original** (15,03 s los clips 1 y 2, 10,04 s el clip 3): velocidad 1×, sin cámara lenta, sin recortar ni alargar. Lo que se ajusta es **cuánto dura cada texto**.
- Los textos se reparten el tiempo del clip según lo que cuesta leerlos (`VEL_LECTURA` 3,4 palabras/s + 0,3 s de reacción, mínimo 1,8 s); el sobrante va al cierre (hasta +1,8 s) y, si aún sobra, a los demás. Si no caben, se comprimen parejo y se avisa.
- Tomas continuas (sin saltar imagen) y sin ajuste al ritmo, que rompería la continuidad.
| Video | Duración | Tiempo de cada texto (s) | Palabras/s |
|---|---|---|---|
| 1 espalda | 15,0 s | 4,7 · 3,8 · 1,8 · 4,7 | 3,2 · 3,1 · 2,8 · 1,9 |
| 2 sola | 15,0 s | 4,7 · 3,8 · 2,9 · 3,5 | ≈3,1 |
| 3 primerizo | 10,0 s | 3,3 · 2,7 · 1,7 · 2,4 | ≈3,4 (copy recortado: no cabe el original en 10 s) |
| 4 prueba | 15,0 s | 3,8 · 3,2 · 3,8 · 4,1 | ≈3,1 · 2,4 |
Error corregido: un paso de «reparar» alargaba tomas y subía el video 3 a 10,7 s repitiendo imagen; se quitó.

## Ronda 6: textos sincronizados con la letra (música intacta)
- Sanmi aprobó los tiempos de la ronda 5. Se movió solo el texto del beneficio y el cierre a las frases de la canción (diccionario `SYNC` del script).
- v1: beneficio 8,30–11,40 («Here comes the sun»), cierre 11,60. v2: beneficio 8,00–10,60 («You can count on me»), cierre 10,84 («like one, two, three»). v4 (prueba): beneficio 6,66–10,26 («I won't hesitate»), cierre 10,90. v3 sin cambios.
- Comprobado a 30 fps: el texto entra de golpe en el cuadro exacto. Duraciones originales: 15,04 / 15,04 / 10,06 / 15,04 s.

## Ronda 7: ritmo (pulso) en vez de letra
- Sanmi aclaró que la sincronía va con el RITMO de la música y de los clips, no con la letra. Se quitó `SYNC` (letra) y se añadió `BPM`/`pulso()` al script.
- Rejilla de pulsos anclada al Drop (corte 2). Cortes 1 y 3 y las salidas de texto se ajustan al pulso más cercano respetando el tiempo de lectura (4,2 pal/s).
- Entradas de texto: v1 0 · 4,57 · 8,54 (Drop) · 10,31; v2 0 · 4,50 · 8,54 (Drop) · 11,23; v3 0 · 3,54 · 5,95 (Drop) · 7,76; v4 0 · 3,91 · 7,07 (Drop) · 11,02. BPM 136 / 89,1 / 99,4 / 152.

## Ronda 8: posición fija y máximo 2 líneas
- La orilla superior de cada texto queda en el 12 % de la altura (zona segura desde el 8 %), el mismo punto en todos los textos de un video; el texto de 1 línea baja su centro para no mover el primer renglón.
- Un solo tamaño por video, el mayor que deje todos los textos en 2 líneas o menos: 36 / 38 / 38 / 46. Ancho 86 %.

## Ronda 9: hasta 3 líneas, tamaño 44
- Sanmi: con 2 líneas se veía apretado; el tamaño correcto es 42–44. Ahora: tamaño 44, ancho 76 %, hasta 3 líneas, orilla superior fija en el 12 %.
