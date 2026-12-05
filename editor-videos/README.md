# Editor de videos (PWA)

Editor de videos verticales que funciona en el navegador del teléfono y se puede
añadir a la pantalla de inicio como una app. Código propio, hecho desde cero.

```mermaid
flowchart LR
  Cel["📱 App en el iPhone<br/>(GitHub Pages)"] -- "moldes y textos" --> Con["☁️ Conector<br/>(Cloudflare Worker + KV)"]
  Claude["🤖 Claude Desktop / claude.ai"] -- "MCP: crear y cambiar moldes" --> Con
  Cel -- "enlace de canción (opcional)" --> Srv["🎵 Servidor de canciones<br/>(yt-dlp en Render)"]
  Cel -- "1.ª vez: modelo de IA (67 MB)" --> HF["Hugging Face"]
```

## Qué hace
- **Video:** recortar inicio y fin, encuadre (rellenar o barras negras).
- **Audio:** silenciar o bajar el audio original, poner una canción, volumen,
  punto de inicio y **drop** (marcas el drop y eliges en qué segundo del video suena).
- **Separar voz y música** (IA en el teléfono, modelo MDX-Net Kim_Vocal_2): deja
  solo la voz o solo la música del clip, y la música se puede guardar como canción.
  La primera vez baja el modelo (67 MB) y lo guarda. Tarda ~10 s por segundo de audio.
- **Canción por enlace:** pega un enlace a un archivo de audio. Para enlaces de
  TikTok/Instagram/YouTube hace falta el servidor de canciones (ver abajo).
- **Textos:** con contorno, caja o sin adorno, y comentarios estilo TikTok;
  inicio, fin, altura, tamaño, color y fuente. Biblioteca de textos guardados.
  Variantes: escribe `opción 1||opción 2||opción 3` y cada video del lote usa una.
- **Moldes:** guardan textos y ajustes para repetirlos. Vienen Firmo 15 s y 10 s.
- **Biblioteca de clips:** carpetas, miniaturas, marcar varios. Canciones guardadas con su drop.
- **Lote:** un molde + muchos clips → muchos videos de una vez (canción fija, al azar
  o una distinta por video; duración máxima). Al final, «Guardar / Compartir todos».
- **Exportar:** 720×1280, 30 fps. MP4 en iPhone/Safari y Chrome reciente; WebM si no.
  Se graba en tiempo real.

## Conector con Claude (`conector/worker.js`)
Cloudflare Worker `editor-videos` con KV. Dos direcciones, las dos con una clave secreta
en la ruta (la clave NO está en el repositorio):
- `https://editor-videos.sanmiguelyt955.workers.dev/<CLAVE>/mcp` → en Claude:
  **Configuración → Conectores → Añadir conector personalizado**.
  Herramientas: `listar_moldes`, `leer_molde`, `crear_molde`, `guardar_molde`,
  `anadir_capa`, `borrar_molde`, `listar_textos`, `guardar_texto`, `borrar_texto`.
- `https://editor-videos.sanmiguelyt955.workers.dev/<CLAVE>` → en la app:
  **Moldes → Conexiones → Conexión con Claude**. Se sincroniza al abrir y al cambiar algo.

Fusión: gana la versión más nueva de cada molde; lo borrado no revive.

## Servidor de canciones (`servidor-canciones/`)
Python + yt-dlp con Dockerfile. Publicado en Render (plan gratis) como
`servidor-canciones-editor`, con la variable secreta `CLAVE`. En la app se pega
`https://servidor-canciones-editor.onrender.com/<CLAVE>` en **Moldes → Conexiones →
Servidor de canciones**. El plan gratis se duerme tras 15 min sin uso (la primera
descarga tarda ~1 min). YouTube bloquea servidores en la nube. Descarga solo audio que tengas
derecho a usar.

## Privacidad
Videos, clips y canciones se procesan y guardan en el teléfono (IndexedDB). Solo los
moldes y textos viajan al conector si lo configuras.

## Instalar en iPhone
Abre la dirección en **Safari** → **Compartir** → **Añadir a pantalla de inicio**.

## Límites conocidos
- La exportación es en tiempo real: no salgas de la app ni apagues la pantalla.
- Pensado para clips cortos (hasta ~60 s) en 480p–1080p.
- Separar voz/música usa mucha memoria; en iPhones viejos puede fallar con clips largos.
- Probado en Chromium de escritorio; falta probar en un iPhone real.

## Archivos
`index.html`, `style.css`, `app.js` (lógica), `separador.js` (IA de separación en un
worker), `sw.js` (sin conexión), `manifest.webmanifest`, íconos, `conector/`,
`servidor-canciones/`. Sin paso de compilación.
