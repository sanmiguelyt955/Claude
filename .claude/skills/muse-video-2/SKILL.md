---
name: muse-video-2
description: Crear videos con Muse Video 2 (Meta) para CUALQUIER uso - UGC con celular, anuncios y demos de producto, ganchos, persona hablando a cámara, ASMR, cámara escondida, cine y tráilers por género, ambientes y b-roll, series con el mismo personaje. Escribe el prompt, prepara referencias, cotiza, genera (DropCut/APIMART, vidIQ o Higgsfield), revisa el resultado cuadro por cuadro y corrige. Úsala SIEMPRE que Sanmi mencione Muse, Muse 2 o Muse Video, pida un video hiperrealista con IA, un prompt de video para Muse, o quiera corregir o repetir un video hecho con Muse. No es para editar o ponerle música a un video ya hecho (eso es video-claude).
---

# Muse Video 2: del pedido al video terminado

Responde en español. **Los prompts van en inglés; los diálogos, en el idioma del público** (por defecto, español mexicano).

La idea central: el realismo no sale de adjetivos («ultra realistic, 8K»). Sale de **dirigir un momento concreto e imperfecto** como si le hablaras a alguien que está grabando.

## Qué archivo leer
| Necesitas… | Lee |
|---|---|
| Elegir dónde generar, parámetros, costos, límites | `references/plataformas.md` |
| La plantilla del tipo de video (UGC, demo, gancho, cine…) | `references/registros.md` |
| Fijar un producto real, o hacer uno de Firmo | `references/productos.md` |
| Señales del país al que se vende (siempre que haya lugar o personas) | `references/senales-pais.md` |
| Revisar un video o corregir una toma mala | `references/revision-y-correcciones.md` |

Lee siempre `registros.md` antes de escribir un prompt, y `revision-y-correcciones.md` antes de entregar un video.

## Flujo
1. **Entender.** Deduce del pedido: qué es, para quién, qué debe sentir, dónde se publica, duración, si hay producto o persona real y si alguien habla. Pregunta solo lo que cambie el resultado y no puedas deducir. Si es para vender, usa ángulo + avatar + concepto y un solo mensaje por video.
2. **Comprobar que Muse es el adecuado** (tabla de abajo). Si no lo es, dilo y propone otro.
3. **Preparar referencias.** Mira de verdad cada foto antes de describirla. Si hay producto, haz su ficha (`productos.md`) y comprueba que existan su **mockup y su hoja de planos** (skill `diferentes-planos-y-angulos`); si faltan, se hacen antes del video y van como referencia junto a la foto de arranque.
   **Regla de Sanmi (22 dic 2026): el video sale tan real como la imagen de la que parte.** Por eso, si hay una persona:
   - Crea antes la imagen de arranque con la skill `foto-realista-persona` (12 piezas + revisor), en 9:16, con la foto del producto en `image_urls`. Cuesta 0,085 créditos.
   - Mírala a tamaño completo: manos, producto, piel, fondo. Si falla algo, corrige la foto, que es lo barato, no el video.
   - Úsala en modo `mixto`: la foto abre el video (`@Image1`) y la foto limpia del producto lo fija (`@Image2`). El prompt solo dice qué se mueve y qué queda igual.
   - Sin imagen de referencia, el realismo depende del prompt: usa el registro completo, con todo el detalle.
4. **Escribir el prompt** con la estructura de abajo y el registro elegido.
5. **Cotizar y pedir permiso.** Muestra modelo, plataforma, duración, formato, número de tomas, costo total y qué es cada `@ImageN`. Espera el sí. Un sí vale para ese pedido, no para los siguientes.
6. **Generar.** Una idea nueva: 1 toma de prueba y, si va bien, 2 o 3 más para elegir.
7. **Bajar el archivo enseguida** (los enlaces caducan) y **revisarlo** con `video-claude` (todos los cuadros a 30 fps, audio cada 1000 ms). Mira las hojas y cuadros reales; no digas que salió bien sin verlo.
8. **Corregir solo lo que falló.** Lo que ya funciona no se toca.
9. **Editar y guardar.** Textos, música y cortes según las preferencias de Sanmi en Obsidian (`memoria/Preferencias de edición de Sanmi (videos)`). Guarda prompt, costo, resultado y lo aprendido en el repo y en Obsidian.

## Cuándo sí y cuándo no
| Toma | ¿Muse? |
|---|---|
| Persona real con un celular, reacciones, gestos, manos con objetos en acciones lentas | **Sí, es su fuerte** |
| Escena con sonido ambiente, diálogo corto, varios planos en un clip | Sí |
| Persona fija hablando a cámara con labios perfectos | Mejor Kling 4.x |
| Logo, etiqueta o texto exactos | Ninguno es fiable: capa real en la edición |
| Entrega nativa en 1080p o 4K | No, Muse solo da 720p (Kling 4.5, Seedance 2.5) |
| Acción rápida con objetos en las manos | Con cuidado: pueden desaparecer |
| Estilo dibujo o anime a partir de referencia | Con cuidado: tiende a volverlo realista |
| Replicar un viral con el video original de guía | Sí: modo `video_guia` (desde el 23 dic 2026; aún sin probar) |
| Cambiar algo en un video ya hecho | Muse en modo `editar`, o `apimart_editar_video` (Wan 2.7) |

El modelo es del 16 dic 2026: comparaciones y precios envejecen rápido. Si pasó más de un mes, verifica antes de afirmar.

## Estructura del prompt
```
[1 GÉNERO]     qué clase de grabación es, formato, y que la acción ya empezó
[2 REFERENCIAS] papel de cada imagen: "Ana from @Image1", "the bottle from @Image2"
[3 LUGAR Y LUZ] sitio concreto, hora, fuentes de luz reales, tres colores
[4 PERSONA]    rasgos, piel, pelo, ropa (idéntico en todas las tomas de la serie)
[5 PRODUCTO]   forma, piezas, colores, escala; "stays exactly the same in every frame"
[6 TRAMOS]     0-3s, 3-7s, 7-10s: una acción + una frase con su hablante + cámara
[7 SONIDO]     dos a cuatro sonidos atados a acciones; idioma y acento
[8 CIERRE]     "No music, no voiceover. No captions, graphics, logos or recording interface."
```
Quita los bloques que no apliquen. Un video sin personas no lleva el 4; uno mudo lleva «no speech».

## Reglas que más pesan
0. **Un video = una sola generación de 14-15 s, lista para subir, y máximo 1,8 créditos** (Sanmi, 23 dic 2026). Muse cobra 0,12 créditos por segundo. Antes, un guion con tabla de tiempos: cada escena de 2 a 4 s con una acción que empieza en su primer cuadro y termina justo en el corte. Pide `hard cut` entre escenas y suma los tiempos. Nada de risas ni pausas de más de 1,5 s. La última escena termina en acción.
0b. **Deja aire para el texto:** cabezas por debajo del 25 % superior del cuadro en todas las escenas (`clear headroom above everyone, heads below the top quarter of the frame`). En el Video 1 no lo hicimos y hubo que bajar la imagen en tres escenas. Antes del prompt, el guion ya trae los 6 pilares, los textos, la canción y su segundo fuerte (modelo: `entregas/baston-taburete/video2-guion.md`). No escribas «room for text»: lo dibuja.
1. **Unos 10 s por clip.** Meta lo da como punto óptimo. Desde unos 20 s puede meter cortes: escribe `one continuous shot, no cuts`. Para algo largo, varios clips unidos en edición.
2. **Una acción por tramo.** Si hay demasiado para la duración, la atropella o se la salta.
3. **Unas 2 palabras de diálogo por segundo**, cada frase entre comillas, una vez, con quién la dice. `Say each quoted line just once, in order.` Deja sin palabras el último segundo.
4. **Pide 9:16 siempre que sea vertical.** El valor por defecto es 16:9.
5. **Describe en positivo.** Nombrar un objeto que no quieres puede hacerlo aparecer. Los «no» sirven solo para audio y para lo que se superpone (music, captions, logos).
6. **Nada de notas de producción** («leave room for text»): las puede dibujar en el cuadro.
7. **Lo que muestran las imágenes manda sobre el texto.** Una foto mala no se arregla con palabras.
8. **Izquierda y derecha, según el espectador** (`on the viewer's left`), y con la persona presente desde el primer cuadro.
9. **Rasgos físicos, no etiquetas.** «Latina» no bastó en nuestra prueba: describe tono de piel, ojos, cejas y pelo.
10. **Acento en cada línea.** Repite `in neutral Mexican Spanish` antes de cada diálogo; una sola mención puede salir con acento de España.
11. **Pocos objetos.** Un vaso, una puerta, una caja. Di cuántos hay.
12. **Descripción idéntica, palabra por palabra**, de persona y producto en todas las tomas de una serie.

13. **Di quién habla y quién calla** (pedido de Sanmi, 23 dic 2026). Si hay más de una persona, usa siempre el bloque «Quién habla» de abajo.
14. **Objeto que se transforma o se tapa:** cuenta sus piezas, di el color de cada una y que siguen igual hasta el último cuadro, también las que quedan detrás de la persona.

## Candados: pégalos en cada prompt que los necesite (pedido de Sanmi, 23 dic 2026)
Salen de fallos reales. Antes de generar, repasa la lista y añade los que toquen. Cada fallo nuevo suma aquí su candado.

**Quién habla** (dos o más personas en cuadro). Señala a cada una por su ropa y su lugar, no solo como «the man»:
```
Only [the older man in the beige shirt, standing behind] speaks. He alone says, in neutral Mexican
Spanish: "[frase]". [The seated man in the light blue shirt] only listens: his lips stay closed the
whole time. Nobody else speaks or moves their lips. Say the quoted line just once.
```
Con varias frases, repite el bloque en cada tramo: quién habla y quién calla. Si nadie en cuadro debe hablar: `off-camera voice, nobody on screen moves their lips`.

**Video de un tirón con cuatro escenas (probado, 23 dic 2026: funcionó a la primera):** 14 s, `four shots joined by three hard cuts`, cada escena con su lugar, acción y quién habla. Los cortes salen hasta 0,8 s más tarde de lo pedido: pon los textos y la canción midiendo los cortes reales.
Fallos vistos y su candado (sin probar todavía):
```
In the shot where the cane opens, the camera keeps the same distance: both full heads stay in frame.
Count the legs on the floor in every shot: exactly three silver legs.
When he sits, the long silver tube with the black handle still rises beside his hip, visible above the seat.
```

**Miradas y posición de cámara** (el papá miraba a la cámara en vez del gol):
```
The camera stands behind [the father], three-quarter back view: we see his back and, in front of him,
[the goal]. He keeps his eyes on [the ball] the whole time and does not turn toward the camera.
Everyone in the background is looking at [the goal].
```

**Pieza rígida que queda detrás del cuerpo:**
```
The [long silver steel tube with the black handle] stays rigid, straight and [shiny silver], fully
visible beside him until the last frame.
```

**Colores por pieza:**
```
It has [three] tubes: [one is silver steel, two is silver steel, three is silver steel]. Each tube
keeps one single color along its whole length, above and below the joint, from first to last frame.
```

**Movimiento de apertura:** mira antes cómo se abre el producto real y descríbelo en orden: qué mano, qué pieza, hacia dónde, qué se despliega solo y qué clic suena.

**Réplica de un viral:** no mandes el video original como guía, porque lo copia. Usa una foto propia por escena.

## Trucos contra el «look de IA»
- Empieza a mitad de la acción, no con la persona lista y posando.
- Dale una **tarea física**; que hable mientras la hace. El producto va en las manos, no frente a la cámara.
- La cámara reacciona **un poco tarde** y comete **un** error humano (encuadre torcido, zoom de más).
- Da una razón para que se esté grabando (se lo manda a su hermana, apoyó el celular en el lavabo).
- Actuación en tres partes: qué siente, cómo lo disimula, dónde se le nota.
- Piel con poros y brillo, pelo suelto, ropa usada; casa vivida; luz de ventana o foco normal.
- Calidad de celular: `mild sharpening, flat HDR, slight noise, a little compression`.

## Límites que no se negocian
- **Bebés y niños ficticios.** Sanmi decidió (22 dic 2026) que sí se usan en escenas familiares normales, como el baño con un adulto al lado. No lo frenes por eso. Siempre vestidos o cubiertos y sin imitar a un menor real sin permiso de sus padres. Dato por si TikTok baja un video: su centro de ayuda restringe el contenido de IA con apariencia de menores de 18.
- **Personas y marcas reales.** No imites a famosos, políticos, personajes de estudios ni personas sin permiso. Voz clonada, solo con permiso.
- **Nada de testimonios falsos.** Un personaje de IA no dice «yo lo compré» ni da resultados inventados. Usa demostración o POV.
- **Nada que el producto no haga**, ni promesas de seguridad o salud sin respaldo. El modelo dirá lo que le escribas.
- **Etiqueta de IA** activada al publicar contenido realista.
- **Claves y tokens** nunca en el repo, en notas ni en el chat.

### Candados aprendidos en el Video 3 (23 dic 2026)
- **La escena donde se abre el bastón se acerca sola y corta cabezas** (Videos 2 y 3): decir solo «full heads» no bastó. Probar `wide static shot from 4 meters, both women visible from head to shoes, the camera does not move or zoom`.
- **La escena sentada también se acerca** (Sanmi lo marcó en el Video 01: a la hija se le cortó la cabeza): repetir en CADA escena, no solo en la de abrir, `wide static shot from 4 meters, both people visible from head to shoes, the camera does not move or zoom`.
- **Al terminar la frase miran a la cámara:** añadir `they never look at the camera` y acabar la escena justo tras la frase.
- **Puestos del fondo sin letreros:** `plain stands with no signs` (salieron palabras inventadas).
- **Las caídas salen en cámara lenta** (lo notó Sanmi): describir la física en el prompt: `real-time gravity, no slow motion: the leg snaps, she loses balance and drops in a third of a second, arms fly out, her body bounces slightly on impact, the plastic pieces skid away`. Lo mismo con peso, líquidos, telas o viento. Acelerar el tramo al editar se probó y se nota: no usarlo.
- **Prueba del producto necesario:** si la historia se arregla sin el producto (con otra silla), el guion no sirve.

### Aprendido en los Videos 04 a 06 (23 dic 2026)
- **Sentado puede salir un segundo bastón cerrado, o el tubo del mango hasta el suelo.** Añadir en la escena sentada: `there is no other cane anywhere; the handle tube ends at the seat and does not reach the floor`.
- Si sale, no hace falta repetir: se borra en edición siguiendo el movimiento de cámara (`entregas/baston-taburete/video4/quitar_baston_repetido.py` y `video6/quitar_cuarta_pata.py`, modelo LaMa en ONNX).
- **No difuminar caras del fondo en la foto de inicio:** Muse copia el borrón. Recortar o repetir la foto.
- **Funciona:** `Real-time speed and real gravity` + describir rebotes y rodado: postes, naranjas y agua cayeron creíbles a la primera.
- `wide static shot from 4 meters... head to shoes` mantuvo los cuerpos completos al abrir el bastón.

## Candados del 23 dic 2026 (rechazo de los videos 04 a 06)
- **Voz a tiempo:** `At 0.5s he starts to lose his balance; from 0.6s to 1.5s, while he is still falling and before anyone touches him, the son shouts: "…". The son's hand reaches his arm only at 1.6s.` Frase de 2 o 3 palabras.
- **Agua u otro cambio gradual:** `The fountain is already running low from the first frame; the water rises little by little during two full seconds.` No usar `suddenly shoots up`.
- **Producto protagonista:** visible en cada escena, entero y sin que lo tape nadie; abrirlo dura unos 3,5 s.
- **Fondo y bordes nítidos** en la foto de arranque: ampliar las cuatro orillas antes de animarla.

## Candados del 24 dic 2026 (pilares del video 01)
- **Funciona a la primera:** tubos plateados, mango delante entre las rodillas, grito durante la caida (`From 0.6s to 1.4s, while still falling`), y cuerpos completos en 2 de 3 tomas con el parrafo `Framing of EVERY shot`.
- **Segundo mango al abrirlo** (toma «persona»): anadir `only one tube has a handle; the other two tubes end at the seat corners and never rise above the fabric; one hand holds the T handle, the other hand holds a corner of the black seat`.
- **La camara se acerco y corto a la hija** (toma «texto», foto con las personas lejos): usar fotos donde ya ocupen casi toda la altura, para que el modelo no tenga que acercarse.
- **Los restos de la silla salieron como tubos metalicos:** `the broken pieces are flat white plastic`.
- **Cuarta pata al sentarse, con el mango delante:** `the handle tube stops at the front corner of the seat`. Si sale, se borra gratis: `entregas/baston-taburete/pilares01/quitar_cuarta_pata.py`.

## Rehacer una escena suelta (24 dic 2026): lo que funciono y lo que no
- **Funciono:** arrancar con un cuadro de la propia toma (`It starts exactly on @Image1 and continues it`), 4 s, una sola toma. Mismas personas, lugar y baston. 0,48 creditos. Prompt: `entregas/baston-taburete/pilares01/rehacer_escenas.py`.
- **Fallo:** `@Image1 is only a reference... the video does not start on it`. Muse ignoro las fotos: otras personas, otro baston, letreros. **Siempre arrancar exactamente en @Image1**, y una escena por generacion si cada una necesita su encuadre.
- **De la skill workflowoe, sirve con Muse:** SIZE-LOCK con medidas reales (86 cm cerrado, 69 abierto, asiento 50 x 32), PLACEMENT-LOCK, no modificar el producto dicho tres veces, REAL CAMERA LOOK y audio del telefono. **No se aplica** «la cara a un tercio del alto»: manda la regla de Sanmi de cuerpos completos.
- **Grito a destiempo:** ver cuando abre la boca y mover solo la voz al montar (`voz_persona.py`). El primer arreglo quedo medio segundo antes de tiempo y se entrego sin medir: ver abajo.

## Fallos que vio Sanmi (24 dic 2026): comprobar SIEMPRE antes de entregar
- **La voz, en su instante exacto.** Orden: se rompe -> abre la boca -> habla mientras cae. Medir en el video FINAL, no en la toma: hoja de la boca a 12 cuadros/s con los dB debajo. La voz no puede sonar con la boca cerrada ni antes de que pase algo.
- **Una silla de plastico se rompe asi:** una pata se dobla hacia fuera, el asiento baja y se inclina, la persona cae sentada y la silla queda casi entera debajo; 2 o 3 trozos pequenos junto a ella. Mal: que se desintegre, que las piezas salgan volando o que se rompa sin peso encima (feria de noche).
- **Contar tubos al abrir el baston:** solo el del mango sobresale por encima del asiento. Otro tubo asomando = descartar.
- Mirar el gancho a 24 cuadros/s completos, no solo la hoja resumen.
- **Labios sincronizados (Sanmi, 24 dic 2026):** nunca mover la voz al montar. Bloque LIP SYNC en el prompt: quien habla, cara a tres cuartos y boca despejada, segundo exacto en que se abren los labios y empieza la voz, forma de la boca por silaba, boca cerrada antes y despues. Modelo: `entregas/baston-taburete/pilares01/rehacer_v2.py`.
- **Mirada + labios:** no pedir «cara hacia la camara» para que se vea la boca: Muse hace que griten MIRANDO a camara (24 dic). Pedir perfil de tres cuartos, el mismo angulo de @Image1, ojos fijos en quien se cae. Gente del fondo: «the same people, solid, same spot from first to last frame»; en una toma un nino se desvanecio.
- **Caida con mirada correcta (24 dic):** el bloque GAZE de `rehacer_v2.py` funciono en 2 de 2 tomas. El segundo del grito fallo en 1 de 2 (salio 1,1 s tarde). Salida gratis: cortar antes del grito y quedarse con el susto, que si cae a tiempo.

## Estilo celular en mano (25 dic 2026)
- **Funciono a la primera:** bloque CAMERA de `entregas/baston-taburete/estilo-celular/generar.py` (familiar grabando a 2 m, temblor constante, la camara reacciona tarde y baja a las manos, puede cortar la cabeza, nunca el producto).
- **El mango salta de lado al abrir** si en la foto de arranque esta en el lado contrario que en el mockup. Foto y mockup con el mango en el MISMO lado del cuadro.
- **Rasgos:** «medium olive skin» no basto y salieron facciones de Asia oriental. Describir ojos, cejas, nariz y pelo de una persona latina.
