# media-pulse-mcp

Conector MCP para datos rápidos de **TikTok, Instagram, Facebook y YouTube**. Guarda notas ordenadas en Obsidian.

## Qué hace
| Herramienta | Para qué | Gasta créditos |
|---|---|---|
| `inspect_media_url` | Datos de un video: título, descripción, autor, duración, vistas, me gusta, música y transcripción. Usa yt-dlp **sin cookies** y, si no hay subtítulos, ScrapeCreators. | Solo si usa ScrapeCreators |
| `inspect_profile_metrics` | Perfil y últimos posts: seguidores, bio, enlaces, vistas, me gusta, comentarios, mejor y peor post. | Sí (~2 por consulta) |
| `inspect_post_comments` | Comentarios de un video, para leer objeciones y el lenguaje del público. | Sí |
| `external_catalog_lookup` | Consulta libre a cualquier endpoint de ScrapeCreators (búsquedas, reels, hashtags…). | Según el endpoint |
| `scrapecreators_credit_balance` | Créditos que te quedan. | No |
| `deep_visual_analysis` | No mira cuadros: te da el comando de `ver_video.py`. Así se respeta la regla de 30 fps y audio cada 1000 ms. | No |

**Lo que no hace**:
- No extrae fotogramas ni transcribe con Whisper local: eso lo hace `ver_video.py`.
- No usa Apify, porque ya lo tienes conectado.
- No usa nada de Gemini.

## Cómo guarda en Obsidian
Guarda solo si `OBSIDIAN_VAULT_PATH` apunta a tu bóveda. Sin bóveda (en la nube), te devuelve la nota y la ruta, para guardarla con el conector Obsidian 2.0.

```
investigacion-redes/
  _Indice-Investigacion.md      ← tabla: Fecha | Plataforma | Autor | Tema | Palabras clave / Alias | Ruta
  videos/{plataforma}/AAAA-MM-DD - autor - tema.md
  perfiles/{plataforma}/handle.md   ← cada consulta nueva va ARRIBA; no borra las anteriores
```
- **Cabecera de cada nota:** `Etiquetas:` y `Alias:`, con 5 a 8 sinónimos en español e inglés.
- **Partes de cada nota:**
  1. Ficha rápida, con un resumen de 3 líneas.
  2. Puntos clave.
  3. Datos en bloques cortos con marcas de tiempo.

## Instalar en Windows (hoy)
En PowerShell:
```powershell
git clone -b claude/upbeat-goodall-16hs88 https://github.com/sanmiguelyt955/claude.git "$HOME\claude-repo"
powershell -ExecutionPolicy Bypass -File "$HOME\claude-repo\media-pulse-mcp\instalar_windows.ps1"
```
El instalador hace esto:
- Instala Python (si falta), el entorno `.venv`, las dependencias y ffmpeg.
- Crea `.env` y detecta tu bóveda de Obsidian.
- Registra el conector en **Claude Desktop** (`claude_desktop_config.json`, con respaldo) y en **Claude Code** (`claude mcp add -s user`).
- Corre `server.py --selftest`.

Después:
1. Pega tu `SCRAPECREATORS_API_KEY` en `media-pulse-mcp\.env`.
2. Cierra Claude Desktop por completo (el icono junto al reloj → Salir) y vuelve a abrirlo.

Para actualizar más adelante: `git -C "$HOME\claude-repo" pull` y vuelve a correr el instalador.

## En la nube, gratis (Render o Railway)
- **Render:** New → Blueprint → este repo. Usa `render.yaml`, que tiene `rootDir: media-pulse-mcp`.
  - Pon `SCRAPECREATORS_API_KEY` en las variables de entorno.
  - `MCP_HTTP_TOKEN` se genera solo.
- **Railway:**
  - Root directory: `media-pulse-mcp`.
  - Start: `python server.py --http`.
  - Variables: `SCRAPECREATORS_API_KEY` y `MCP_HTTP_TOKEN` (16 caracteres o más).
- **URL del conector** para Claude (Ajustes → Conectores → personalizado): `https://<tu-servicio>/<MCP_HTTP_TOKEN>/mcp`.
  - Sin el token, responde 404.
  - `/` solo dice «ok», para la revisión de salud.
- **Avisos:**
  - En la capa gratis de Render el servicio se duerme tras unos 15 min sin uso; la primera llamada tarda.
  - Desde servidores de nube, TikTok, Instagram y Facebook suelen bloquear yt-dlp, así que allí la vía principal es ScrapeCreators.

## Pruebas
- `python server.py --selftest`: Python, yt-dlp, ffmpeg, `.env` y bóveda, las herramientas, y un video público.
- `python tests/prueba_local.py`: prueba todo contra un ScrapeCreators falso con los ejemplos oficiales de su API y una bóveda temporal. No gasta créditos.

## Seguridad
- El `.env` nunca se sube (`.gitignore`). El repo es público.
- yt-dlp corre sin cookies. Si algún día hace falta, `YTDLP_COOKIES_FROM_BROWSER` debe apuntar a un perfil **vacío** de Chrome, nunca al de tus cuentas de Firmo.
