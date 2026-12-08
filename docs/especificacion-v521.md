# Especificación v5.21 — Auditoría de `morluto/rea` y brechas de editor-videos

Fecha: 2026-12-08 · Base comparada: editor-videos **v5.20**
Método: clon superficial (`--depth 1`, commit `15eb0b4`) en `/tmp/rea-audit`, ya borrado. Leí el README, la estructura de
`src/`, `docs/`, `examples/` y `website/` y busqué términos de edición de video. **No se copió código fuente.**

---

## 1. Hallazgo principal: `rea` no es un editor de video

`morluto/rea` («REA: Reverse Engineer Anything») es un **kit de ingeniería inversa para agentes de IA**, no un editor
de video. Funciona como servidor MCP y como CLI (`rea-agents`). Un agente lo usa para inspeccionar programas sin tener su
código fuente, explicar cómo funciona una función y mostrar la evidencia de cada conclusión.

Lo que se buscó y **no existe** en el repositorio:

| Capacidad buscada | Resultado |
|---|---|
| Herramientas o flujos de edición de video | No hay |
| Estructura de UI de editor (visor, timeline, barra inferior, paneles) | No hay; la única interfaz es el sitio de documentación |
| Animaciones o transiciones de clips o textos | No hay |
| Línea de tiempo, pistas, cabezal, zoom | No hay. Las coincidencias de «timeline» o «transition» son líneas de tiempo de eventos de depuración (CDP, Playwright, Frida) y estados de máquinas internas |
| Audio: mezcla, forma de onda, sincronización musical | No hay. Solo lee **cabeceras** de contenedores (Ogg Opus, RIFF/XMA2) sin decodificar el audio |
| Renderizado o exportación de video | No hay. Reconoce la cabecera de Bink 2 (formato de videojuegos) pero no decodifica cuadros |

**Conclusión honesta:** no hay capacidades de edición que traducir. Las secciones 2 y 3 describen lo que `rea` sí hace,
en términos neutros, y para qué nos podría servir. La sección 4 hace el cruce pedido con nuestra app, usando como
referencia el nivel de un editor móvil profesional actual. Ese criterio es **mío, no sale de `rea`**, y lo marco así.

---

## 2. Qué hace `rea`, en términos técnicos neutros

| Área | Descripción neutra |
|---|---|
| Arquitectura | Servidor MCP local en TypeScript/Node.js más una CLI con los mismos comandos. El agente llama herramientas; el análisis corre en la máquina del usuario |
| Binarios nativos | Se conecta a desensambladores y descompiladores ya instalados (Hopper, Ghidra, IDA, Rizin y otros) para listar funciones, cadenas y referencias y leer instrucciones |
| Apps JavaScript y Electron | Desempaqueta paquetes (por ejemplo `asar`), localiza módulos y sigue el flujo de una función |
| Navegador y web | Controla Chromium por Playwright y el protocolo CDP: graba sesiones, eventos de red, service workers y estado del DOM, y comprueba que la captura esté completa |
| Instrumentación en vivo | Engancha funciones en tiempo de ejecución con Frida, el inspector de V8 o GDB |
| Otras plataformas | APK de Android (apktool, adb, firmas), ensamblados .NET, bytecode de Python y Java, WebAssembly, firmware UEFI y contratos EVM |
| Archivos multimedia | Inventario de cabeceras de contenedores (Ogg Opus, RIFF/XMA2, Bink 2, caché de Vulkan): campos declarados y regiones de bytes, sin decodificar el contenido |
| Evidencia | Cada conclusión registra los datos que la apoyan y sus limitaciones (un libro de evidencias por investigación) |
| Entornos de práctica | Reproduce localmente una sesión web grabada para que un agente ensaye una tarea y la verifique |

---

## 3. ¿Nos sirve `rea` para el editor?

- **Como producto que imitar, no.** No tiene timeline, transiciones, audio ni render.
- **Como herramienta, solo con condiciones.** Su análisis de apps web y JavaScript permitiría estudiar cómo resuelve
  algo un editor web (por ejemplo, cómo dibuja la onda o cómo exporta). Dos reglas:
  1. Úsalo solo con software cuya licencia lo permita (código abierto o tu propio software). Los términos de editores
     comerciales como CapCut, Edits o InShot suelen prohibir la ingeniería inversa.
  2. Igual que en esta tarea, convierte lo aprendido en una especificación propia; nunca copies su código.
- **Alternativa mejor y sin riesgo:** estudiar editores de **código abierto** y la documentación de las APIs del
  navegador (WebCodecs, Web Audio, OffscreenCanvas). Si quieres, en una próxima tarea busco proyectos abiertos que sí
  sean editores de video en el navegador y los audito igual que este.

---

## 4. Cruce con editor-videos v5.20 (referencia: editor móvil profesional, criterio propio)

Leyenda: ✅ ya lo tenemos · 🟡 existe pero hay que mejorarlo · ❌ falta

### 4.1 Barra inferior y paneles

| Función | Estado | Qué hacer y por qué |
|---|---|---|
| Barra de 7 herramientas + «Más» con cajones | ✅ | — |
| Barra contextual al seleccionar clip, texto o capa | ✅ | — |
| Estados claros de la barra (reposo → herramienta abierta → objeto seleccionado → edición fina) | 🟡 | Definir una máquina de estados explícita (`reposo`, `herramienta`, `seleccion`, `ajuste`) en vez de banderas sueltas. Así el botón «volver» siempre lleva al estado anterior y no se abren dos paneles a la vez |
| Panel con altura ajustable (arrastrar el asa del panel: media altura o completa) | ❌ | Gesto vertical con *pointer events* y posiciones fijas (40 %, 75 %). Da más espacio a listas largas sin tapar siempre el visor |
| Ajustes finos con rueda numérica o «scrubber» horizontal (tamaño, giro, opacidad) | ❌ | Un control de arrastre horizontal con marcas es más preciso con el pulgar que un deslizador pequeño |
| Vista previa en vivo mientras se mueve un ajuste | 🟡 | Redibujar con `requestAnimationFrame` durante el arrastre y guardar en el historial solo al soltar |

### 4.2 Línea de tiempo

| Función | Estado | Qué hacer y por qué |
|---|---|---|
| Zoom, cabezal central, tira de fotogramas, onda y pin del drop | ✅ | — |
| Zoom con pellizco de dos dedos sobre la timeline | ❌ | Hoy solo hay botones −/+. Pellizcar es el gesto que todo usuario móvil espera |
| Recortar clips arrastrando los bordes | ✅ | — |
| Imán al cabezal, a los bordes de clip y a los golpes de la música | 🟡 | Hay imán en el visor y en parte de la timeline; falta pegar los cortes a los **golpes de la canción** (ver 4.4) |
| Reordenar clips arrastrándolos (mantener pulsado y soltar) | 🟡 | Revisar que muestre un hueco de destino y vibre (`navigator.vibrate`) al pasar entre clips |
| Dividir clip en el cabezal | 🟡 | Comprobar que esté a un toque en la barra contextual |
| Varias pistas de superposición visibles (capas, stickers, audio extra) | 🟡 | Hoy están textos, clips y canción. Faltan filas propias para superpuestos y audio extra, cada una con su color |
| Fotogramas clave (keyframes) de posición, escala, giro y opacidad | ❌ | Rombos en la pista del objeto e interpolación lineal o con curva entre ellos. Es lo que permite zooms y movimientos «pro» |
| Velocidad del clip con rampas | 🟡 | Ya hay velocidad (`playbackRate`); faltan rampas (lento → rápido) para el momento del drop |
| Miniaturas por tiempo exacto con `requestVideoFrameCallback` o WebCodecs | ❌ | Hoy la tira se saca buscando con `currentTime`. `VideoDecoder` haría las tiras más rápidas y nítidas |

### 4.3 Transiciones y animaciones

| Función | Estado | Qué hacer y por qué |
|---|---|---|
| Animaciones de entrada y salida de **texto** | ✅ | Aparecer, pop, subir, rebote, escribir, zoom; salidas desvanecer y bajar |
| Transiciones **entre clips** (fundido, deslizar, zoom, destello, barrido, desenfoque) | ❌ | Es la falta más visible. Modelo: un objeto `transicion {tipo, duracion}` en la unión de dos clips, un icono tocable entre clips en la timeline y el dibujo de ambos cuadros en Canvas 2D durante el solapamiento (`globalAlpha`, `drawImage` con desplazamiento o escala, `filter: blur()`) |
| «Aplicar a todos» y transición en el golpe | ❌ | Una opción que ponga la misma transición en todas las uniones y la alinee con los golpes de la música |
| Efectos de movimiento de cámara en el clip (Ken Burns, sacudida, zoom de impacto en el drop) | ❌ | Transformaciones del canvas en función del tiempo; el zoom de impacto en el drop sube la retención |
| Curvas de suavizado elegibles (lineal, suave, rebote) | 🟡 | Las animaciones existen; falta exponer la curva como parámetro |

### 4.4 Audio y sincronización musical

| Función | Estado | Qué hacer y por qué |
|---|---|---|
| Canción con onda, inicio, drop ajustable y separación MDX-Net | ✅ | — |
| Detección automática de **golpes y tempo** | ❌ | Analizar la canción con `OfflineAudioContext` (energía por banda y detección de picos) y guardar `golpes[]` y `bpm`. Es la base de todo lo demás en esta tabla |
| Marcas de golpe visibles en la pista de la canción | ❌ | Puntos pequeños sobre la onda; el pin del drop queda como el golpe principal |
| «Cortar al ritmo» (auto-sync): repartir los clips para que cada corte caiga en un golpe | ❌ | Con `golpes[]`, ajustar la duración de cada clip a N golpes. Es la función que más acerca el editor a uno profesional |
| Fundido de entrada y salida de la música y ducking (bajar la música cuando hay voz) | 🟡 | Hay fundidos sueltos; falta el ducking con `GainNode` automatizado según la pista de voz |
| Volumen por clip y por pista con curva | 🟡 | Revisar que cada pista tenga su volumen y silencio |
| Medidor de nivel en vivo durante la reproducción | ❌ | Un `AnalyserNode` para ver si la mezcla satura |

### 4.5 Renderizado y exportación

| Función | Estado | Qué hacer y por qué |
|---|---|---|
| Exportación con `canvas.captureStream` + `MediaRecorder` | ✅ / 🟡 | Funciona, pero tarda lo mismo que dura el video y puede perder cuadros si el teléfono se carga |
| Exportación más rápida que el tiempo real con **WebCodecs** (`VideoEncoder` + `AudioEncoder` y un muxer MP4) | ❌ | Codifica cuadro por cuadro sin depender del reloj: más rápido, sin cuadros perdidos y con MP4 H.264 nativo, que es el que mejor aceptan TikTok e Instagram. Conviene dejar `MediaRecorder` como respaldo cuando el navegador no tenga WebCodecs |
| Render fuera del hilo principal (`OffscreenCanvas` en un Worker) | ❌ | La interfaz no se congela mientras exporta |
| Barra de progreso con tiempo restante y cancelar | 🟡 | Revisar que muestre el tiempo estimado |

### 4.6 Visor y gestos

| Función | Estado | Qué hacer y por qué |
|---|---|---|
| Mover, escalar y girar con guías de centrado y ajuste a 0°/90°/180° | ✅ | — |
| Gesto de dos dedos (escala + giro) y rueda del ratón | ✅ | — |
| Guías hacia los bordes seguros de la plataforma (zona que tapan los botones de TikTok o Reels) | ❌ | Dibujar la zona segura al arrastrar; evita textos tapados por la interfaz de la red social |
| Imán entre objetos (alinear un texto con otro) | ❌ | Guías de alineación con los bordes y centros de otras cajas |
| Deshacer y rehacer | ✅ | Ya existe (Ctrl+Z) |

---

## 5. Prioridades recomendadas para v5.21

Ordenadas por impacto en el video final; la retención la deciden el ritmo y el corte, no los menús.

1. **Detección de golpes + «Cortar al ritmo».** Es la base de la sincronización musical y lo que más se nota al verlo.
2. **Transiciones entre clips**, con «Aplicar a todos» y la opción de ponerlas en el golpe.
3. **Exportación con WebCodecs** (MP4 H.264) y `MediaRecorder` como respaldo.
4. **Pellizco para hacer zoom en la timeline** y panel de altura ajustable.
5. **Fotogramas clave** de posición, escala, giro y opacidad.
6. **Zona segura de TikTok y Reels** en el visor.

---

## 6. Limpieza

- `/tmp/rea-audit` borrado al terminar.
- No se modificó nada dentro de `editor-videos/`.
