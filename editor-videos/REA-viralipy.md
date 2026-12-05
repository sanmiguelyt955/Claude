# REA de Viralipy vs. nuestro Editor de videos

Ingeniería inversa de Viralipy (app Electron de EDS Solutions) **solo para entender el flujo**.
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
| Tandas (lista de videos generados, Al móvil, Enviar al editor) | Videos guardados | ⏳ historial de tandas |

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
1. Tandas: historial de cada «Procesar todo» con sus videos (Al móvil / Enviar al editor).
2. Texto tipo caption y presets de estilo; color, contorno y ancho máximo de la caja.
3. Paso «Textos» en el asistente de multiplicar.
4. Carpetas de canciones.
5. Animaciones en Ajustes.
