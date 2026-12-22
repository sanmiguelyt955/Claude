# Edición con el método de Walter Murch · video de Muse Video 2 (20 dic 2026)

Etiquetas: #murch #edicion #muse #firmo #entrenamiento
Alias: regla de seis aplicada, edición Murch, video Muse 2 editado

- **Crudo:** Muse Video 2 (`muse-video-2-ext`) desde el conector APIMART de Sanmi (`crear_video`). 15 s, **1280×720 horizontal** (ese conector no deja pedir 9:16; nuestro Worker `apimart_video_referencias` sí), 24 fps, casi sin sonido (−44 dB). Costó **1,8 créditos (0,18 USD)** y tardó 151 s.
- 5 planos, como pedía el prompt; cortes duros en 2,96 / 6,29 / 9,04 / 11,88 s: dolor de espalda → ventosas → bebé feliz → mamá sentada y con las manos libres → sonrisa y beso.
- Archivos (no se suben al repo por el `.gitignore`): `firmo/videos/muse/muse2_murch_crudo.mp4` y `muse2_murch_editado.mp4`. Script: `firmo/scripts/murch_muse2.py`.

## Cómo se aplicó cada criterio de Murch
1. **Emoción (51 %):**
   - La canción va bajita (45 %) en el plano del dolor.
   - La pausa natural de *Golden Hour* (JVKE) cae mientras ella aprieta las ventosas (salida de 4,9 a 5,3 s), un «respiro» antes del alivio.
   - El golpe musical entra exactamente cuando aparece el bebé feliz (5,40 s).
   - Cámara lenta (0,6×) en la risa.
   - Final sostenido 1 s en el beso, con desvanecimiento.
2. **Historia (23 %):** problema → solución → beneficio para el bebé → beneficio para ella (lo que compra) → amor. Ningún plano sobra.
3. **Ritmo (10 %):**
   - Cada plano dura múltiplos del beat (88,9 BPM, 0,675 s): 4, 2, 2, 5 y 4 beats; cortes en 2,70 / 4,05 / 5,40 / 8,78 / 11,47.
   - Se quitó el cuadro borroso del inicio del plano 2 (3,0–3,59 s).
4. **Trayectoria del ojo (7 %):** recorte 9:16 por plano, centrado en la cara o en las manos para que el ojo no tenga que buscar. Punch-in de 1,15× sobre la mano que aprieta la ventosa.
5. **Plano 2D / 6. espacio 3D:** se respetan; ningún corte invierte la dirección (la mamá siempre a la derecha del bebé).

- Duración final 14,6 s (máximo pedido: 15).
- Textos con el estilo de Sanmi, en 2.ª persona (audiencia: espalda), que cambian de golpe en cada corte.

## Lo aprendido
- La hoja de contactos de `ver_video.py` muestra estirados los videos 9:16; para revisar encuadres hay que sacar cuadros reales con ffmpeg.
- En ffmpeg, `drawtext` con `\n` dentro de `text=` dibuja una «n». Hay que usar `textfile=` con saltos de línea reales y `text_align=C`.
- El bebé que generó Muse es niña (rosa y volantes): el texto «Él» no encajaba y se cambió a «Tu bebé». **Hay que mirar el video antes de escribir los textos.**

## Versión 2: con el Worker DropCut (9:16 + fotos reales del asiento) · 20 dic 2026
- **Generado con** `apimart_video_referencias` del conector **DropCut** (así se llama el Worker `editor-videos` en Claude): modo `referencia`, 9:16, 15 s.
  Fotos de referencia: `firmo/imagenes/asiento-rosa-limpio.png` y `asiento-rosa-recorte.png`, servidas desde el repo público (raw.githubusercontent).
- **Resultado:** 720×1280 nativo y **producto idéntico**: base ovalada con ojitos de ballena, pilar con clip crema y brazo en «C». El bebé sale de pie.
- **Error que se corrigió:** en la versión 1 describí el producto como «asiento con aro» y Muse dibujó un taburete con aro y patas, que **no es Firmo**.
  **Regla:** antes de pedir un video, mira la foto del producto y describe su forma exacta, diciendo también lo que NO es.
- Cortes del crudo: 2,96 / 5,96 / 9,00 / 11,63 s. El salto de 3,3 s es un movimiento de cámara y sirve como corte en la acción.
- **Edición (Murch):** misma estructura y canción que la versión 1 (Golden Hour, desplazamiento 43,76 s).
  - Cortes en 2,70 / 4,05 / 5,40 (golpe musical) / 8,77 / 11,47; duración final 14,85 s.
  - Punch-in de 1,15× sobre la base en el agua; cámara lenta en la risa; el plano de la mamá va al 97 % de velocidad para durar 4 beats.
- Archivos: `firmo/videos/muse/muse2_worker_crudo.mp4` y `muse2_worker_editado.mp4` (no se suben al repo). Script: `firmo/scripts/murch_muse2_worker.py`.
- **Clave del conector:** rotada el 20 dic 2026. No está en el repo; Sanmi la tiene en su app (Ajustes → «Conexión con Claude»).

## 3 variantes con otra mamá y otro baño (20 dic 2026)
Generadas en paralelo con DropCut (`apimart_video_referencias`, modo referencia, 9:16, 15 s), con las mismas 2 fotos y la misma descripción del producto. **En las 3 el producto salió idéntico y el bebé de pie.**

| Var | Mamá y baño | Público (texto) | Canción (dónde entra) | Duración |
|---|---|---|---|---|
| 1 | Pelo corto y lentes, baño moderno gris; descansa con un té | Quien baña sola y acaba agotada | I'm Yours – Jason Mraz: subida a los 12,9 s, en el corte del bebé | 15,0 s |
| 2 | Trenza, baño mexicano de talavera; bebé que se resbala | Miedo a que se resbale (primeriza) | Can't Help Falling in Love – Elvis: «I can't help…» (21,4 s) en el bebé y «…with you» en el beso | 15,0 s |
| 3 | Chongo rizado, baño blanco con plantas; patito | Bebé que ya se para | You Are My Sunshine (cover acústico de SoundCloud): el estribillo (37,75 s) entra en el bebé | 14,8 s |

- La variante 1 pidió una mamá latina, pero salió con rasgos asiáticos: se le avisó a Sanmi.
- La pista local «sunrise» resultó ser *Here Comes the Sun* (identificada con `/api/detectar` del conector), y no se usó porque ya está en otro video.
- **Regla de duración nueva** (script `firmo/scripts/murch_editar_variante.py`): si un plano está cerca de completar un beat más, se alarga a 0,85–1× en vez de recortarlo. Así el primer texto dura ≥2,9 s y se alcanza a leer.
- Configuración de cada variante: `firmo/scripts/variantes/v1-3.json`. Archivos: `firmo/videos/muse/var{1,2,3}_{crudo,editado}.mp4` (no se suben al repo).
- **Variante 1, rehecha (var1b):** se describió a la mamá como mexicana: piel morena, ojos y pelo oscuros, arracadas doradas y «clearly Hispanic / Latin American features». Ahora sí salió latina. Misma edición (I'm Yours, público «quien baña sola»), 15,0 s. **Usar `var1b_editado.mp4`, no `var1_editado.mp4`.**
  **Regla:** decir solo «Latina» no basta; hay que describir el tono de piel y los rasgos.

## Videos en Google Drive (20 dic 2026)
Carpeta «Dropshipping → Firmo - videos Muse 2 (20 dic 2026)»: https://drive.google.com/drive/folders/1tPWxgo84_zwDspWi6uPKQ_OLo7hznxmd
- Contiene los 3 videos para subir (var1b, var2, var3), la prueba de Golden Hour y los 4 crudos recomprimidos (CRF 21, unos 4 MB, por el límite de unos 7 MB del conector de Drive).
- Nota completa en Obsidian: `Proyectos/Editor de videos/Muse 2 + DropCut + método Murch (20 dic 2026).md`.

## Letra de TikTok (20 dic 2026)
- Sanmi pidió la letra **exacta** de los textos de TikTok, recreada al 100 % porque las capturas pierden calidad.
- La letra de TikTok es **TikTok Sans** (licencia OFL, Google Fonts; es variable). La calibré contra la captura «Si tienes novio corre al / Lidl a comprarle esto».
- Valores que mejor coinciden: opsz 36, ancho 110, peso 650, inclinación 0 y espaciado −16/1000 em. El contorno negro (dibujado aparte, por fuera de la letra) mide ~11 % del tamaño: 3 px en 720 (corregido; al principio puse 6,25 % y se veía demasiado delgado) y la distancia entre líneas es 1,31 × el tamaño.
- Archivo listo para usar: `firmo/fuentes/DropCutTexto.ttf` (instancia fija, renombrada «DropCut Texto»). Más detalles en `firmo/fuentes/LEEME.md`.
- El editor `firmo/scripts/murch_editar_variante.py` ya la usa con tamaño 29 en 720 de ancho, borderw 3 y line_spacing 0.
- El tamaño por defecto de TikTok es mayor: cerca del 6,8 % del ancho, unos 49 px en 720. Se mantiene el 29 que eligió Sanmi hasta que diga otra cosa.
- En Drive, los 3 videos nuevos se llaman «(PARA SUBIR, letra TikTok)» y los anteriores se renombraron a «VIEJO letra anterior … (no subir)».

## Corrección: la letra es «Sistema», no TikTok Sans (20 dic 2026)
- La regla de Sanmi es usar la letra **«system»**, que en la app es la opción «Sistema (moderna)»: -apple-system, peso 800. En el iPhone esa letra es **SF Pro**.
- SF Pro no se puede usar fuera de los equipos Apple por su licencia, así que en el contenedor uso su gemela abierta, **Inter Display ExtraBold** (`firmo/fuentes/SistemaInterDisplay-ExtraBold.otf`, licencia OFL).
- El contorno negro va aparte, alrededor de la letra, y mide 3 px con letra de 29 px en 720.
- TikTok Sans (`DropCutTexto.ttf`) se queda guardada solo como alternativa; ya no es la letra por defecto.
- Los videos para subir son los que en Drive se llaman «(PARA SUBIR, letra Sistema)».

## Letra más grande (21 dic 2026)
- Sanmi pidió la letra más grande. Pasó de 29 px a **44 px en 720 de ancho** (≈ 66 px en 1080, un 50 % más), con contorno negro de 5 px (≈ 11 % del tamaño).
- Se midió la línea más ancha de cada video: a 44 px ocupa 612 de 720 px (margen de ~55 px por lado). A 49 px llegaba a 682 y quedaba pegada al borde, por eso no se usó.
- Regla práctica: antes de subir el tamaño, medir la línea más ancha; si pasa de ~620 px en 720, partir el texto en 3 líneas.
- Videos para subir en Drive: «(PARA SUBIR, letra Sistema grande)».

## Canciones: primero DropCut con YouTube (Sanmi, 22 dic 2026)
- Orden: DropCut con YouTube (original oficial) → DropCut con SoundCloud → otras fuentes → una versión, solo si la original no se puede.
- Desde la nube: `editor-videos/servidor-canciones/servidor.py` con CLAVE temporal y `/descargar?url=`. Si YouTube pide comprobar que no eres un robot, no se salta: la baja Sanmi en su app.
- Video A: Louis Armstrong, «What a Wonderful World» (youtube rBrd_3VMC3c). Beat 0,836 s (71,8 BPM); «and I think to myself» desde 19,8 s; subida de +7 dB en 25,2 s, donde entra «what a wonderful world»: ahí va la risa.
- «Sunday Best» (youtube Xt3m04Tscc8) quedó bloqueada desde la nube.
