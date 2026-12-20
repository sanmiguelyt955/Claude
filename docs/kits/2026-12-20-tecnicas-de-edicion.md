# Técnicas de edición sacadas de los repos y skills (20 dic 2026)

No son programas: son **maneras de editar** que esos repos dejan escritas como reglas, recetas y estilos.
Fuentes: video-shotcraft (`references/music-beat-sync.md`, `aesthetic-rules.md`, `sound-design.md`, `sequences/promo-energy-arc.md`, 124 recetas de tomas),
ghost-editor (21 estilos), MakeMyClip (recetas de edición), AIEV v2, openshorts, kinocut, insta-edits y la skill `video-editing` de ECC.
Las técnicas se leyeron en esos archivos; no se probaron.

## 1. Ritmo y música
- **La música va primero.** No se arman los cortes hasta tener medido el compás. Si no cuadra el tiempo, se mueven los tiempos, nunca el texto.
- **Medir bien el BPM:** el número que da librosa puede fallar un 2 % o más. Se ajusta una recta a todos los golpes detectados (t = t0 + i·T) para sacar el BPM real; el error debe quedar por debajo de ±15 ms. Hay que revisar si salió al doble o a la mitad.
- **Cada tambor mueve algo distinto:**
  - **Bombo** (40–160 Hz): golpe e impacto; la imagen «recibe el golpe».
  - **Caja** (150–500 Hz + 1–3 kHz): cambio de toma o de composición; «pasa a otra cosa».
  - **Platillos** (6–14 kHz): cantidad de movimientos pequeños. Si suenan seguido, puede haber más movimiento; si no, se calma.
- **Cortes en el compás:** una toma dura 4 u 8 tiempos; para acelerar, medio tiempo o un cuarto.
- **Máximo 2 o 3 golpes fuertes en todo el video** (inicio, clímax, cierre). Los golpes a pantalla completa (zoom, temblor, destello) van con tope; por defecto se mueve solo el elemento (texto, producto), no toda la pantalla.
- **Error aceptable:** 3 cuadros o menos de diferencia entre el corte y el golpe; lo ideal es 1,5.
- **Cortar en el beat aunque la app no lo detecte:** medir la canción y cortar cada clip en un golpe (insta-edits, 122 BPM).
- **Zooms al ritmo** y efectos de sonido en su segundo exacto (AIEV).

## 2. Estructura del video
- **Arco de energía** (promo-energy-arc):
  1. Abre con energía baja: marca o título, quieto al menos 1 s.
  2. Un solo protagonista con una acción completa de 3 s o más.
  3. Subida por funciones: cada toma muestra **una** función, alternando tomas de energía alta y tranquilas.
  4. Cierre en el punto más alto de energía, quieto al menos 1 s.
- **Tarjetas para respirar:** entre una o dos tomas de función se pone una tarjeta de texto de ~1,8 s (de 2 a 4 en todo el video). No debe repetir la frase del cierre.
- **Una técnica luce una sola vez:** si un efecto ya fue protagonista, no se repite.
- **Mejor lento que rápido:** el primer corte sale una velocidad más lento. La rapidez viene de la **aceleración**, no de ir rápido todo el tiempo; al final se deja una pausa de 0,5 s.
- **Primero la historia, después el estilo** (ECC): se arregla el orden y la historia antes de tocar lo visual.
- **Editar, no generar:** la IA sirve para **comprimir** material real, no para inventar el video entero.

## 3. Cortes
- **Quitar tomas repetidas:** si una frase se dijo varias veces, se queda la mejor (ghost-editor: 33 intentos → reel de 30 s).
- **Quitar silencios** y arranques en falso.
- **Corte J y corte L:** el sonido de la siguiente toma entra antes que su imagen (J), o la imagen entra antes que su sonido (L). Se usan en diálogos.
- **Mover los cortes a las pausas del habla**, para no cortar una palabra a la mitad.
- **Detección de escenas** con FFmpeg (umbral 0,3) para encontrar cortes naturales.

## 4. Movimiento de cámara en la edición
- **Punch-in:** zoom de golpe en la frase clave.
- **Push-in** en el gancho (acercamiento lento) y **pull-back** (alejarse) para cerrar.
- **Ken Burns:** zoom y paneo lento sobre una foto.
- **Plano estable:** en videos de producto no se agrega temblor de mano.
- **Primer plano del producto:** ángulo de lado, que se sienta la altura, giro alrededor y fondo oscuro que contraste.

## 5. Texto y subtítulos
- **Estilos de subtítulo:** palabras amarillas con contorno; blanco sobre caja; la palabra que se dice resaltada; o una sola palabra grande que aparece de golpe.
- **Karaoke:** cada palabra aparece cuando se dice, con las palabras clave resaltadas.
- **Bloques grandes** con la palabra clave sobre un bloque amarillo (estilo «Caption News»).
- **Título gancho** en los primeros segundos.
- **Etiqueta con nombre** de quién habla y **tarjeta final** con el llamado a la acción.
- **Legible en el celular:** el texto se mide en el video final, tomando como referencia el lado corto (1080 px).
- **El texto se reescribe** cuando la imagen ya está lista, ajustado a cada toma. Frases concretas: producto + beneficio concreto, sin metáforas abstractas.

## 6. Composición
- **Nunca tapar la cara:** los objetos y tarjetas van al lado, no encima (Face RESULT).
- **Dos personas:** se apilan una arriba de la otra y el subtítulo va en la unión, para no tapar a nadie (openshorts).
- **Reencuadre a 9:16** siguiendo a la persona o al sujeto, no solo recortando el centro.
- **Pantalla dividida:** pizarra arriba y la persona abajo (Whiteboard).
- **Telestrator:** congelar la imagen y dibujar encima, como en una repetición deportiva.

## 7. Sonido
- **El sonido va al final:** se coloca cuando la imagen ya no cambia. Si la línea de tiempo se mueve, se recolocan todos los efectos.
- **Sonidos reales antes que decorativos:** cada acción lleva su sonido real, recortado al largo exacto de la acción.
- **Elegir sonidos según el tipo de video,** no según cada acción; nada de sonidos de videojuego en un anuncio serio.
- **Efectos repetidos sin sonar a metralleta:** se alternan dos sonidos, cada uno un poco más bajo y cada vez más juntos.
- **Cierre de toma:** subida, luego golpe, luego brillo (riser → impact → sparkle).
- **Bajar la música** cuando alguien habla.
- **Con muchos golpes en la canción,** se usan pocos efectos: solo para acciones que la música no marca.
- **Corregir el desfase** entre audio e imagen que mete cada programa y cada archivo.

## 8. Estilos completos (ghost-editor, 21 estilos)
- Clean OS (anuncio estilo Apple), lista con fotos rápidas, edición de podcast con tarjetas y polaroids, tutorial con la pantalla detrás.
- Documental en blanco y negro con un solo color de acento, pizarra en vivo, consejos numerados, papel tipo stop-motion.
- Noticiero, «telestrator», expediente retro, cuadrícula suiza, historias con datos, HUD holográfico, collage de papel.
- **«Edita el mío como este reel»:** estudia un reel que te gusta y edita el tuyo igual.

## 9. Revisión antes de entregar
- **Revisar cada cuadro antes de entregar;** la primera revisión no se le deja a la persona.
- **Controles automáticos:** cuadros negros, silencios y volumen (kinocut). Volumen para redes: −14 LUFS y pico de −1 dB (ffmpeg-skill).
- **Recibo de la edición:** qué se pidió, qué se ejecutó y qué cambió (kinocut).
