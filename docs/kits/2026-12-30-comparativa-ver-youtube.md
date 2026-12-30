# Comparativa: todas las plataformas con el mismo video de YouTube (30 dic 2026)

Video `dT6Rhxvk8AI` (16:11, 25 fps). **Regla de Sanmi: «ver» = bajar el archivo y mirar todos sus cuadros, del segundo 0 al final, con el audio cada 1000 ms y sus decibelios.** Resumen o transcripcion no cuenta.

**Recomendado: Apify `coder2077/youtube-video-downloader`. Respaldo: Firecrawl.**

## Cumplen
| | Apify coder2077 | Firecrawl |
|---|---|---|
| Tiempo | 2 s + 10 s de descarga (sin contar los pasos de Claude) | 18 s, un solo comando |
| Costo real | 0,00174 USD (leido en la cuenta) | 5 creditos |
| Al mes gratis | 5 USD = ~2.870 | 1.000 creditos = 200 |
| Quedaban el 30 dic | ~2.750 (hasta 14 ene) | 71 (hasta 3 ene) |
| Fallos | 4 de 4 enlaces dados, 3 de 3 bajados | 29 dic: 2 de 3 peticiones; 30 dic: 2 de 2 |
| Archivo | 1080p, h264+aac, 113 MB | 1080p, h264+opus, 113 MB |

- Los 24.277 cuadros decodificados son identicos en los dos (framemd5). Decibelios por segundo: diferencia media 0,25 dB; hasta 10 dB en un segundo muy bajo (audio en otro formato).
- Short `DkJAY44ZxbU` (27 s, 30 fps): bajado con los dos; el de Apify pasado entero por `ver_video.py`: 819 cuadros, audio y voz.
- Apify: enlace de 5 minutos; bajarlo con `curl -o x.mp4` y dar el archivo a `ver_video.py`. Depende de un tercero (fastsaver.io).

## No cumplen
| Plataforma | Resultado |
|---|---|
| Apify `datapipe` | 403, no bajo |
| yt-dlp directo | «confirm you're not a bot» |
| video-nube `ver_youtube` | bloqueado: portada y 3 cuadros |
| vidIQ `video_watch` | 25 creditos: resumen en 7 escenas. Quedaban unos 50 videos entre 10 cuentas |
| WayinVideo `create_notes` | resumen con minutos, sin archivo; dijo `cost_usage: 0` |
| Tavily `tavily_extract` | transcripcion completa con tiempos en 1 s, 0 creditos segun su respuesta |
| Exa | ficha y transcripcion traducida al ingles |
| TinyFish | solo el pie de pagina |
| Higgsfield | sin creditos |
| YTAPI | sin creditos |
| Memories.ai | saldo -40 USD y no acepta enlaces de YouTube |

No probados: treg (pide cuenta), Scrapling (sin descargador, 429 el mismo dia), vidIQ `video_upload` (solo videos propios), Gemini (norma), Picsart (5 creditos, pide archivo). Otros descargadores de Apify, solo precio calculado para este video: memo23 ~0,15; thenetaji ~0,29; utils ~0,43; marielise ~0,51; dami ~0,57; streamers ~0,68; epctex ~0,73 USD.

Tope real por dia: la voz con Cloudflare da ~214 min al dia (unos 13 videos como este); despues, Whisper local.

## Video largo: 4 h 26 min (30 dic 2026), `rfscVS0vtbw`
| | Apify coder2077 | Firecrawl |
|---|---|---|
| Costo | 0,00174 USD (igual que uno de 16 min) | 5 creditos (igual) |
| Tiempo | 14 s + 10 s de descarga | 49 s |
| Archivo | 720p, 30 fps, 424 MB, completo | 720p, 30 fps, 401 MB, completo |

- **Los dos cobran por video, no por duracion.** Solo se comprobo la descarga; no se miro entero.
- **Gasto de Apify del ciclo (15 dic-14 ene): 0,21 USD.** De eso, 0,19 USD son 4 intentos con OTRO descargador, `datapipe` (cobra aparte la conexion, 8 USD por GB; el del 30 dic fallo y aun asi costo 0,006). Los 8 videos con coder2077 costaron 0,014 USD. **No usar `datapipe`**, aunque la skill `descargar-videos-youtube` lo ponga de respaldo.
- Correccion: las pruebas del 30 dic costaron 0,016 USD en Apify, no 0,007.
- Tope real con videos largos: mirar. 16 min fueron 67 hojas; 4 h 26 min serian unas 1.100 (calculo proporcional, no medido). La voz en la nube da ~214 min al dia.
