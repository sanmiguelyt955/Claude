# Prompt de prueba para modelos de video nuevos (sin imágenes de referencia)
Úsalo igual en cada modelo nuevo: 9:16, 12 s, sin imágenes de referencia. Califica con la lista de abajo.

## Prompt (inglés, que es como la mayoría de modelos entiende mejor)
```
Vertical 9:16 video, exactly 12 seconds, realistic smartphone UGC style, warm natural light. One continuous handheld shot, no cuts, no text, no logos, no watermark.

Setting: a small bright bathroom with white square tiles on the walls, light gray floor tiles, a glass shower door on the left and a single yellow rubber duck on the shelf.

Characters: a Latina mother in her early 30s, long dark brown hair in a low ponytail, plain light-blue t-shirt with no print, a thin gold bracelet on her LEFT wrist. A 10-month-old baby boy with short dark hair, wearing only a white diaper.

Product: a PINK baby bath seat for standing, with a round flat base, a single central pole and a U-shaped padded ring at chest height. The seat stays pink and keeps the same shape for the whole video.

Action timeline:
0-3 s: the mother, tired, holds the baby under his arms, bending over the shower floor, and exhales.
3-6 s: she places the baby standing inside the pink seat; his hands grab the padded ring.
6-9 s: she lets go and shows both empty hands to the camera, palms open, smiling.
9-12 s: she washes the baby's hair with a handheld shower head; the baby laughs and splashes with his right hand.

Camera: starts at waist height, slowly pushes in from medium shot to a close-up of the baby's face at 9-12 s.

Sound: running water and the baby's laughter. At 6-9 s the mother says in Spanish, looking at the camera: "Mira, ¡las dos manos libres!"
```

## Lista para calificar (1 punto cada una, 15 en total)
| # | Regla | Cumple |
|---|---|---|
| 1 | Dura 12 s (±1) y es 9:16 | |
| 2 | Una sola toma, sin cortes | |
| 3 | Sin texto, logos ni marca de agua | |
| 4 | Baño: azulejos blancos en la pared, piso gris, puerta de vidrio a la izquierda | |
| 5 | UN solo patito amarillo (no dos, no cero) | |
| 6 | Mamá latina, cola de caballo, playera azul lisa sin estampado | |
| 7 | Pulsera dorada en la muñeca IZQUIERDA (prueba de izquierda/derecha) | |
| 8 | Bebé de ~10 meses, pelo oscuro, solo pañal blanco | |
| 9 | Asiento rosa con base redonda, un poste y aro en U, igual en todo el video | |
| 10 | Orden de acciones respetado (0-3 / 3-6 / 6-9 / 9-12 s) | |
| 11 | Muestra las DOS manos vacías con las palmas abiertas (manos sin deformar, 5 dedos) | |
| 12 | El agua se comporta como agua (cae, salpica, moja) | |
| 13 | La cámara se acerca del plano medio al primer plano de la cara del bebé | |
| 14 | Dice exactamente «Mira, ¡las dos manos libres!» en español, con labios sincronizados | |
| 15 | Se oyen el agua y la risa del bebé | |

Notas: anota el modelo, el costo y el tiempo de generación. Si un modelo saca 12 o más, sirve para Firmo sin referencias; con 8–11, solo con imagen de referencia; con menos de 8, no se usa.

## Resultados
### Prueba 1 (18 dic 2026), modelo sin nombre (archivo `muimg_1548be…`): **13,5 / 15 → sirve sin referencias**
Revisado con ver_video.py: 288 cuadros a 24 fps (4/4 hojas), audio cada segundo, 720×1280, 12,0 s.
| # | Cumple | Nota |
|---|---|---|
| 1 | ✅ | 12,0 s, 9:16 (720p, 24 fps) |
| 2 | ✅ | una sola toma; en 00:01 la cámara pasa por la espalda de la mamá, sin corte |
| 3 | ✅ | sin texto ni marca de agua |
| 4 | ✅ | azulejos blancos, piso gris, vidrio a la izquierda |
| 5 | ✅ | un solo patito |
| 6 | ✅ | latina, cola baja, playera azul lisa |
| 7 | ✅ | pulsera en la muñeca IZQUIERDA (00:06.4) |
| 8 | ✅ | bebé ~10 meses, pañal blanco |
| 9 | ½ | rosa, base redonda y un poste, pero el aro cambia: en 00:00 es una U abierta y desde 00:03 tiene barra al frente |
| 10 | ½ | orden correcto pero ~1 s adelantado; al inicio no se ve cansada inclinada al piso |
| 11 | ✅ | dos manos abiertas, 5 dedos cada una (00:06.4) |
| 12 | ✅ | agua muy realista 00:09.4–00:12 |
| 13 | ✅ | termina en primer plano de la cara del bebé |
| 14 | ✅ | dice «Mira, las dos manos libres» en 00:05.9, labios en movimiento |
| 15 | ½ | se oye la risa (00:09–00:12) pero el agua casi no; volumen bajo (media −30,7 dB) |

**Modelo de la prueba 1: Muse Video 2** (en APIMART: `muse-video-2-ext`).

## Imágenes de referencia en Muse Video 2 (APIMART, revisado 18 dic 2026)
Fuente: docs.apimart.ai/en/api-reference/videos/muse-video-ext/generation.md
- Campo `image_urls`: hasta **10 imágenes** (URL pública, data URI o base64; PNG/JPG/WebP). **11 MiB en total** entre todas.
- `generation_type` decide qué hace con ellas:
  - sin poner nada: la **1.ª imagen es el primer cuadro** y las demás son referencia.
  - `first_frame`: exactamente 1 imagen, que es el primer cuadro.
  - `reference` (o `r2v`): de 1 a 10 imágenes **solo como referencia** (el modelo arma la escena libre). ← la que conviene para fijar el asiento rosa.
- `aspect_ratio`: con referencias, si no lo pones copia la proporción de la imagen. **Poner siempre `9:16`.**
- 4–30 s, solo 720p, siempre con sonido. No acepta video de referencia, audio, último cuadro, extender ni remix (no sirve para «replicar un video» como Wan).
- El conector MCP de APIMART que tenemos (`crear_video`) solo manda **una** imagen (`image_url`) y no manda `generation_type`: hoy solo hace «primer cuadro». Para usar varias referencias hay que usar la web de APIMART o ampliar el conector.
