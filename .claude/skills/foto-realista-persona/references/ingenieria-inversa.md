# Ingeniería inversa del prompt «foto realista de persona» (14 dic 2026)

**Método:** el de REA (`morluto/rea`, paquete `rea-agents@6.10.1`), aplicado a texto en vez de a un programa.
REA no lee prompts: sus comandos (`inspect`, `decompile`, `compare-artifacts`…) son para apps, páginas y binarios.
Lo que sí copiamos es su **forma de trabajar**, sacada de su guía `references/evidence-workflows.md`
(`npx -y rea-agents@6.10.1 guidance --query reconstruction`):

1. **Evidencia con id:** cada pieza del original se anota con un id (E1, E2…) y la frase exacta que la prueba.
2. **Hechos vs. hipótesis vs. incógnitas:** lo que se ve en el texto es un hecho; por qué funciona es hipótesis; lo que
   no se puede saber sin generar la imagen queda como incógnita (como `record_unknown` de REA).
3. **Lista de obligaciones** (como `build-reconstruction-obligation-ledger`): la reconstrucción tiene que cumplir
   cada pieza. La revisa `scripts/revisar_prompt.py` sin IA.
4. **Comparar por identidad de pieza** (como `compare-artifacts`): original contra nuevo, pieza por pieza
   (`revisar_prompt.py --comparar a.txt b.txt`).
5. **Un «pasa» solo cubre lo declarado:** que el texto cumpla las 12 piezas no prueba que la imagen salga bien
   (igual que `verify_reconstruction`: «A pass covers only declared comparable claims»).

Prompt original: `references/prompt-original.txt` (135 palabras, en inglés).

## 1. Evidencia (hechos del texto)

| Id | Pieza | Frase exacta del original | Pieza de la plantilla |
|---|---|---|---|
| E1 | Abre declarando foto real + encuadre | «A realistic full-body photo of» | P1, P2 |
| E2 | Edad exacta | «a 27-year-old man» | P3 |
| E3 | Pelo: largo + color + textura + imperfección | «short natural blond hair, slightly messy» | P4 |
| E4 | Marcas de la cara | «light stubble and a few light freckles across his nose» | P4 |
| E5 | 3 prendas, cada una con color + material/ajuste | «a cream knit sweater, slightly loose dark-blue leans and clean white sneakers» | P5 |
| E6 | Lugar «vivido» + 4 objetos concretos | «a real, lived-in bedroom: an unmade bed with grey sheets, a wooden desk with a laptop and a lamp, a plant by the window» | P6 |
| E7 | Luz: fuente + calidad + dirección | «soft daylight coming in from the side» | P7 |
| E8 | Pose y mirada (sirve como foto de referencia de avatar) | «He stands naturally… He faces the camera, face clearly visible» | P8 |
| E9 | Expresión imperfecta | «a relaxed, slightly asymmetrical smile» | P9 |
| E10 | Piel real con 3 imperfecciones | «visible pores, subtle redness on the cheeks, small natural blemishes» | P10 |
| E11 | Tela real | «Fabric with natural wrinkles and folds» | P11 |
| E12 | Técnica: proporción, color, foco, lente | «Realistic proportions, true-to-life colors, sharp focus, shot on a 35mm lens» | P12 |
| E13 | Negar el retoque (solo al final) | «looks like an unedited real photograph, not retouched, not airbrushed» | P12 |
| E14 | Formato | «16:9, 4K» | (parámetro, no pieza) |

**Orden observado:** qué foto es → quién → qué viste → dónde → luz → pose/cara → piel → tela → técnica → anti-retoque → formato.
Va de lo general a lo fino, igual que un fotógrafo describe una toma.

**Patrones medidos** (con `revisar_prompt.py`):
- 19 palabras de imperfección controlada (`slightly` ×3, `natural` ×5, `light` ×2, `a few`, `subtle`, `small`, `relaxed`, `loose`, `unmade`, `lived-in`, `asymmetrical`…).
- 0 palabras de «anuncio» (`masterpiece`, `8k`, `hyperrealistic`, `flawless`, `beautiful`, `cinematic`).
- Las negaciones están juntas al final (2), no repartidas.
- Todo son sustantivos concretos (cama, escritorio, laptop, lámpara, planta), nada abstracto («ambiente acogedor»).

## 2. Hipótesis (por qué funciona)
- **H1:** los modelos de imagen tienden a «embellecer». Pedir imperfecciones concretas (poros, rojeces, pelo despeinado, cama sin hacer, arrugas) empuja contra eso; nombrarlas funciona mejor que decir solo «realista».
- **H2:** evitar palabras de anuncio/render evita el look de IA (piel de plástico, luz de estudio).
- **H3:** «35mm» + «unedited» + «not airbrushed» imita una foto de celular o cámara normal, no de revista.
- **H4:** «faces the camera, face clearly visible» hace que la foto sirva de **referencia** para después animarla o ponerle el producto (flujo avatar UGC).

## 3. Fallas encontradas en el original
1. **Error de dedo «leans» → «jeans».** El revisor lo confirma: sin esa palabra, el modelo no recibe ninguna palabra de pantalón (P5 falla). Puede salir con otro pantalón o con uno raro.
2. **16:9 con cuerpo completo:** en horizontal, una persona de pie queda pequeña y con mucho cuarto. Para TikTok/Reels/avatar conviene 9:16 o 4:5.
3. **Choque cuerpo completo vs. cara muy visible:** a cuerpo completo la cara ocupa poco. Si la meta es referencia de avatar, conviene «three-quarter body» o una segunda foto medium shot.
4. **«4K» en el texto no cambia nada:** la resolución (y el costo) los pone la herramienta. En APIMart la regla es 1K.
5. **No menciona las manos,** que es donde la IA más falla. Falta algo como «hands relaxed at his sides».
6. **No dice altura ni distancia de cámara** (p. ej. «camera at chest height, about 3 m away»), que ayuda a la proporción.

## 4. Incógnitas (solo se resuelven generando)
- **U1:** si `gpt-image-2.6-sunburst` respeta mejor las imperfecciones de piel que `flare`. Falta confirmar con 1 prueba (gasta créditos: solo con el «sí» de Sanmi).
- **U2:** si el conector APIMART con `size: "9:16"` saca la persona completa sin cortarle los pies.

## 5. Versión corregida (pasa 12/12)
Ver `references/prompt-mejorado.txt`. Cambios: «jeans», 9:16, «three-quarter body», manos, altura de cámara; se quitó «4K».
