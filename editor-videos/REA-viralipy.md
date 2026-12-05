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
| canciones | buscar, descargar, detectar, drop, onda, importar, listar, **carpetas, crearCarpeta, mover, etiquetar** | ✅ salvo carpetas/etiquetas ⏳ |
| clips | listar, importar, importarEn, detalle, carpeta, crearCarpeta, metadatos, limpiarMetadatos, **papelera** | ✅ (papelera ⏳) |
| rayosx | analizar, cancelar, estado, recoger, guardarCortes, guardarEnBiblioteca, **listar, borrar** (historial) | ✅ (historial de análisis ⏳) |
| lotes | generar, listar, cancelar, borrar, copiar | ✅ **Tandas** (v5.7) |
| textos | leer, añadir, borrar (biblioteca de textos) | ⏳ |
| presets | leer, guardar, borrar (estilos de texto) | ⏳ |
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
| Canciones: buscador (YouTube/SoundCloud con yt-dlp `ytsearch10`/`scsearch10`) | Canciones: YouTube, SoundCloud, enlace, Audius, Openverse (mismo método `ytsearch10`/`scsearch10` en nuestro servidor) | ✅ (YouTube: busca, pero la descarga la bloquea YouTube → se baja la versión equivalente de SoundCloud/Audius) |
| Canciones: detector de canción | «Detectar canción» (IA del conector) | ✅ |
| Canciones: fila «Abrir en Drop Editor» | Botón «Abrir en Drop Editor» en cada canción | ✅ |
| Canciones: carpetas, biblioteca pública | Una sola biblioteca | ⏳ carpetas de canciones |
| Drop Editor: «Marcar el drop aquí (D)» | Vista Drop: tocar la onda y escuchar desde 2 s antes | ✅ |
| Rayos X: analizar por enlace | Pegar enlace (TikTok, Instagram…) → el servidor baja el video → análisis | ✅ (YouTube 🚫: hay que elegir el archivo) |
| Rayos X: Pocos / Normal / Muchos cortes | Igual (sensibilidad 3/5/8) | ✅ |
| Rayos X: «Volver a analizar» | Igual, sin volver a bajar el video | ✅ |
| Rayos X: corte «A la biblioteca…» | Igual: guarda el corte como clip (mismo archivo, con inicio y fin) en la carpeta que elijas | ✅ |
| Rayos X: textos y proyecto/molde | «Crear molde» y «Abrir como proyecto» | ✅ |
| Fotos de perfil | Vista Fotos | ✅ |
| Estadísticas | Vista Estadísticas | ✅ |
| Programador (calendario, cuentas, TikTok) | Publicar: calendario y registro; sin publicar automático | 🟡 (publicar solo requiere APIs oficiales) |
| Asistente (extensión de Claude Desktop/MCP) | Conexión con Claude (conector «Viralipy 1.0» + moldes) en Ajustes | ✅ |
| Ajustes: apariencia, biblioteca de medios | Tema, servidor de canciones, modelo de IA, datos móviles | 🟡 ⏳ animaciones |

## Multiplicar (asistente)

| Viralipy | Nuestra app | Estado |
|---|---|---|
| Clips: gancho / cuerpo / showcase, «¿Cuántos…?», Saltar | Igual | ✅ |
| Paso Textos (importar textos, presets) | Textos dentro del molde/editor, variantes con «‖» | 🟡 ⏳ paso propio en el asistente |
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
| Texto tipo caption + presets de texto | Textos y comentarios | ⏳ tipo caption y presets |
| Caja de texto: color, contorno, ancho máximo | Parcial | ⏳ |
| Tapar texto | Tapar | ✅ |
| Limpiar metadatos | El video exportado sale nuevo del lienzo (sin metadatos del original) | ✅ |
| Emojis | Teclado del iPhone | ✅ |
| Exportar 9:16 | 720p / 1080p / 2K / 4K vertical | ✅ |

## Lo que falta (siguientes tandas)
1. Biblioteca de textos (`textos:*`) y presets de estilo (`presets:*`).
2. Texto tipo caption y presets de estilo; color, contorno y ancho máximo de la caja.
3. Paso «Textos» en el asistente de multiplicar.
4. Carpetas y etiquetas de canciones.
5. Papelera de clips e historial de análisis de Rayos X.
6. Animaciones en Ajustes.
