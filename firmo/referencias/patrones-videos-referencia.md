# Patrones de los 44 videos de referencia (entrenamiento de Sanmi, 9-dic-2026)

Sanmi pasó 45 videos de anuncios de producto en TikTok/Reels (mascotas, bebés, anime, navidad, motos, viajes, etc.).
Uno (`Link in bio mustang…`) llegó dañado (sin `moov atom`) y no se pudo abrir: **44 analizados**.
Método: skill `video-claude` (todos los cuadros a 30 fps, hojas con tiempos, volumen y voz con Cloudflare Whisper)
+ láminas de 6 cuadros por video (`laminas/lamina_1..6.jpg`, orden en `laminas/indice_videos.txt`).
Ritmo de cortes por video: `ritmo_cortes.txt`.

**Límite honesto:** son ejemplos que Sanmi eligió. No tengo vistas, retención ni ventas de ninguno, así que esto
describe **qué repiten**, no **qué convirtió mejor**. Los conteos son a ojo sobre las láminas.

> **Cómo usar este documento (corrección de Sanmi, 9-dic-2026):** todo lo de abajo son **ejemplos de lo que otros hacen, no reglas**.
> Las fórmulas, longitudes y tiempos son inspiración. Lo que manda en cada video de Firmo es **segmentar**:
> el texto debe hablarle a **un tipo de persona concreto** y llevar **palabras clave** que esa persona busca, para vender más.
> Ver la sección 0.

## 0. Lo que sí es regla: segmentar (público + palabra clave)

Una referencia como «Every dog mom NEEDS this» funciona porque nombra **a quién** le habla. Lo que hay que copiar es esa idea,
no la frase. (Misma lección de `editor-videos/lecciones/texto.md`: «Si tienes [público + palabra clave], mira esto»; las
palabras clave son lo que la gente **busca** —bebé, bañera, bañar—, no «si eres…».)

Para Firmo, **un video por público**, con su gancho propio:

| Público (a quién le hablo) | Palabras clave que busca | Gancho de ejemplo (no fijo) |
|---|---|---|
| Papás/mamás primerizos con bebé de 6–12 meses | bebé, bañar, bañera, primerizo | «Mamá primeriza con bebé en la bañera, mira esto 👶» |
| Bebé que ya se sienta o se para (resbala más) | bebé resbaloso, ya se para, bañito | «Si tu bebé ya se para en la bañera, mira esto 😮‍💨» |
| Quien baña al bebé **sola/solo** | dos manos libres, bañar sola | «Mamás que bañan solas a su bebé, miren esto 🙌» |
| Dolor de espalda de rodillas junto a la bañera | espalda, bañera, bebé | «Si te duele la espalda al bañar a tu bebé, mira esto» |
| Abuelos/niñeras que cuidan al bebé | abuela, cuidar bebé, bañar | «Abuelos que bañan a su nieto, miren esto» |
| Regalo para baby shower | regalo, baby shower, recién nacido | «Regalo para una mamá primeriza: mira esto 🎁» |

Cada fila cambia **el gancho, los textos del cuerpo y a veces el clip que abre**; el producto es el mismo.
Qué palabras busca de verdad cada público **no lo he verificado**: se puede comprobar con búsqueda de TikTok/YouTube
(vidIQ, YTAPI) antes de grabar.

## 1. Lo medido

| Dato | Valor |
|---|---|
| Duración | mediana 13 s (rango 6,6–18,4 s) |
| Ritmo | mediana 1,7 s por toma (la mayoría 1,3–2,1 s) |
| Primer corte | mediana 2,7 s; en muchos cae a 1,9–2,2 s |
| Voz | casi ninguno habla: solo música/efectos. Frases sueltas: «Three, two, one» (cuenta atrás antes de la revelación), «Oh my lord!», una canción vieja («Pretty little baby») en el de «Comment Baby» |
| Excepciones lentas | los 3 del asiento de baño de pie (1 solo corte en 14 s) y el del perro con chaqueta (0 cortes): toma larga real, tono «testimonio» |

## 2. Texto en pantalla (coincide con lo que pidió Sanmi)

- **Blanco con contorno negro fino, sin caja ni fondo.** Letra sans tipo TikTok clásico.
- **Arriba y centrado**: 2 renglones, centro a ~15–26 % desde arriba (típico ~18–20 %). Ancho ≤ ~80 %. Tamaño pequeño.
- **4–9 palabras**, casi siempre con **1–3 emojis al final** (😱 🥹 😮‍💨 🙌 🛁 👀 🔗).
- **Se queda fijo** durante las 2–4 primeras tomas (≈ 4–5 s) y **cambia solo en el giro** (problema→solución, «Vs…») y en el **cierre**.
- Entre 2 y 4 textos por video en total; el último es siempre el CTA.

## 3. Fórmulas de gancho (en inglés, tal cual aparecen)

1. **«Every [público] NEEDS this…»**: Every first time mom NEEDS this for their baby · Every dog mom NEEDS this · Every CarKiddo NEEDS this · Every real BIKER nerd NEEDS this · Every One Piece fan needs this for Christmas · Every Christmas Parents NEEDS THIS!
2. **«Send this to a [público]»**: …dog mom · …Star Wars fan · …One Piece fan · …Naruto fan · …CarKiddo (CTA de compartir ya en el gancho)
3. **«Do NOT / Don't / Please DON'T let/show a [público] see this»**: …a baby mom · …a TRADESMAN · …a biker · …a soccer fan · …an anime fan · …ONE PIECE Fans (polaridad: «prohibido» = curiosidad)
4. **«[Público] needs this…»**: Baby Mom needs this… 😍❤️
5. **«POV: …»**: POV: You finally have both hands free at bath time 🙌🛁 · POV: Traveling with little kids is a nightmare · POV: your husband is a naruto fan · POV: You ran to Target for the Viral DBZ alarm clock
6. **Contraste en tarjetas**: «The problem… / Vs… / The solution» · «The concept / Vs… / The result» · «The idea / Vs… / The Result» · «Basketball Decor in 1995 / Vs… / in 2026» · «Christmas Decor in 1965 / VS… / in 2026»
7. **Dolor directo**: If your dog HATES bath time… you need to see this · I REGRET buying this for my dog… · A wet, slippery baby was my biggest bath time fear · Every year 100,000 babies get brain damage from falls… (miedo + dato) · Do this before it's too late
8. **Novedad/superlativo**: This hammock changed bath time forever · The perfect gift for drying your dog doesn't exist… · LEGO just collabed with GTA6 · COSTCO x LUFFY

## 4. Estructura visual repetida

**«Descubrimiento en tienda» (~18 de 44, a ojo):**
1. 0–2 s: una persona **en Target/Costco/Walmart/H&M** con la mano en la boca (shock) y **señalando** el producto. Mismo texto de gancho encima.
2. 2–4 s: el producto en el estante o la caja.
3. 4–8 s: **POV desempacando/armando** el producto (manos).
4. Últimos 3–5 s: **resultado «wow»** (plano brillante, a veces claramente generado con IA) + CTA.

Otras estructuras: **antes/después** con tarjetas «Vs…», **revelación con tela negra** (Star Wars, Hot Wheels) con cuenta atrás «3, 2, 1», **testimonio real en una toma** (asiento de baño de pie), **historia de miedo → solución** (el de los bebés y la caída).

## 5. CTA (siempre el último texto, en ~el último 15–25 %)

| Tipo | Ejemplos exactos |
|---|---|
| **Comenta la palabra** (la más común: 27 de 44 llevan «Comment X» en la descripción; en pantalla aparece en varios) | Comment "DRY" if you need this for your dog · Comment "GTA6" if you need one · Comment "TRAVEL" if you want one for your little one · Comment "Dino" if you want one! · Comment "GIFT" if you want one! — el mismo «Comment X» va también en la descripción |
| **Enlace en el perfil** | More info in bio 🔗 · Check my profile · Get yours link in bio!❤️ · Order yours today with the link in our Bio · Mehr Infos im Profil |

Una palabra corta, en mayúsculas o entre comillas, fácil de teclear. Comentar y compartir son señales fuertes para el algoritmo.

## 6. Los 3 videos del asiento de baño de pie (el producto de Firmo)

Mismo metraje, 3 versiones de texto (A/B casi gratis):

| Versión | Texto 1 (0–~4,6 s) | Texto 2 (final) |
|---|---|---|
| EN POV | POV: You finally have both hands free at bath time 🙌🛁 | More info in bio 🔗 |
| EN problema→solución | A wet, slippery baby was my biggest bath time fear 😮‍💨 → Now he's held safe and both my hands are free 🙌 | More info in bio 🔗 |
| DE | POV: Du hast beim Baden endlich beide Hände frei 🙌🛁 | Mehr Infos im Profil |

- 1 solo corte (≈ 4,6 s): clip 1 = mamá sienta al bebé en la ducha; clip 2 = bebé feliz, sostenido, la mamá lava con una mano.
- Es testimonio real y lento: la emoción la vende el bebé sonriendo, no el ritmo de cortes.
- Lo que no promete: «seguro» aparece como «held safe», nunca «100 % seguro».

## 7. Ejemplos para Firmo (en español; son ejemplos, segmenta con la sección 0)

Se respeta: **letra Sistema, blanca con contorno negro, sin cajas, texto arriba y centrado y pequeño, sin transiciones de luz ni efectos entre clips.**

Ganchos en español (corto, 2 renglones, emoji al final):
- «POV: por fin tienes las dos manos libres en el baño 🙌🛁»
- «Todo papá primerizo NECESITA esto para el baño 😱»
- «No dejes que una mamá vea esto 😱🛁»
- «Mándaselo a una mamá que bañe a un bebé resbaloso 🥹»
- «Un bebé resbaloso era mi mayor miedo al bañarlo 😮‍💨» → «Ahora lo sostiene seguro y tengo las dos manos libres 🙌»

CTA: «Comenta BAÑO si quieres uno 👇» (más comentarios = alcance; necesita automatizar la respuesta con el enlace) o «Más info en mi perfil 🔗».

Cambios que sugiere esto frente a los 3 videos ya hechos: gancho más corto (≤ 9 palabras), primer corte hacia los 2 s, un giro claro (problema→solución) y un CTA de comentario.

## 8. Pendiente

- Identificar las canciones de cada referencia (solo se detectó voz en 5 videos; el resto es música). Se puede hacer con `video-nube` si Sanmi lo quiere.
- Sin métricas reales: si Sanmi pasa el enlace de la cuenta o los números, se puede ordenar por qué patrón rinde más.
