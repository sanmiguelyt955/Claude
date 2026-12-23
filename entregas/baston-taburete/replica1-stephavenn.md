# Réplica 1 · step.havenn con Muse Video 2 (recreada desde cero)
**Plan vigente (23 dic 2026): por clips, con foto propia de cada escena.** El plan A (video original de guía) se probó y copió el viral: descartado.
Vía: conector APIMART (`muse-video-2-ext`), 720p, 9:16, modo `mixto`: `@Image1` foto de la escena, `@Image2` bastón abierto, `@Image3` bastón cerrado.
Costo estimado: 0,012 USD/s medido en una prueba de 15 s; foto 0,085 créditos. 4 fotos + 4 clips (24 s) ≈ 0,32 USD con una toma de cada uno.

| Clip | Escena (propuesta) | Se genera | Se usa |
|---|---|---|---|
| 1 | Farmacia mexicana: señor abre el bastón y se sienta | 6 s | 3 s |
| 2 | Fila afuera de una primaria: abuela se sienta | 6 s | 3 s |
| 3 | Hijo ayuda a su mamá en la banqueta | 4 s | 1,6 s |
| 4 | Tres amigas en una alameda, caminan y se sientan | 8 s | 4,4 s |

Escenas y frases aprobadas por Sanmi (23 dic 2026): "Mira nomás, qué buena idea" y "Espérenme tantito, me duele la cadera".
Estado: pedido del clip 1 revisado sin cobrar. Falta su sí al gasto. Se prueba primero el clip 1, que es el más difícil (abrir el bastón).

## Foto de arranque del clip 1 (gpt-image-2.6-ext, sunburst, 1K, 9:16, con el bastón cerrado como referencia)
```
A realistic full-body phone photo of a 68-year-old Mexican man standing in line inside a small neighborhood pharmacy in Mexico. Warm brown skin, dark brown eyes, a thick grey mustache, short wavy grey hair, slightly messy, light stubble, a small mole on his left cheek, a few age spots on his forehead. He wears a light blue cotton guayabera with a loose fit, dark navy cotton trousers and worn black leather shoes. He leans on one closed walking cane with his right hand: exactly the cane from the reference image, black T-shaped handle, folded steel tubes, black fabric gathered around the middle, grey rubber tip on the floor, waist high. His left hand rests on his lower back. He looks down toward the floor beside him, face clearly visible in three-quarter view, with a tired, slightly asymmetrical expression. Behind him in line stand an older man in a beige shirt and an older woman with a brown handbag. The place is a lived-in, slightly messy small pharmacy: white shelves full of small medicine boxes, a wall shelf with a small dusty fan, a glass counter with a few leaflets, a pharmacist in a white coat behind it, beige floor tiles with subtle scuff marks. Soft natural daylight coming in from the side, through the open door on the left, mixed with ceiling tubes, slightly uneven. Visible pores, subtle redness on the cheeks, small natural blemishes. Natural wrinkles and folds in the clothes. Whole body in frame from head to shoes with floor visible below. Shot on a phone with a 26mm lens at chest height, unedited real photograph, not retouched, not airbrushed, no text.
```

## Plan A · v1 · una tirada con video de guía (sin generar)
Conector APIMART `crear_video`, modo `video_guia`, 12 s, 9:16. `video_urls`: el reel original (DfmzmW6gCPK, 11,9 s). `image_urls`: 1) bastón abierto, 2) bastón cerrado.
```
Recreate @Video1 as a new vertical 9:16 phone video. Follow its five shots in the same order, with the same framing, camera movement, actions and timing, but with new people and new places in Mexico. It looks like ordinary home video from a phone: slight hand shake, mild sharpening, flat HDR, slight noise, natural skin with visible pores, worn everyday clothes.
Product: every cane in the video is the exact product from @Image1 (open as a stool) and @Image2 (closed as a cane): a black T-shaped handle, two steel tubes and one black tube, a round black joint in the middle, a triangular black fabric seat and three legs with grey rubber tips. Closed it is waist high; open, the seat is knee high and the three tips rest flat on the floor. Its shape, colors, proportions and parts stay exactly the same in every frame.
Shot 1, 0-3s: a small neighborhood pharmacy in Mexico, white shelves with medicine boxes, glass counter. A 68-year-old Mexican man, warm brown skin, thick grey mustache, short wavy grey hair, light blue guayabera, dark trousers, opens the cane and sits down in line. An older man behind him says once, in neutral Mexican Spanish: "Mira nomás, qué buena idea."
Shot 2, 3-6s: hard cut. The sidewalk outside a Mexican public elementary school with a painted wall and a metal gate, families waiting in line. An 80-year-old Mexican grandmother, brown skin, white hair in a low bun, flowered blouse, grey skirt, opens the cane and sits.
Shot 3, 6-7.5s: hard cut. A Mexican street with market stalls and colored tarps. A man of about 30, short black hair, grey t-shirt, holds the arm of his mother, 70, grey hair, beige cardigan, as she sits on the open stool.
Shot 4, 7.5-10s: hard cut. A sunny Mexican alameda with big trees and a bandstand. Three Mexican women of about 70, in a cream blouse, a beige cardigan and a navy polo, walk side by side, each with one closed cane. The one in the middle says once, in neutral Mexican Spanish: "Espérenme tantito, me duele la cadera."
Shot 5, 10-12s: same place. The three sit on their open stools and laugh together.
Sound: soft clicks as the seats open, footsteps, quiet voices and the ambience of each place. Say each quoted line just once, in order. No music, no voiceover. No captions, on-screen text, graphics or logos.
```

## Resultado de la toma 1 (23 dic 2026): NO publicar
- Tarea `task_01MAGW3C7F8JPBVBV3VT3S6XC1`. 0,144 USD (1,44 créditos); el video de guía no se cobró. Tardó 504 s.
- 720x1280, 24 FPS, 288 cuadros, 12 s. Hojas vistas: 4 de 4.
- **Muse devolvió casi el mismo video**: mismas personas, ropa, lugares y encuadres. Solo quitó los textos. Ignoró el cambio a México.
- **El audio es el del original** (correlación 1,0, desfase 0 ms): ni las frases B y B ni el ambiente pedido.
- El bastón se abre bien, pero viene del original: esta toma no prueba que Muse sepa hacer el nuestro.
- Causa probable: `video_to_video` conserva el video de entrada. Es una sola prueba.
- **Siguiente:** plan por clips, con foto propia de cada escena y sin mandar el video original. Primero foto + clip 1 (6 s): unos 0,08 USD.

## Foto del clip 1, v1 (23 dic 2026): pendiente del visto bueno de Sanmi
- `replica1/clip1-farmacia-v1.png`, 941x1672. Tarea `task_01MAGX2XSM189WZHCG6JY1TEBG`: 0,0085 USD.
- Bien: bastón igual a la referencia, manos, cuerpo completo, cara visible, farmacia y gente creíbles.
- Detalle menor: un botón de la guayabera sale doble.

## Clip 1, toma 1 (23 dic 2026): `task_01MAGXFPYBHJE5FZ2YY5FCTBWW`
Foto aprobada por Sanmi. Modo `mixto`: 1) foto de la farmacia, 2) bastón abierto, 3) bastón cerrado. 6 s, 9:16.
```
Vertical 9:16 phone video, one continuous shot, no cuts, that starts exactly on @Image1. It looks like an ordinary home video recorded by a relative standing in the same pharmacy: slight natural hand shake, mild sharpening, flat HDR, slight noise. Same man, same clothes, same people, same pharmacy and same light as @Image1 in every frame.
Product: the man's cane is one single object that changes from cane to stool. Closed, it looks like @Image3. Open, it looks exactly like @Image2: black T-shaped handle at the top of one long steel tube that leans outward, a black triangular fabric seat at knee height, a round black joint in the middle where three tubes cross, two steel tubes and one black tube, three legs with grey rubber tips flat on the floor. The number of tubes, the colors and the proportions stay the same.
0-2s: Still holding the handle with his right hand, the man tilts it outward, toward the viewer's left. The tubes pivot at the round black joint like scissors, the three legs spread apart on the floor and the black fabric unfolds and stretches into the flat triangular seat, in one smooth motion.
2-4s: He lets go of the handle, turns his hips and slowly lowers himself onto the black seat, one hand on his thigh. The seat holds him firmly and the three tips stay still on the floor.
4-6s: Seated, his shoulders drop, he breathes out and his face relaxes. The older man in the beige shirt behind him looks down at the stool, raises his eyebrows, and with lips moving says in neutral Mexican Spanish: "Mira nomás, qué buena idea."
The camera tilts down a little late to keep his whole body and the stool in frame. Nobody looks at the camera.
Sound: a soft metallic click as the seat opens, the creak of fabric as he sits, a small sigh, a quiet pharmacy with a fan humming. Say the quoted line just once. No music, no voiceover. No captions, graphics or logos.
```

Resultado (0,072 USD, 81 s; 720x1280, 24 FPS, 144 cuadros, hojas 2 de 2):
- Bien: el bastón se abre sin romperse; personas, manos y farmacia estables; frase exacta y una sola vez.
- Mal: desde ~3,5 s el tubo del mango se convierte en una correa negra; al hablar mueven la boca los dos señores; dos patas salen negras y una de acero (el real: dos de acero y una negra).
- Arreglo sin costo: `replica1/clip1-toma1-3s.mp4`, cuadros 10-81 (0,42-3,42 s) con la frase encima desde 1,3 s, como voz fuera de cuadro. -15,9 LUFS. Pendiente del visto bueno de Sanmi.
- Para los siguientes: decir "two silver steel legs and one black leg", "the steel handle tube stays rigid and silver behind him" y que el sentado tenga la boca cerrada.

## Clip 1, toma 2 (23 dic 2026, pedida por Sanmi): `task_01MAGYXPGBZXKJ50YPTG4YJ42P`
Mismas imágenes y ajustes que la toma 1; cambia el prompt.
```
Vertical 9:16 phone video, one continuous shot, no cuts, that starts exactly on @Image1. It looks like an ordinary home video recorded by a relative standing in the same pharmacy: slight natural hand shake, mild sharpening, flat HDR, slight noise. Same man, same clothes, same people, same pharmacy and same light as @Image1 in every frame.
Product: the man's cane is one single rigid object that changes from cane to stool. Closed, it looks like @Image3. Open, it looks exactly like @Image2. It has three straight rigid metal tubes that cross at one round black joint: tube one is the longest, shiny silver steel, and carries the black T-shaped handle at its top end; tube two is shiny silver steel; tube three is matte black. So on the floor there are two silver legs and one black leg, each with a grey rubber tip. The seat is a flat black fabric triangle at knee height. The tube colors stay the same from the first frame to the last.
0-2s: Still holding the handle with his right hand, the man tilts it outward, toward the viewer's left. The tubes pivot at the round black joint like scissors, the three legs spread apart on the floor and the black fabric unfolds and stretches into the flat triangular seat, in one smooth motion.
2-3.5s: He lets go of the handle, turns his hips and lowers himself onto the black seat, both hands on his thighs. The long silver steel tube with the black handle stays rigid, straight and shiny silver, leaning outward behind his back, fully visible beside him until the last frame. The three tips stay still on the floor.
3.5-6s: Seated, his shoulders drop and his face relaxes into a small closed-mouth smile. His lips stay closed under his mustache; he is only listening. The older man in the beige shirt standing behind him leans a little to look at the stool, raises his eyebrows, and he alone speaks, in neutral Mexican Spanish: "Mira nomás, qué buena idea."
The camera steps back slightly to keep his whole body, the handle and the three legs in frame. Nobody looks at the camera.
Sound: a clear metallic click as the seat opens, the creak of fabric as he sits, a quiet pharmacy with a fan humming and low chatter. Say the quoted line just once. No music, no voiceover. No captions, graphics or logos.
```

Resultado de la toma 2 (0,072 USD, 102 s; 24 FPS, 144 cuadros, hojas 2 de 2; -16,9 LUFS): `replica1/clip1-toma2-6s.mp4`
- Bien: solo mueve la boca el señor de atrás (frase de ~3,5 a 5,1 s, exacta); tubo del mango firme hasta el final; se abre bien.
- Mal, menor: un tubo plateado sale negro debajo de la unión, así que se ven dos patas negras. Después se sienta y casi no se nota.
- Recomendada sobre la toma 1. Tramo útil 0,4-5,2 s; en la edición se acelera el momento de sentarse. Pendiente del visto bueno de Sanmi.

Toma 2 del clip 1 aprobada por Sanmi (23 dic 2026).

## Foto del clip 2, v1 (23 dic 2026): pendiente del visto bueno de Sanmi
- `replica1/clip2-escuela-v1.png`, 941x1672. Tarea `task_01MAGZAZT2M3B5MDB0XW1QE3QJ`: 0,0085 USD. Referencia: bastón abierto.
- Bien: dos tubos plateados y uno negro, un solo color cada uno arriba y abajo de la unión; cuerpo completo; cara y manos.
- Ojo: el asiento se ve algo alto (media pierna) por estar cerca de la cámara; el mango queda entre ella y el asiento; no se ven niños, así que la escuela se intuye.
```
A realistic full-body phone photo of an 80-year-old Mexican grandmother waiting in line on the sidewalk outside a public elementary school in Mexico at pick-up time. Warm brown skin, dark brown eyes, white hair in a low bun with loose strands, slightly messy, a small mole on her chin, age spots on her cheeks. She wears a flowered cotton blouse with a loose fit, a grey knee-length cotton skirt, a thin navy knitted shawl and worn black flat shoes. Beside her, on the viewer's left, her cane is already open as a stool and stands on the sidewalk: exactly the product from the reference image, a flat black fabric triangle seat at her knee height, three straight rigid tubes crossing at one round black joint, two shiny silver steel tubes and one matte black tube, each tube one single color along its whole length, the longest silver tube leaning outward and carrying the black T-shaped handle at its top, three grey rubber tips flat on the ground. Her right hand holds the black handle and her left hand rests on her thigh, knees slightly bent, about to sit down. Her face is clearly visible in three-quarter view, with a tired, slightly asymmetrical expression and a hint of relief. Behind her in line stand a young mother in jeans and a grey t-shirt and a man in a plaid shirt, both looking toward the gate. The place is lived-in and slightly messy: a green metal school gate, a wall painted cream and green with chipped paint, a parked bicycle, a small street stall with a faded umbrella in the distance, cracked grey concrete sidewalk. Soft natural afternoon daylight coming from the side, from the right, with uneven tree shade on the ground. Visible pores, deep wrinkles, subtle redness on the cheeks, small natural blemishes. Natural wrinkles and folds in the clothes. Whole body and the whole stool in frame, from head to shoes, with sidewalk visible below. Shot on a phone with a 26mm lens at chest height, unedited real photograph, not retouched, not airbrushed, no text.
```

## Clip 2, toma 1 (23 dic 2026): `task_01MAGZG120QVAE6ZY3FW55XCDM`
Foto aprobada por Sanmi. Modo `mixto`: 1) foto de la escuela, 2) bastón abierto. 6 s, 9:16.
```
Vertical 9:16 phone video, one continuous shot, no cuts, that starts exactly on @Image1. It looks like an ordinary home video recorded by her daughter waiting in the same line: slight natural hand shake, mild sharpening, flat HDR, slight noise. Same grandmother, same clothes, same people, same school gate and same afternoon light as @Image1 in every frame.
Product: the open stool beside her is one single rigid object and looks exactly like @Image2 in every frame. It has three straight rigid metal tubes that cross at one round black joint: tube one is the longest, shiny silver steel, and carries the black T-shaped handle at its top end; tube two is shiny silver steel; tube three is matte black. Each tube keeps one single color along its whole length, above and below the joint. On the ground there are two silver legs and one black leg, each with a grey rubber tip. The seat is a flat black fabric triangle at knee height. It is already open and stays open; its three tips never move from the ground.
0-1.5s: She lets go of the black handle and takes one short step to stand right in front of the black seat, with her back to it, between the seat and the camera.
1.5-3.5s: Both hands on her thighs, she bends her knees and slowly lowers her hips straight down onto the middle of the black fabric seat, which holds her firmly. Her grey skirt covers her knees. The long silver steel tube with the black handle stays rigid, straight and shiny silver, standing free beside her arm, fully visible until the last frame.
3.5-6s: Seated, both feet flat on the sidewalk, her shoulders drop and she breathes out with relief. In the background, a few children in white and navy school uniforms with backpacks walk out of the green gate toward the waiting families. She turns her head toward the gate and gives a small, tired, closed-mouth smile.
The camera tilts down a little late to keep her whole body and the three legs of the stool in frame. Nobody looks at the camera.
No speech: nobody on screen talks and all lips stay closed. Sound: the soft creak of fabric as she sits, a small sigh, distant children's voices, a school bell far away, light street noise. No music, no voiceover. No captions, graphics or logos.
```

Resultado del clip 2, toma 1 (0,072 USD, 91 s; 24 FPS, 144 cuadros, hojas 2 de 2; -27,8 LUFS): `replica1/clip2-toma1-6s.mp4`
- Bien: colores del bastón correctos en todo el video; se sienta sin atravesar nada; nadie habla; niños con uniforme salen por la reja; sonrisa final.
- Ojo: sentada, el mango queda tapado por su cuerpo; el audio es bajo y se sube en la edición. La niña de enfrente mira hacia la cámara al final.
- Tramo sugerido: sentarse (1,9-3,7 s, acelerado) y la sonrisa (5,2-6 s). Pendiente del visto bueno de Sanmi.

## Foto del clip 3, v1 (23 dic 2026): pendiente del visto bueno de Sanmi
- `replica1/clip3-mercado-v1.png`. Tarea `task_01MAGZHXPS4X4M0XSXA0MVCP75`: 0,0085 USD. Retocada gratis: se borró una marca roja de la ceja que parecía herida.
- Lección: no pedir «scar» en personas mayores; sale como golpe reciente.
```
A realistic full-body phone photo of a 70-year-old Mexican mother and her 32-year-old son on the sidewalk of a street market in Mexico. She has warm brown skin, dark brown eyes, short wavy grey hair, slightly messy, a few age spots and a small scar on her eyebrow. She wears a beige knitted cotton cardigan with a loose fit over a white blouse, dark brown cotton trousers and worn black flat shoes. He has brown skin, short black hair, light stubble, and wears a faded grey cotton t-shirt with a loose fit, blue jeans and worn white sneakers. In front of them, on the viewer's left, stands her cane already open as a stool: exactly the product from the reference image, a flat black fabric triangle seat at her knee height, three straight rigid tubes crossing at one round black joint, two shiny silver steel tubes and one matte black tube, each tube one single color along its whole length, the longest silver tube leaning outward to the viewer's left and carrying the black T-shaped handle at its top, three grey rubber tips flat on the ground. She stands with her back to the seat, knees slightly bent, about to sit down, one hand on her thigh. Her son stands at her other side, on the viewer's right, holding her forearm and her back gently with both hands and looking at her with a caring, slightly asymmetrical smile. Her face is visible in three-quarter view, tired, with a small natural smile. The place is lived-in and slightly messy: stalls with pink and blue tarps, wooden crates of oranges and avocados, a hanging scale, plastic bags, people walking in the background, cracked grey concrete sidewalk with a few stains. Soft natural morning daylight coming from the side, from the left, filtered and slightly tinted by the tarps, uneven. Visible pores, wrinkles on her face, subtle redness on the cheeks, small natural blemishes. Natural wrinkles and folds in the clothes. Both whole bodies and the whole stool in frame, from head to shoes, with sidewalk visible below. Shot on a phone with a 26mm lens at chest height, unedited real photograph, not retouched, not airbrushed, no text.
```

## Video 1: estado (4 clips)
| Clip | Escena | Estado |
|---|---|---|
| 1/4 | Farmacia | Listo: toma 2 aprobada |
| 2/4 | Abuela en la escuela | Listo: toma 1 aprobada |
| 3/4 | Hijo y mamá en el tianguis | Listo: toma 1 aprobada |
| 4/4 | Tres amigas en la alameda | Listo: toma 1 usada en el video |

Clip 2/4 aprobado por Sanmi (23 dic 2026).

### Clip 3/4, toma 1: `task_01MAGZSQ19CGV42RZW7SEEKAZK`
0,048 USD, 81 s; 4 s, 24 FPS, 96 cuadros, hojas 2 de 2; -33,6 LUFS. `replica1/clip3-toma1-4s.mp4`. Imágenes: foto retocada y bastón abierto.
- Bien: bastón con los colores correctos, se sienta sin atravesar nada, nadie habla, se miran y sonríen, ella le da una palmada en la mano.
- Ojo: casi mudo (-55 a -35 dB). En la edición se le pone ambiente de mercado.
```
Vertical 9:16 phone video, one continuous shot, no cuts, that starts exactly on @Image1. It looks like an ordinary home video recorded by a relative at the street market: slight natural hand shake, mild sharpening, flat HDR, slight noise. Same mother, same son, same clothes, same stalls and same morning light as @Image1 in every frame.
Product: the open stool behind her is one single rigid object and looks exactly like @Image2 in every frame. It has three straight rigid metal tubes that cross at one round black joint: tube one is the longest, shiny silver steel, and carries the black T-shaped handle at its top end; tube two is shiny silver steel; tube three is matte black. Each tube keeps one single color along its whole length, above and below the joint. On the ground there are two silver legs and one black leg, each with a grey rubber tip. The seat is a flat black fabric triangle at knee height. It is already open and stays open; its three tips never move from the ground.
0-2s: Her son holds her forearm and her back with both hands and bends a little with her while she slowly lowers her hips straight down onto the middle of the black fabric seat, one hand on her thigh. The seat holds her firmly. The long silver steel tube with the black handle stays rigid, straight and shiny silver, leaning outward on the viewer's left, fully visible until the last frame.
2-4s: Seated, her shoulders drop with relief. She looks up at her son with a warm closed-mouth smile and pats his hand once; he smiles back at her with his lips closed.
The camera tilts down a little late to keep both of them and the three legs of the stool in frame. Nobody looks at the camera.
No speech: the mother and the son do not talk and their lips stay closed. Sound: the soft creak of fabric as she sits, a small sigh, plastic bags rustling, the murmur of a busy street market. No music, no voiceover. No captions, graphics or logos.
```

### Foto del clip 4/4, v1: `task_01MAGZT23YEN4NT79DK5QZEK3P`
0,0085 USD. `replica1/clip4-alameda-v1.png`. Referencia: bastón cerrado.
- Bien: tres bastones iguales al real, tres cuerpos completos, caras visibles, alameda con kiosco y globos.
- Ojo: las dos de los lados aparentan unos 55-60 años, no 70.
```
A realistic full-body phone photo of three Mexican women friends, a 69-year-old, a 72-year-old and a 70-year-old, walking side by side toward the camera on a wide path in a sunny Mexican alameda. All three have brown skin and dark brown eyes. The woman on the viewer's left has shoulder-length dyed reddish-brown hair, slightly messy, a mole on her cheek, and wears a cream cotton blouse with a loose fit, beige cotton trousers and worn brown shoes. The woman in the middle has short grey curly hair, age spots on her forehead and thin glasses, and wears a burgundy knitted wool cardigan with a loose fit over a white blouse, black cotton trousers and black flat shoes; her left hand rests on her hip and her face is slightly asymmetrical, tired but good-humored. The woman on the viewer's right has short salt-and-pepper hair with loose strands, deep smile lines, and wears a navy blue cotton polo shirt, light grey cotton trousers and white sneakers with small stains. Every face is clearly visible. Each woman leans on exactly one closed walking cane held in her right hand, three identical canes in total: exactly the cane from the reference image, black T-shaped handle, folded silver steel tubes, black fabric gathered around the upper middle, a black round clasp below it, grey rubber tips on the ground, waist high. The two women at the sides are looking at their friend in the middle with natural smiles, one hand resting at their side; the woman in the middle stands slightly bent and looks down at the path. The place is a lived-in, slightly messy public park: big old trees, an old wooden kiosk with a table and plastic chairs, a small iron bandstand, a balloon seller and a green metal bench in the distance, dry leaves on the worn stone path. Soft natural morning daylight coming from the side, from the left, through the leaves, with uneven shade on the ground. Visible pores, wrinkles on their faces, subtle redness on the cheeks, small natural blemishes. Natural wrinkles and folds in the clothes. Three whole bodies and three whole canes in frame, from head to shoes, with path visible below and space above their heads. Shot on a phone with a 26mm lens at chest height, unedited real photograph, not retouched, not airbrushed, no text.
```

### Clip 4/4, toma 1: `task_01MAH05JJKPY0Z1KW8FSP1Q18M` (aprobado por Sanmi, 23 dic 2026)
8 s, 9:16, `mixto`: 1) foto de la alameda, 2) bastón abierto, 3) bastón cerrado. Señales de México: kiosco, globero, papel picado, carrito de esquites y «tantito».
```
Vertical 9:16 phone video of two shots joined by one hard cut. It starts exactly on @Image1. It looks like an ordinary home video recorded by a granddaughter in a Mexican alameda: slight natural hand shake, mild sharpening, flat HDR, slight noise. Same three women, same clothes, same park and same morning light as @Image1 in both shots.
Product: there are exactly three identical canes, one per woman. Closed, each looks exactly like @Image3. Open as a stool, each looks exactly like @Image2: three straight rigid metal tubes that cross at one round black joint; tube one is the longest, shiny silver steel, and carries the black T-shaped handle at its top end; tube two is shiny silver steel; tube three is matte black. Each tube keeps one single color along its whole length, above and below the joint. Two silver legs and one black leg per stool, each with a grey rubber tip, and a flat black fabric triangle seat at knee height.
Shot 1, 0-4s: The three women walk slowly side by side toward the camera, each leaning on her own closed cane. The woman in the middle, with grey curly hair, glasses and the burgundy cardigan, slows down, holds her hip and stops. Only she speaks. She alone says, in neutral Mexican Spanish: "Espérenme tantito, me duele la cadera." The woman in the cream blouse and the woman in the navy polo shirt only listen, their lips stay closed the whole time, and they stop beside her.
Shot 2, 4-8s: Hard cut to the same path. The three women are already seated side by side, each on her own open stool, feet flat on the ground, facing slightly toward each other. The woman in the burgundy cardigan rests her hands on her lap, relieved. They look at each other and laugh softly. The stools stay rigid and still; the handles stay visible beside the women. In the background, strings of colorful papel picado hang between the trees a small street cart sells corn in cups, and one small Mexican flag, green, white and red in vertical stripes, hangs from the bandstand, slightly out of focus.
Nobody looks at the camera. After the quoted line nobody talks, they only laugh. Say the quoted line just once.
Sound: footsteps and rubber tips on stone, birds, distant park murmur, then soft shared laughter. No music, no voiceover. No captions, graphics or logos.
```

## Créditos del Video 1 (tope de Sanmi: 1,8 por video, desde el Video 2)
| Pieza | Créditos |
|---|---|
| Toma que copió el viral (no sirve) | 1,44 |
| 4 fotos | 0,34 |
| Clip 1/4, tomas 1 y 2 | 1,44 |
| Clip 2/4 | 0,72 |
| Clip 3/4 | 0,48 |
| Clip 4/4 | 0,96 |
| **Total** | **5,38 (0,54 USD)** |

Resultado del Clip 4/4, toma 1 (0,96 créditos, 122 s; 24 FPS, 192 cuadros, 2 escenas con corte en 3,96 s, hojas 3 de 3; -17,6 LUFS): `replica1/clip4-toma1-8s.mp4`
- Bien: solo habla la del suéter vino, frase exacta (~1,6-3,9 s); bastones correctos; risas; kiosco, globos, papel picado, esquites y bandera con colores en orden.
- Mal, menor: sentadas, el mango de la derecha sube por delante de su pierna y el de en medio no se ve.
- Tramo sugerido: 1,3-3,9 s (frase) y 5,0-8,0 s (risas y bandera).

## Textos propuestos para el Video 1 (falta que Sanmi elija)
- A: Si tu papá ya no aguanta las filas, mira esto 👀 / Su bastón se abre y es su asiento / Descansa donde quiera, y tú más tranquilo / Para que siga saliendo con los suyos 🥹 / Más info en mi perfil 🔗
- B (recomendada): ¿Tus papás ya casi no salen porque se cansan? 🥺 / Llevan su asiento en el bastón / Se sientan donde quieran, y tú más tranquilo / Y vuelves a escuchar: «¿a dónde vamos hoy?» 🥹 / Más info en mi perfil 🔗

## VIDEO 1 TERMINADO (23 dic 2026): `video1-nitorelo.mp4`
- 14,88 s, 1080x1920, 24 FPS, 357 cuadros, hojas 5 de 5, -17,4 LUFS. Textos B aprobados por Sanmi. Clip 4/4 usado con esa aprobación.
- Escenas: farmacia 0-3,75 · escuela 3,75-6,38 · tianguis 6,38-8,58 · alameda 8,58-14,88. Llamado al perfil solo, 12,88-14,88.
- Versión 2: textos arriba (9 %). Se bajó la imagen en farmacia, escuela y tianguis con `bajar_imagen.py` para no tapar caras.
- Partes sin diálogo aceleradas de 1,45 a 1,55 veces; frases a velocidad normal.
- Canción puesta: «Lean on Me», Bill Withers, fragmento oficial de 30 s de SoundCloud. Baja bajo las voces; la batería entra en «Más info». -13,8 LUFS. 357 cuadros revisados.
- Se rehace con `python3 replica1/montar_video1.py <temporal> <salida>`.
