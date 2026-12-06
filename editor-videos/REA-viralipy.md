# REA de Viralipy vs. nuestro Editor de videos

Ingeniería inversa de Viralipy (app Electron de EDS Solutions) **solo para entender el flujo**.

## Hecho con la herramienta REA (morluto/rea)

- Herramienta: [REA, Reverse Engineer Anything](https://github.com/morluto/rea), versión 7.0.0, instalada desde npm (`rea-agents`) sin scripts de instalación. Se revisó antes de usarla: el análisis es local y no sube la app a ningún sitio.
- Comando: `rea analyze-javascript-application <app> --source-path …` (solo el código propio de Viralipy: `package.json`, `out/main/*`, `out/preload/index.js`, `out/renderer/index.html` y `out/renderer/assets/index-*.js`). No se analizaron sus 116 MB de librerías.
- Resultado: 1 ventana, 1 puente (`contextBridge`) con **106 funciones**, **107 canales internos** (IPC), 2 protocolos propios.
- Módulos del proceso principal: ajustes, herramientas, ytdlp, diagnóstico, mcpb, miniaturas, servicios, **envío**, **lotes (tandas)**, ocr, **rayosx**, notificaciones, moldes, separación, nube, cuenta, programador, versión, mcp, medio.

### Canales internos (inventario de lo que Viralipy sabe hacer)
| Grupo | Canales | En nuestra app |
|---|---|---|
| canciones | buscar, descargar, detectar, drop, onda, importar, listar, **carpetas, crearCarpeta, mover, etiquetar** | ✅ carpetas + género/sentimiento (v5.8) |
| clips | listar, importar, importarEn, detalle, carpeta, crearCarpeta, metadatos, limpiarMetadatos, **papelera** | ✅ papelera 30 días (v5.8) |
| rayosx | analizar, cancelar, estado, recoger, guardarCortes, guardarEnBiblioteca, **listar, borrar** (historial) | ✅ historial de 10 análisis (v5.8) |
| lotes | generar, listar, cancelar, borrar, copiar | ✅ **Tandas** (v5.7) |
| textos | leer, añadir, borrar (biblioteca de textos) | ✅ «Guardar texto» (v5.8) |
| presets | leer, guardar, borrar (estilos de texto) | ✅ estilos guardados `{nombre, capa}` (v5.8) |
| moldes | listar, guardar, borrar | ✅ |
| separacion | empezar, estado, cancelar, recoger, modelo | ✅ (en el teléfono) |
| programador | conexiones, programar, cancelar, enlaces, avisos, creador-tiktok… | 🟡 (sin publicar automático) |
| envio | iniciar, parar, estado: servidor Wi-Fi con QR para pasar videos del PC al iPhone | 🚫 no hace falta (la app ya vive en el iPhone) |
| avatares | importar, listar | ✅ (Fotos) |
| mcp | estado, alternar, instalar-claude | ✅ (conector con Claude) |
| cuenta, version, ytdlp, sistema | cuenta de usuario, actualizaciones, yt-dlp, diagnóstico | no aplica (PWA) |

### Cómo son las tandas en Viralipy (de `lotes.ts`), y cómo las hicimos
Cada «Procesar todo» crea una tanda `{nombre, fecha, alto, molde, trabajos}`. Cada trabajo tiene `estado` (pendiente → renderizando → hecho, error o cancelado), `progreso` y `piezas` (qué clip va en cada hueco, la canción, los textos y las variantes). Se guardan en `tandas.json`, se listan de la más nueva a la más vieja, y borrar una tanda no borra los videos.
Nuestra versión, escrita desde cero: `ev_tandas` en el teléfono, pestaña **Publicar → Tandas**, botones Ver, Guardar en el teléfono, Abrir en el editor (abre una copia del proyecto con esa combinación) y Quitar la tanda.
No se copió código, imágenes ni marca: todo lo de aquí está construido desde cero para el iPhone (PWA).

Leyenda: ✅ igual o equivalente · 🟡 parcial · ⏳ falta · 🚫 no se hace (bloqueo de plataforma o no aplica a iPhone)

## Pantallas

| Viralipy | Nuestra app | Estado |
|---|---|---|
| Inicio (tarjetas de acciones) | Inicio: «Multiplicar», «Rayos X», proyectos recientes | ✅ |
| Canciones: buscador (YouTube/SoundCloud con yt-dlp `ytsearch10`/`scsearch10`) | Canciones: YouTube, SoundCloud, enlace, Audius, Openverse (mismo método `ytsearch10`/`scsearch10` en nuestro servidor) | 🟡 YouTube: el servidor ya usa Node como motor JS (igual que Viralipy). En Render, YouTube responde 429/403 a la IP del centro de datos → la app baja la versión equivalente de SoundCloud/Audius. Con el «servidor de casa» (laptop o Raspberry Pi, `servidor-canciones/casa`) baja directo: la app lo prueba primero para YouTube (v5.9). |
| Canciones: detector de canción | «Detectar canción» (IA del conector) | ✅ |
| Canciones: fila «Abrir en Drop Editor» | Botón «Abrir en Drop Editor» en cada canción | ✅ |
| Canciones: carpetas, biblioteca pública | Carpetas, género y sentimiento + filtro; multiplicar con «una canción distinta de la carpeta» | ✅ |
| Drop Editor: «Marcar el drop aquí (D)» | Vista Drop: tocar la onda y escuchar desde 2 s antes | ✅ |
| Rayos X: analizar por enlace | Pegar enlace (TikTok, Instagram…) → el servidor baja el video → análisis | ✅ (YouTube: se intenta; si YouTube bloquea al servidor, se elige el archivo) |
| Rayos X: Pocos / Normal / Muchos cortes | Igual (sensibilidad 3/5/8) | ✅ |
| Rayos X: «Volver a analizar» | Igual, sin volver a bajar el video | ✅ |
| Rayos X: corte «A la biblioteca…» | Igual: guarda el corte como clip (mismo archivo, con inicio y fin) en la carpeta que elijas | ✅ |
| Rayos X: textos y proyecto/molde | «Crear molde» y «Abrir como proyecto» | ✅ |
| Fotos de perfil | Vista Fotos | ✅ |
| Estadísticas | Vista Estadísticas | ✅ |
| Programador (calendario, cuentas, TikTok) | Publicar: calendario y registro; sin publicar automático | 🟡 (publicar solo requiere APIs oficiales) |
| Asistente (extensión de Claude Desktop/MCP) | Conexión con Claude (conector «Viralipy 1.0» + moldes) en Ajustes | ✅ |
| Ajustes: apariencia, biblioteca de medios | Tema, servidor de canciones, modelo de IA, datos móviles | ✅ Animaciones: Completas · Equilibradas · Máximo rendimiento (v5.8) |

## Multiplicar (asistente)

| Viralipy | Nuestra app | Estado |
|---|---|---|
| Clips: gancho / cuerpo / showcase, «¿Cuántos…?», Saltar | Igual | ✅ |
| Paso Textos (importar textos, presets) | Paso «Textos» en el asistente: variantes, pegar lista, textos guardados, estilo y cuándo sale | ✅ (v5.9) |
| Paso Canciones | Igual | ✅ |
| Paso Cantidad → «Procesar todo» | Multiplicar en el editor | 🟡 |
| Tandas (lista de videos generados, Al móvil, Enviar al editor) | Publicar → Tandas: Ver, Guardar en el teléfono, Abrir en el editor | ✅ |

## Editor

| Viralipy | Nuestra app | Estado |
|---|---|---|
| Línea de tiempo con pistas (video, encima, audio) | Línea de tiempo de trozos + pistas de audio + encima | 🟡 |
| Cortar en el cabezal (C) | «✂ Cortar en el cabezal (C)» | ✅ |
| Modo goma (E), mute (M) | Quitar trozo, volumen original 0 | 🟡 |
| Extraer audio / Extraer sonido (IA) | «Separar voz/música» (IA en el teléfono) | ✅ |
| Encima: «Ventana» (caja de reacción) | Encima: redondeada, recta, círculo, con borde | ✅ |
| Encima: B-roll (pantalla completa) | Forma «B-roll (pantalla completa)» | ✅ |
| Texto tipo caption + presets de texto | Tipo «Caption» + estilos guardados | ✅ |
| Caja de texto: color, contorno, ancho máximo | Color de caja, color de contorno, ancho máximo % | ✅ |
| Tapar texto | Tapar | ✅ |
| Limpiar metadatos | El video exportado sale nuevo del lienzo (sin metadatos del original) | ✅ |
| Emojis | Teclado del iPhone | ✅ |
| Exportar 9:16 | 720p / 1080p / 2K / 4K vertical | ✅ |

## Lo que falta (siguientes tandas)
1. Encender el servidor de casa en la laptop o en una Raspberry Pi (guía en `servidor-canciones/casa/LEEME.md`) — lo hace Sanmi con el equipo.
2. Instalar REA en la laptop (`npx rea-agents setup`) — pendiente, cuando Sanmi use la laptop.

## YouTube: qué encontró REA y qué pasó (dic 2026)
- Viralipy llama a yt-dlp con `--no-update --js-runtimes node:<ruta>` y **sin cookies**: YouTube exige resolver retos de JavaScript.
- Nuestro servidor ahora instala `yt-dlp[default]` + Node y pasa `--js-runtimes node`. En este contenedor bajó el audio bien (3,4 MB).
- En Render (`/CLAVE/estado?url=…`): Node 22 detectado, pero YouTube responde **429 Too Many Requests / 403** → bloqueo por IP de nube. Viralipy no lo sufre porque corre en la computadora del usuario.
