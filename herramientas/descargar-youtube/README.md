# Descargar videos de YouTube (regla de Sanmi, 30 dic 2026)

## 1. Siempre primero: Apify
1. `call-actor` con `coder2077/youtube-video-downloader`, input `{"urls": ["ENLACE"], "format": "1080p"}`, callOptions `{"maxTotalChargeUsd": 0.02}`, waitSecs 45.
2. `get-dataset-items`: comprobar `ok: true` y tomar `download_url` (caduca a los 5 minutos).
3. `curl -fsSL -o <scratchpad>/video.mp4 'download_url'` y comprobar con `ffprobe`.
4. `python3 -I .claude/skills/video-claude/scripts/ver_video.py <scratchpad>/video.mp4 --salida <scratchpad>/vistos`

0,00174 USD por video, dure lo que dure; 5 USD gratis al mes. Nunca `datapipe`: cobra aparte la conexion.

## 2. Respaldo: Firecrawl

    python3 -I herramientas/descargar-youtube/descargar.py "https://youtu.be/ID" --salida <scratchpad>   # solo bajar
    python3 -I .claude/skills/video-claude/scripts/ver_video.py "https://youtu.be/ID" --salida <scratchpad>/vistos   # bajar y ver
    python3 -I herramientas/descargar-youtube/descargar.py --creditos   # gratis

Usa Firecrawl, formato `video` de `/v2/scrape` (no esta en el conector MCP, si en su API). **5 creditos por video**, dure lo que dure segun su documentacion. El plan gratis da 1.000 al mes = hasta 200 videos, si no se gastan en busquedas. No se acumulan.

## Probado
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
