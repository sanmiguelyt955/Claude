# Muse Video 2 (Meta): fortalezas, debilidades y comparativa con Veo 3.1, Kling 4.x, Seedance 2/2.5, MiniMax H3 y HappyWan (estado al 21 dic 2026)

Nota de contexto: Muse Video 2 salió el 16 dic 2026 (5 días antes de esta nota). Casi todas las reseñas son del 16-19 dic, con pocas pruebas por reseña. Existe un "Muse Video" de primera generación (oct-nov 2026) que algunas fuentes mezclan; abajo se indica cuándo un dato es de la versión 1. Ojo también con sitios de nombre parecido (muse-video.co, musevideo.ai) que NO son de Meta.

## 1. ¿Cuáles son las fortalezas y debilidades documentadas de Muse Video 2?

### Takeaway
Su punto más fuerte es la actuación humana realista y el look de "video de celular" (UGC): miradas, pausas, microexpresiones, movimiento de mano/teléfono creíble, sonido nativo y hasta 30 s con cortes automáticos. Sus límites claros: solo 720p, texto/etiquetas y logos poco fiables (inventa marcas), identidad de cara que se desvía en primeros planos, objetos que desaparecen de las manos en acción, voces que cambian entre clips y "no music" que a veces ignora.

### Cited Findings
**Especificaciones oficiales y límites declarados por Meta**
- 4-30 s por clip (10 s por defecto), solo 720p ("the default and only value"), seis relaciones de aspecto de 21:9 a 9:16, hasta 20 imágenes, 5 videos y 5 audios de referencia; render normalmente de 1 a 4 minutos — [MACCUS](https://maccus.fr/en/meta-muse-video-2/); [AI.info](https://ai.info/news/meta-muse-image-2-video-2-api)
- Meta advierte que las referencias mantienen al personaje "but not always exactly", que "a voice can change from one clip to the next" y que la melodía o el tempo pueden no continuar limpio al extender un clip — [AI.info](https://ai.info/news/meta-muse-image-2-video-2-api); [Oakgen](https://oakgen.ai/blog/muse-video-2)
- La guía oficial de prompts de Meta: clips de ~20 s o más pueden meter un corte; ~10 s es el punto óptimo de calidad y obediencia; el sonido siempre está activo y los personajes pueden hablar aunque no escribas diálogo ("no music" a veces se ignora) — [Oakgen, resumiendo la guía de Meta](https://oakgen.ai/blog/muse-video-2)
- Guía oficial de Meta: en escenas de acción "objects can vanish from hands, and damage can reset after a cut"; una "static camera" en un sprint rara vez funciona; movimiento grande y cámara rápida cuestan detalle fino; el modelo tiende a añadir luz de relleno en escenas oscuras — [Meta Model API, guía de prompts](https://dev.meta.ai/docs/skills/muse-video-2-guide)
- Guía oficial sobre texto: puede dibujar texto legible si escribes las palabras exactas entre comillas; si pides "un menú" sin texto exacto, inventa palabras o manchas; aun con texto exacto "is a strong start, not a guarantee"; recomienda superponer el texto en edición si hay errores — [Meta Model API](https://dev.meta.ai/docs/skills/muse-video-2-guide)
- Guía oficial sobre productos: usar hoja de producto multi-ángulo (frente, lado, atrás, arriba + primeros planos de gráficos/grabados), porque una sola foto pierde primero los gráficos y detalles traseros; las imágenes pesan más que el texto contradictorio — [Meta Model API](https://dev.meta.ai/docs/skills/muse-video-2-guide)
- Bloquea celebridades A-list, políticos nacionales y personajes icónicos de estudios (nombrados o en referencia) y falsos testimonios; el filtro corre sobre el video final y el mismo prompt puede pasar una vez y fallar otra — [MACCUS](https://maccus.fr/en/meta-muse-video-2/)

**Fortalezas según reseñas**
- Auditoría de 339 clips de creadores: S-Tier (#1) en UGC hiperrealista en inglés y actuación humana (contacto visual, microexpresiones, pausas incómodas, acentos), cortes auto-dirigidos desde una sola frase y edición de video/eliminación de sujetos; inglés y tono de sala "shockingly lifelike" — [DEV Community / APIMODELS (Super Lewis)](https://dev.to/super_lewis/meta-muse-video-2-review-339-verified-cases-0037s-api-1-ugc-acting-honest-720p-limits--2gii) (nota: el autor vende acceso API, posible sesgo)
- Prueba de 24 clips (3 intentos por escena): en UGC/handheld Muse 85,2 vs Kling 4.0 75,0 de autenticidad (selfie caminando 84,7 vs 84,0; cruce mojado 82,3 vs 67,3; perro trayendo pelota 88,7 vs 73,7). La mano/pelota/perro de Muse sacó 97/100 — [Kairevicius](https://kairevicius.com/blog/which-ai-video-model) (evaluador: una IA, Codex, con nombres visibles)
- Higgsfield: "UGC is where Muse Video 2.0 feels most at home" (GRWM, ASMR, unboxing, reseñas de comida, live shopping); toalla-tiburón igual en 5 tomas sin rerolls; captions escritas en el prompt salen exactas — [Higgsfield guide](https://higgsfield.ai/guides/muse-video-2) (vendedor del modelo; sus propios ejemplos elegidos)
- Prueba de selfie UGC 9:16 de 4 s: la frase salió palabra por palabra (0,0-3,3 s), con vaivén de mano y luz plana de baño que "reads as a real selfie" — [Seeddance blog](https://www.seeddance.io/blog/muse-video-2-guide)
- Personaje con texto: en una toma el "Sundays" de la gorra se volvió garabato; al nombrar la palabra en el prompt salió bien en 3 cortes — [All About Muse](https://allaboutmuse.com/news/muse-video-2-image-2/)

**Debilidades según reseñas**
- Imprimió en un frasco una etiqueta parecida a una marca real de skincare que nunca se pidió; primer cuadro con foto de producto re-renderizado (SSIM 0,86, no idéntico); escena sin voz salió casi muda (−40,5 LUFS, sin el "clink" pedido); la edición de un clip vertical de 4 s fue rechazada dos veces por error de parámetro — [Seeddance blog](https://www.seeddance.io/blog/muse-video-2-guide)
- Cabezas parlantes sentadas: Kling 4.0 88,2 vs Muse 80,8; Muse 0/3 clips "usables con un recorte" (labios cierran temprano en una palabra; ambos modelos metieron música pese a pedir "no music") — [Kairevicius](https://kairevicius.com/blog/which-ai-video-model)
- Prueba con imagen de referencia estilizada: Muse "pushed too much realism" y no conservó el estilo ni el color de la referencia; cámara y acción "a little less precise than Kling"; manos y pelaje en contacto menos limpios — [Aumentados](https://www.aumentadosco.com/ai-lab/en/muse-video-2-vs-kling-4-5-preview-seedance-2-5-happywan.md) (prompt escrito para Kling, sesgo admitido)
- Higgsfield (pruebas del 14 dic) reportó que "struggled with action scenes and object handling, with faces and bodies drifting" — [Oakgen](https://oakgen.ai/blog/muse-video-2)
- Audio: ingenieros señalan siseo/corte en medios-agudos en stems profesionales y el chino suena sintético; 720p a 24 fps sin 1080p/4K nativo — [DEV Community](https://dev.to/super_lewis/meta-muse-video-2-review-339-verified-cases-0037s-api-1-ugc-acting-honest-720p-limits--2gii)
- Versión 1 (Muse Video, nov 2026, no la 2): la cara cambia al acercarse la cámara (maquillaje más fuerte, "otra persona") y los logos se deforman; el autor dice que Grok y Kling mantienen mejor la cara y los logos — [NSP (japonés)](https://nsp-jp.com/blog/muse-video-generation-test/); deriva de identidad y de estilo también en posts de X sobre la v1 — [Atlas Cloud](https://www.atlascloud.ai/blog/tips/meta-muse-video-early-examples)
- La reivindicación de "consistencia con referencias" no publica tasa; un hilo de HN nota que el ejemplo "Put me in it" falla brevemente cuando el sujeto queda tapado por la salpicadura (oclusión) — [moltbook](https://www.moltbook.com/post/06804cba-492b-4b5c-9901-7da3ccc25865)
- Velocidad: espera mediana 73-97 s en fal frente a 224-247 s de Kling 4.0 — [Kairevicius](https://kairevicius.com/blog/which-ai-video-model); DesignArena reporta 36 s de media — [reAPI](https://reapi.ai/resources/muse-video-2-vs-seedance-2-5-kling-4-5-benchmarks-workflow)

### Inferences
- Para hiperrealismo tipo celular (una persona, una acción simple, luz real nombrada, mano que mueve el teléfono) Muse es hoy la mejor opción documentada. Para texto en pantalla, logos y etiquetas de producto: escribir el texto exacto, dar hoja de producto multi-ángulo, y lo más seguro es superponer etiqueta/logo en edición.
- Las debilidades se concentran donde todos los modelos fallan (oclusión, manos con objetos, acción rápida), pero el dato de "manos limpias" en la prueba del perro sugiere que en acciones lentas y bien descritas paso a paso rinde muy bien.
- Clips de ~10 s y escenas con una sola acción reducen cortes inesperados y deriva.

### Gaps
- No encontré pruebas específicas de manos con dedos (conteo de dedos) ni de "morphing" medido en Muse Video 2; solo observaciones cualitativas.
- No pude leer el post oficial de Meta (about.fb.com no accesible); los límites oficiales vienen citados por terceros y de la guía de dev.meta.ai.
- Muy pocas pruebas por reseña (1-3 intentos); el modelo tiene 5 días.

## 2. ¿Cómo rankea en leaderboards/arenas públicas y en comparativas de reseñadores?

### Takeaway
Muse Video 2 es #1 en texto-a-video de Artificial Analysis (Elo 1260, +51 sobre el #2) y #1 en Arena (LMArena) y en los 4 tableros de DesignArena, pero en imagen-a-video de AA está en un empate de 3 (1185) y en DesignArena sus ventajas frente a Kling 4.5 y Seedance 2.5 son de solo 10-16 Elo en varios tableros. Veo 3.1 está muy abajo (puesto 35, Elo 962) porque es de 2025.

### Cited Findings
- AA-Video-T2V v2.1 (con audio), leído 21 dic 2026: 1) Muse Video 2 (720p) 1260 ±13, $4,80/min; 2) PixVerse V7 1209; 3) HappyWan 1197 ($12/min); 6) Wan 3.0 1169; 7) MiniMax H3 (768p) 1161 ($4,80/min); 9) Seedance 2.5 1151 ($34,12/min); 12) MiniMax H3 Max 1148; 13) Gemini Omni Flash 1.2 1148; 15) Kling 4.0 1143 ($12,60/min); 16) Seedance 2.0 1135 ($22,45/min); 22) Seedance 2.5 Flash 1117; 32) Kling 3.0 1080p Pro 1000 (ancla); 35) Veo 3.1 962 ($24/min); 36) Veo 3.1 Fast 950; 37) Veo 3.1 Lite 949. Kling 4.5 Preview no aparece. — [Artificial Analysis T2V](https://artificialanalysis.ai/video/leaderboard/text-to-video)
- AA-Video-T2V-Silent (sin audio): Muse 1248, PixVerse V7 1196, HappyWan 1196 — [Artificial Analysis T2V](https://artificialanalysis.ai/video/leaderboard/text-to-video)
- AA imagen-a-video v2.1: Muse 3.º en empate de tres (1185 ±13); Veo 3.1 37.º (950) — [OrcaRouter](https://www.orcarouter.ai/blog/muse-video-2-vs-google-veo-3-1)
- #1 en 5 de 6 tableros de video de Artificial Analysis — [DEV Community](https://dev.to/super_lewis/meta-muse-video-2-review-339-verified-cases-0037s-api-1-ugc-acting-honest-720p-limits--2gii); [reAPI](https://reapi.ai/resources/muse-video-2-vs-seedance-2-5-kling-4-5-benchmarks-workflow)
- Arena (antes LMArena), 16 dic: T2V #1 1595 (Gemini Omni 1.2 #2 1539, Kling 4.0 #5 1507, Seedance 2.5 #7 1486, Muse Video v1 #12 1457); I2V #1 1580 (+72); Video Edit #1 1451 (+27 sobre Wan 3.0) — [reAPI](https://reapi.ai/resources/muse-video-2-vs-seedance-2-5-kling-4-5-benchmarks-workflow)
- DesignArena: Multi-imagen→video #1 1416 vs Seedance 2.5 1310 / Kling 4.5 Preview 1278; T2V #1 1419 vs Gemini Omni 1409 / Kling 4.5 1408; I2V #1 1429 vs Kling 4.5 1413; Multimodal #1 1358 vs Seedance 2.5 1344 — [reAPI](https://reapi.ai/resources/muse-video-2-vs-seedance-2-5-kling-4-5-benchmarks-workflow)
- Compitió como "Black Swan" en la arena de Higgsfield — [Higgsfield](https://higgsfield.ai/guides/muse-video-2)
- PublicAI Index: #1 de 14 modelos de video — [PublicAI](https://publicai.io/model-index/video/m/muse-video-2)
- Reseñadores: Aumentados (1 prueba, imagen estilizada) puso Kling 4.5 Preview "by far the best", Muse "good" — [Aumentados](https://www.aumentadosco.com/ai-lab/en/muse-video-2-vs-kling-4-5-preview-seedance-2-5-happywan.md); Kairevicius: Kling 4.0 para entrevista sentada, Muse para video de celular — [Kairevicius](https://kairevicius.com/blog/which-ai-video-model)
- Benchmark previo (11 dic, sin Muse 2) de realismo urbano 1080p: Seedance 2.5 9,6, HappyWan 9,4, Kling 4.0 9,2, Veo 3.1 Quality 8,7 — [Promptwise](https://promptwise.com/blog/ai-video-and-image-benchmark-december-2026/)
- Febrero 2026 (sin Muse): Veo 3.1 ganó en realismo, física y texto legible en pantalla — [Dan Taylor-Watt](https://dantaylorwatt.substack.com/p/ai-video-supertest-e11)

### Inferences
- Las arenas premian preferencia general (incluido audio); el liderazgo es claro en T2V pero estrecho en I2V, que es el modo que más importa si se parte de una foto de producto.
- Veo 3.1 sigue siendo útil si se necesita texto legible y 1080p, pero en preferencia ciega está ~300 Elo detrás.

### Gaps
- No pude abrir directamente LMArena/Arena ni DesignArena; esos números vienen de reAPI (revendedor). No hay ranking de Kling 4.5 Preview en Artificial Analysis.
- Ninguna arena separa "UGC con producto" ni "bebés/niños".

## 3. Precio por segundo / por clip en APIMART y vidIQ vs rivales

### Takeaway
Muse Video 2 es de los más baratos: lista de Meta $0,08/s (igual que Veo 3.1 Lite, 5 veces menos que Veo 3.1 estándar a $0,40/s). En APIMART cuesta alrededor de $0,012/s (modelo `muse-video-2-ext`), un 10 s ≈ $0,12. En vidIQ cuesta 130 créditos por 10 s, frente a 400 de Kling 4.5, 380 de Seedance 2.5, 528 de Veo 3.1 (8 s), 140 de HappyWan y 60 de MiniMax H3.

### Cited Findings
**vidIQ (consultado con `vidiq_generation_models_list` el 21 dic 2026, créditos por clip):**
- Muse Video 2: 130 créditos/10 s, 720p, 4-30 s, hasta 9 referencias; "bestAt: realistic acting and visual effects" — vidIQ generation_models_list (herramienta conectada, sin URL pública)
- MiniMax H3: 60/10 s (768p/2K, 4-15 s, por defecto); HappyWan: 140/10 s (480p-1080p, 2-30 s); Gemini Omni Flash: 170/10 s; Seedance 2 Fast: 250/10 s; Seedance 2: 300/10 s (hasta 1080p); Seedance 2.5: 380/10 s (720p, hasta 30 s); Kling 4.5 Preview: 400/10 s (1080p, hasta 45 s, sin referencias); Veo 3.1 Lite: 64/8 s (sin referencias); Veo 3.1 Fast: 136/8 s; Veo 3.1: 528/8 s; FLUX 3.1 Video: 70/10 s sin audio — vidIQ generation_models_list

**APIMART:**
- Página de APIMART: `muse-video-2-ext`, Gold $0,012/s (lista $0,015/s, Diamond $0,0108/s), 720p, 4-30 s; precio Gold del 12 nov 2026 era ~$0,0024/s (posiblemente la v1) — [APIMart Muse Video](https://apimart.ai/model/muse-video)
- 01Router lista APIMart como el más barato para Muse Video 2: desde $0,0157/s; KIE AI $0,031/s; fal, OpenRouter, Vercel etc. $0,0836/s — [01Router](https://01router.com/pricing)
- Rivales en 01Router (precio mínimo entre proveedores, APIMart cuando es el más bajo): Seedance 2.5 APIMart desde $0,060/s (pero T2V 720p $0,309/s en la tabla); Kling 4.0 APIMart desde $0,088/s (T2V 720p $0,146/s); Kling 4.5 Preview APIMart desde $0,055/s; MiniMax H3 Max APIMart desde $0,039/s (768p $0,084/s); Gemini Omni Flash 1.2 desde $0,021/s; Seedance 2.6 desde $0,158/s — [01Router](https://01router.com/pricing)

**Listas oficiales / otros:**
- Muse $0,08/s (input de video también se cobra a $0,08/s al editar/extender); 30 s = $2,40. Veo 3.1 $0,40/s estándar, $0,12/s Fast, $0,08/s Lite; un plano de 8 s: Muse $0,64 vs Veo $3,20 — [OrcaRouter](https://www.orcarouter.ai/blog/muse-video-2-vs-google-veo-3-1)
- Fal (17 dic): $0,20 por clip de 5 s Muse (a mitad de precio) vs $0,785 Kling 4.0 — [Kairevicius](https://kairevicius.com/blog/which-ai-video-model)
- reAPI: Muse $0,011/s; Seedance 2.5 720p T2V $0,2224/s (10 s = $2,22); Kling 4.5 $0,0559/s 480p, $0,2096/s 1080p; Gemini Omni 1.2 $0,063/s 720p — [reAPI](https://reapi.ai/resources/muse-video-2-vs-seedance-2-5-kling-4-5-benchmarks-workflow)

### Inferences
- En vidIQ, Muse cuesta ~1/3 de Kling 4.5 o Seedance 2.5 por cada 10 s, y ~1/4 de Veo 3.1 por segundo: es el modelo "premium" más barato del menú.
- En APIMART el precio es tan bajo (~$0,12 por 10 s) que conviene generar 3-5 tomas por idea y elegir la mejor, en vez de afinar un solo intento.

### Gaps
- No encontré el precio de Veo 3.1 ni de HappyWan en APIMART; tampoco el precio por variante de Seedance/Kling específicamente en APIMART (01Router mezcla proveedores en sus tablas).
- El precio de APIMART cambió mucho entre noviembre ($0,0024/s) y diciembre ($0,012/s); verificar el precio vivo antes de cada lote.
- No queda claro si `muse-video-2-ext` de APIMART es exactamente el mismo endpoint que el oficial de Meta (el sufijo "-ext" no está explicado).

## 4. Para anuncios verticales cortos tipo UGC con producto (persona manipulando un producto, bebé en la bañera), ¿qué modelo recomiendan y por qué?

### Takeaway
Para UGC hiperrealista con una persona y un producto, los reseñadores recomiendan Muse Video 2 (autenticidad de celular, actuación, sonido, barato, rápido), pero con dos condiciones: escribir/controlar el texto de la etiqueta (o superponerla en edición) y dar foto o hoja del producto. Para una persona hablando fija a cámara, Kling 4.0/4.5 gana en labios y expresión; para empaque/logo exacto y 1080p, Kling o Seedance. No encontré ninguna prueba publicada con bebés.

### Cited Findings
- "UGC is where Muse Video 2.0 feels most at home" y ejemplos de GRWM, ASMR, unboxing, live shopping desde una foto de producto — [Higgsfield](https://higgsfield.ai/guides/muse-video-2)
- Ruta recomendada: Muse para UGC en inglés hiperrealista, actuación en toma continua y edición; Kling 4.5 para anime/acción 1080p de 30-45 s; HappyWan para hojas de 3-50 personajes. Receta UGC skincare 9:16 con "4 locks": lugar/acción, fuente de luz real (nunca "cinematic lighting"), un solo modo de cámara (p. ej. "9:16 candid iPhone selfie"), descripción del personaje copiada igual en cada tramo — [DEV Community](https://dev.to/super_lewis/meta-muse-video-2-review-339-verified-cases-0037s-api-1-ugc-acting-honest-720p-limits--2gii)
- "I'd use Kling 4.0 for a seated interview and Meta Muse Video 2 for candid phone footage"; truco para Muse: describir quién sostiene el teléfono y qué lo mueve ("slight accidental phone wobble as the person catches it"), y escribir la secuencia de manos paso a paso — [Kairevicius](https://kairevicius.com/blog/which-ai-video-model)
- Riesgo en anuncios: etiqueta parecida a marca real inventada; escribe la etiqueta o da tu packshot y revisa cada cuadro; si necesitas el packshot exacto en el cuadro 1, corta a tu foto — [Seeddance blog](https://www.seeddance.io/blog/muse-video-2-guide)
- Para productos, Meta pide hoja multi-ángulo con primeros planos de gráficos — [Meta Model API](https://dev.meta.ai/docs/skills/muse-video-2-guide)
- Veo 3.1 es el mejor en texto legible sobre objetos (prueba de febrero) — [Dan Taylor-Watt](https://dantaylorwatt.substack.com/p/ai-video-supertest-e11); Kling 4.5 conserva mejor estilo/color de la imagen de referencia — [Aumentados](https://www.aumentadosco.com/ai-lab/en/muse-video-2-vs-kling-4-5-preview-seedance-2-5-happywan.md)
- Seedance 2.5 admite 1080p/4K y hasta 30 imágenes + 10 videos de referencia, útil si el producto debe ser idéntico — [reAPI](https://reapi.ai/resources/muse-video-2-vs-seedance-2-5-kling-4-5-benchmarks-workflow)

### Inferences
- Tabla "qué modelo para qué toma" (síntesis de lo anterior):
  - UGC de celular, persona usando el producto, reacción, unboxing, ASMR, bañera/agua/salpicadura lenta → **Muse Video 2** (720p, 8-12 s, 9:16), con etiqueta escrita en el prompt o tapada/superpuesta en edición.
  - Persona sentada hablando a cámara con frase exacta y labios perfectos → **Kling 4.0/4.5**.
  - Plano de producto con logo/etiqueta que debe salir exacto, o entrega en 1080p → **Kling 4.5** (1080p) o **Seedance 2/2.5** (muchas referencias); Veo 3.1 si el texto es lo crítico.
  - Toma larga continua 16-30 s con cámara ambiciosa → **HappyWan** (y Muse si es UGC).
  - Volumen barato / borradores → **MiniMax H3** (60 créditos/10 s en vidIQ) o Muse en APIMART.
- Bebé en bañera: agua, piel y gestos tiernos son terreno donde Muse rinde (agua/salpicadura en el cruce mojado, mano + objeto en la prueba del perro), pero hay dos riesgos: (a) los filtros de seguridad con menores (no documentado para bebés en una bañera, pero el filtro corre sobre el video final y puede fallar al azar); (b) oclusión por agua/espuma rompe la identidad. Recomendable: plano con el bebé vestido o cubierto por espuma, encuadre de manos del adulto + producto, y generar varias tomas.
- Como el upscale no es nativo, si la plataforma pide 1080p conviene escalar después (las reseñas mencionan FlashVSR), aunque en TikTok/Reels 720p suele bastar.

### Gaps
- No encontré ninguna reseña ni prueba de Muse Video 2 (ni de los rivales) con bebés o niños, ni la política exacta de Meta sobre menores en referencias o escenas de baño.
- No hay comparación directa Muse vs Veo 3.1 / Seedance 2.5 en el mismo anuncio UGC con producto; las recomendaciones salen de pruebas separadas.
- Los rankings de UGC son de pocos clips y evaluados por IA (Kairevicius) o por vendedores (Higgsfield, APIMODELS, reAPI).
