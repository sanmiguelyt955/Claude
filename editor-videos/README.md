# Editor de videos (PWA) · v4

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
    Ed --> Exp["Exportar<br/>480 / 720 / 1080"]
    Ed --> Mult["Multiplicar<br/>(sin repetir combinación)"]
  end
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
  - **Exportar:** 480p, 720p o 1080p, 30 fps. MP4 en iPhone y Chrome reciente; WebM si no.
- **Clips:** biblioteca con carpetas y miniaturas.
- **Canciones:** buscar (SoundCloud), pegar enlace (TikTok, Instagram…) o subir archivo.
- **Drop Editor:** tocas la onda donde «rompe» la canción y la escuchas desde 2 s antes.
- **Fotos:** fotos de perfil (mujer/hombre) para los comentarios.
- **Ajustes:** tema claro/oscuro, conexiones y moldes (descargar e importar copia).

## Conector con Claude (`conector/worker.js`)
Cloudflare Worker `editor-videos` con KV. La clave secreta va en la ruta y **no** está en el repositorio:
- `https://editor-videos.sanmiguelyt955.workers.dev/<CLAVE>/mcp`: en Claude, **Configuración →
  Conectores → Añadir conector personalizado**. Herramientas: `listar_moldes`, `leer_molde`,
  `crear_molde`, `guardar_molde`, `anadir_capa`, `borrar_molde`, `listar_textos`,
  `guardar_texto`, `borrar_texto`. Los moldes guardan `estructura`, `texts`, `tapas` y `music`.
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

## Privacidad
Clips, canciones, fotos y videos se quedan en el teléfono (IndexedDB). Solo los moldes y los
textos viajan al conector, y solo si lo configuras.

## Instalar en iPhone
Abre la dirección en **Safari** → **Compartir** → **Añadir a pantalla de inicio**.

## Lo que aún no tiene (respecto a Viralipy)
- **Rayos X:** detectar cortes y textos de un video ajeno. Necesita un servidor con OCR.
- **Detectar canción:** necesita una API de reconocimiento de pago.
- **Estadísticas y Programador:** necesitan conectar cuentas de redes sociales.
- **Otros:** clips superpuestos, pistas de audio extra y exportar en 2K/4K.

## Límites conocidos
- La exportación es en tiempo real: no salgas de la app ni apagues la pantalla.
- Pensado para clips cortos (hasta ~60 s).
- Separar voz/música usa mucha memoria. En iPhones viejos puede fallar con clips largos.
- Probado de punta a punta en Chromium (asistente, exportar y multiplicar 3 videos).
  Falta probarlo en un iPhone real.

## Archivos
`index.html`, `style.css`, `app.js` (lógica), `separador.js` (IA de separación en un worker),
`sw.js` (sin conexión), `manifest.webmanifest`, íconos, `conector/`, `servidor-canciones/`.
No hay paso de compilación.
