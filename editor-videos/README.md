# Editor de videos (PWA)

Editor de videos verticales que funciona en el navegador del teléfono y se puede
añadir a la pantalla de inicio como una app. Código propio, hecho desde cero.

## Qué hace
- **Video:** recortar inicio y fin, encuadre (rellenar o barras negras).
- **Audio:** silenciar o bajar el audio original, poner una canción, volumen,
  punto de inicio y **drop** (marcas el drop y eliges en qué segundo del video suena).
- **Textos:** textos con contorno, caja o sin adorno, y comentarios estilo TikTok;
  inicio, fin, altura, tamaño, color y fuente. Biblioteca de textos guardados.
- **Moldes:** guardan textos y ajustes para repetirlos en otros videos. Vienen
  dos de ejemplo (Firmo 15 s y 10 s). Se pueden descargar e importar como copia.
- **Exportar:** 720×1280, 30 fps. MP4 en iPhone/Safari y Chrome reciente; WebM si
  el navegador no sabe MP4. Se graba en tiempo real (dura lo mismo que el video).

## Privacidad
Todo se procesa en el teléfono (canvas + Web Audio + MediaRecorder). Los videos
no se suben a ningún servidor. Moldes y textos se guardan en el almacenamiento
del navegador (`localStorage`).

## Instalar en iPhone
Abre la dirección en **Safari** → **Compartir** → **Añadir a pantalla de inicio**.

## Límites conocidos
- La exportación es en tiempo real: no salgas de la app ni apagues la pantalla.
- Pensado para clips cortos (hasta ~30 s) en 480p–1080p.
- Para guardar en Fotos: **Guardar / Compartir** → **Guardar video**.

## Archivos
`index.html`, `style.css`, `app.js` (toda la lógica), `sw.js` (funciona sin conexión),
`manifest.webmanifest` e íconos. Sin dependencias ni paso de compilación.
