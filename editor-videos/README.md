# Editor de videos (PWA) · v5

Editor de videos verticales para el iPhone, hecho desde cero con código propio.
Sigue el mismo flujo de trabajo que Viralipy (gancho → cuerpo → showcase, drop y
multiplicar), pero no usa su código, su marca ni sus imágenes.

App: https://sanmiguelyt955.github.io/Claude/editor-videos/

```mermaid
flowchart LR
  subgraph App["📱 App en el iPhone (GitHub Pages)"]
    Clips["Clips<br/>(carpetas)"] --> As["Asistente<br/>gancho · cuerpo · showcase"]
    Can["Canciones<br/>(buscar, enlace, archivo)"] --> Drop["Drop Editor"]
    As --> Ed["Editor<br/>(línea de tiempo)"]
    Drop --> Ed
    Ed --> Exp["Exportar<br/>480 / 720 / 1080 / 2K / 4K"]
    Ed --> Mult["Multiplicar<br/>(sin repetir combinación)"]
    Exp --> Pub["Publicar<br/>programador + estadísticas"]
    Mult --> Pub
    RX["Rayos X<br/>cortes · textos · canción"] --> Ed
  end
  RX -- "cuadros y audio" --> IA["🧠 IA del conector<br/>(Workers AI: visión + Whisper)"]
  IA -- "verificar letra" --> LR["lrclib.net"]
  Can -- "música libre" --> AU["Audius / Openverse"]
  App -- "moldes y textos" --> Con["☁️ Conector<br/>(Cloudflare Worker + KV)"]
  Claude["🤖 Claude"] -- "MCP: crear y cambiar moldes" --> Con
  App -- "buscar / bajar canción" --> Srv["🎵 Servidor de canciones<br/>(yt-dlp en Render)"]
  App -- "1.ª vez: modelo IA (67 MB)" --> HF["Hugging Face"]
```

## Secciones
- **Inicio:** proyectos recientes, «Nuevo proyecto», «Usar molde» y «Multiplicar».
- **Asistente (4 pasos):** eliges los clips de **gancho**, **cuerpo** y **showcase** (y
  cuántos de cada parte van en cada video), y luego la canción.
- **Editor:** vista previa 9:16, línea de tiempo con colores por parte y la canción debajo.
  - **Clip:** parte, inicio y fin, velocidad, zoom, volumen, mover, cambiar, duplicar,
    quitar y **separar voz/música** (IA en el teléfono, MDX-Net Kim_Vocal_2).
  - **Textos:** rótulos y comentarios estilo TikTok con foto de perfil. Biblioteca de
    textos. Variantes con `opción 1||opción 2` (cada video del lote usa una).
  - **Audio:** volumen de los clips y de la canción. El **drop** cae solo al empezar el showcase.
  - **Tapar:** zonas difuminadas o de color (marcas de agua, por ejemplo), que se arrastran en la vista previa.
  - **Multiplicar:** combina los clips de cada parte y nunca repite una combinación ya usada.
    Canción: la del proyecto, al azar, en orden o ninguna. Al final, «Guardar / Compartir todos».
  - **Extras:** clips o imágenes **encima** del video (arrastrar y cambiar tamaño, forma redonda,
    recta o círculo, borde blanco), **efectos de sonido** hechos en el teléfono (whoosh, pop,
    impacto, subida, clic, ding; «en cada corte» los pone solos), **otra canción** encima y
    **grabar tu voz** mientras ves el video.
  - **Exportar:** 480p, 720p, 1080p, **2K o 4K**, 30 fps. MP4 en iPhone y Chrome reciente; WebM si no.
    2K/4K tardan más y gastan batería: en iPhones viejos usa 1080p.
- **Clips:** biblioteca con carpetas y miniaturas.
- **Canciones:** buscar en **Audius** (directo desde el teléfono), **SoundCloud** (servidor) o
  **música libre Creative Commons** (Openverse), pegar enlace (TikTok, Instagram…) o subir archivo.
  **♫ Detectar canción:** subes un video o audio y la IA escucha la letra y busca qué canción es.
- **Rayos X:** eliges un video que funcionó. El teléfono encuentra los **cortes** (y adivina
  gancho, cuerpo y showcase), la IA **lee los textos** con su segundo y su altura, y reconoce la
  **canción**. Lo corriges y lo guardas como **molde** o lo abres como **proyecto**.
- **Publicar:** cada video exportado o multiplicado queda aquí con su combinación de clips.
  - **Programador:** fecha, red y texto; recordatorio para el Calendario (.ics con alarma),
    «Compartir ahora» (abre TikTok/Instagram con el video y copia el texto) y «Marcar publicado».
    Un punto rojo en el menú avisa cuando toca publicar.
  - **Estadísticas:** anotas vistas, likes, comentarios y compartidos (o se lo pides a Claude con
    vidIQ/Metricool) y ves **qué gancho, cuerpo, showcase y canción** funcionan mejor.
- **Drop Editor:** tocas la onda donde «rompe» la canción y la escuchas desde 2 s antes.
- **Fotos:** fotos de perfil (mujer/hombre) para los comentarios (en el teléfono, desde Ajustes).
- **Ajustes:** tema claro/oscuro, conexiones y moldes (descargar e importar copia).

## Conector con Claude (`conector/worker.js`)
Cloudflare Worker `editor-videos` con KV. La clave secreta va en la ruta y **no** está en el repositorio:
- `https://editor-videos.sanmiguelyt955.workers.dev/<CLAVE>/mcp`: en Claude, **Configuración →
  Conectores → Añadir conector personalizado**. Herramientas: `listar_moldes`, `leer_molde`,
  `crear_molde`, `guardar_molde`, `anadir_capa`, `borrar_molde`, `listar_textos`,
  `guardar_texto`, `borrar_texto`, `listar_publicaciones`, `guardar_publicacion`. Los moldes
  guardan `estructura`, `texts`, `tapas` y `music`.
- `POST /<CLAVE>/api/ocr` (hasta 12 cuadros) y `POST /<CLAVE>/api/detectar` (audio WAV 16 kHz):
  la IA de Cloudflare (Workers AI, plan gratis) lee textos (Mistral Small 3.1) y escucha la letra
  (Whisper large v3 turbo). Qwen propone la canción y **lrclib.net** comprueba la letra.
  Si algún día se contrata AudD, basta con añadir el secreto `AUDD` al Worker.
- `https://editor-videos.sanmiguelyt955.workers.dev/<CLAVE>`: en la app, en **Ajustes →
  Conexiones**. Se sincroniza al abrir y al cambiar algo. Gana la versión más nueva de cada
  molde, y lo que se borra no vuelve.

## Servidor de canciones (`servidor-canciones/`)
Python + yt-dlp en Docker, publicado en Render (plan gratis) con la variable secreta `CLAVE`.
- `/<CLAVE>/buscar?q=`: busca en SoundCloud y devuelve hasta 8 resultados.
- `/<CLAVE>/descargar?url=`: devuelve solo el audio.

El plan gratis se duerme tras 15 min sin uso, así que la primera petición tarda ~1 min.
YouTube bloquea los servidores en la nube y no se intenta saltar ese bloqueo. Usa solo audio
que tengas derecho a usar.

## Datos móviles
- La app (~200 KB) queda guardada en el teléfono: abrirla y editar, exportar o multiplicar **no gasta datos**,
  y funciona sin conexión. Solo cuando hay una versión nueva se baja otra vez, una vez.
- Gastan datos solo: buscar, escuchar y bajar canciones, Rayos X / detectar canción (envía unos cuadros pequeños
  y 18 s de audio), sincronizar (pocos KB) y, la primera vez, el modelo para separar voz (67 MB, queda guardado).
- **YouTube:** su audio no se baja (bloquea los servidores en la nube y no se salta). Al pegar un enlace de
  YouTube, la app lee el título y busca la misma canción en SoundCloud y Audius.

## Privacidad
Clips, canciones, fotos y videos se quedan en el teléfono (IndexedDB). Solo los moldes y los
textos viajan al conector, y solo si lo configuras.

## Instalar en iPhone
Abre la dirección en **Safari** → **Compartir** → **Añadir a pantalla de inicio**.

## Lo que aún no tiene (respecto a Viralipy)
- **Detectar canciones instrumentales** (sin letra): necesita una huella de audio de pago
  (AudD: prueba gratis de 300 consultas en 14 días; después unos 5 USD por cada 1000).
  No se contrata sin el «sí» de Sanmi.
- **Publicar solo, sin tocar nada:** TikTok e Instagram piden una app aprobada. Por ahora se
  publica con «Compartir ahora» en un toque.
- **YouTube** bloquea los servidores en la nube y no se intenta saltar ese bloqueo.

## Límites conocidos
- La exportación es en tiempo real: no salgas de la app ni apagues la pantalla.
- Pensado para clips cortos (hasta ~60 s).
- Separar voz/música usa mucha memoria. En iPhones viejos puede fallar con clips largos.
- Probado de punta a punta en Chromium con pantalla y navegador de iPhone (asistente, extras,
  exportar 2K, multiplicar, Publicar, Rayos X con la IA real y búsqueda en Audius).
  Falta probarlo en un iPhone real.
- Rayos X: la altura de los textos que da la IA es aproximada; revísala antes de guardar.

## Archivos
`index.html`, `style.css`, `app.js` (lógica), `extras.js` (Extras, Rayos X, Publicar y música), `separador.js` (IA de separación en un worker),
`sw.js` (sin conexión), `manifest.webmanifest`, íconos, `conector/`, `servidor-canciones/`.
No hay paso de compilación.
