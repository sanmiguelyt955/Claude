# Bajar videos de YouTube, TikTok, Instagram y Facebook (regla de Sanmi, 30 dic 2026)

## 1. Primero, gratis
    python3 -I .claude/skills/video-claude/scripts/ver_video.py "<enlace>" --salida <scratchpad>/vistos
Lo baja con yt-dlp (`pip install "yt-dlp[default]"` si falta) y lo ve. Sin cookies. Si la red contesta «demasiadas seguidas» (error 429), espera 90 s y repite una vez (idea de Sanmi). El «no eres un robot» de YouTube no se arregla esperando: pasa directo a Apify.

## 2. Segunda opcion: Apify, solo si lo gratis no deja
1. `call-actor` con `coder2077/social-media-downloader`, input `{"urls": ["ENLACE"], "youtubeFormat": "1080p"}`, callOptions `{"maxTotalChargeUsd": 0.02}`, waitSecs 45. Acepta varios enlaces y redes a la vez.
2. `get-dataset-items`: comprobar `ok: true` en cada uno y tomar `download_url` (el de YouTube caduca a los 5 minutos). El contador de resultados puede ir atrasado.
3. `curl -fsSL -o <scratchpad>/video.mp4 'download_url'`, comprobar con `ffprobe` y pasar el archivo a `ver_video.py`.

Precio por video, mas 0,00005 USD por ejecucion: TikTok, Instagram y Facebook 0,0001; YouTube 0,00169, dure lo que dure. Nunca `datapipe`: cobra aparte la conexion.

## Probado el 30 dic 2026
| Red | Gratis (yt-dlp) | Apify |
|---|---|---|
| YouTube | 0 de 2: pide comprobar que no es un robot | 1 de 1 (Short); con `coder2077/youtube-video-downloader`, tambien 16 min y 4 h 26 min |
| TikTok | 3 de 3 enlaces | 1 de 1 |
| Instagram | 2 de 3; el tercero dio error 429 y bajo tras esperar 90 s (en otra tanda, 2 de 3 bajaron tras la espera; el otro, Instagram no lo mostro sin sesion) | 2 de 2, incluido el que fallo gratis |
| Facebook | 4 de 4 enlaces | 1 de 1 |

`ver_video.py` completo (cuadros, dB por segundo y voz) con un video de TikTok, Instagram y Facebook. Gratis dio 1080p en Instagram y Facebook; Apify, 720p. No probados: privados, historias y enlaces cortos de compartir.
Apify descartados por precio (USD por video): `epctex` TikTok 0,003; `seemuapps` y `memo23` Instagram 0,005; `apple_yang` Facebook 0,005; `memo23` Facebook 0,05.

## 3. Tercera opcion, solo YouTube: Firecrawl

    python3 -I herramientas/descargar-youtube/descargar.py "https://youtu.be/ID" --salida <scratchpad>   # solo bajar
    python3 -I herramientas/descargar-youtube/descargar.py --creditos   # gratis

Usa Firecrawl, formato `video` de `/v2/scrape` (no esta en el conector MCP, si en su API). **5 creditos por video**, dure lo que dure segun su documentacion. El plan gratis da 1.000 al mes = hasta 200 videos, si no se gastan en busquedas. No se acumulan.

### Probado con Firecrawl
- `dT6Rhxvk8AI` (16:11): 1920x1080, 25 fps, con audio, 113 MB. Firecrawl tardo 25 s y la descarga 1 s.
- De 3 peticiones reales fallaron 2 (`SCRAPE_MEDIA_ACCESS_DENIED`, «temporal, reintentar») y **no se cobraron**. El script reintenta hasta 5 veces.
- Reintentos, archivo repetido y errores: probados con un servidor falso, no con Firecrawl. El 30 dic bajo tambien un Short y un video de 4 h 26 min. No probados: privados o con limite de edad.

**Comparativa con todas las plataformas (30 dic 2026): `docs/kits/2026-12-30-comparativa-ver-youtube.md`.** Apify coder2077 sale mejor en costo y cantidad; Firecrawl, en comodidad.

## Si falla, en este orden
1. Repetir mas tarde (los fallos no cobran).
2. Atajo de iPhone «Bajar para IAs», con el internet de casa.
- vidIQ `vidiq_video_upload` acepta enlaces de YouTube a 0 creditos, pero su norma es «solo videos propios o que se puedan reutilizar»: usarlo solo con los de Sanmi. No probado.
- **treg y Scrapling, descartados** como respaldo (30 dic 2026): `docs/kits/2026-12-30-treg-y-scrapling-frente-a-firecrawl.md`.

## Reglas
- Solo videos publicos y para analizarlos. Sin cookies ni contraseñas. Los videos ajenos no se suben al repo.
- Las condiciones de YouTube limitan las descargas; republicar material ajeno pide permiso.
- «30 fps» = todos los cuadros del original. Si se grabo a 25 fps, hay 25 por segundo.

Fuentes: https://docs.firecrawl.dev/features/scrape · https://www.firecrawl.dev/pricing · https://apify.com/pricing.md
