# Samsung Galaxy Foldable: borradores con videos de marca (18 dic 2026)

Los .mp4 de `samsung/borradores/` NO se suben al repo (material de Samsung): están ignorados en git. Se regeneran con la receta de abajo desde los 4 videos de marca (Drive, ver docs/campana-samsung-galaxy-foldable.md).

## Los 4 clips (sin tocar el audio original; solo se agrega el gancho en texto de 0.3 a 3.4 s)
| Clip | Fuente (duración) | Gancho (inglés) | Posición |
|---|---|---|---|
| clip1_pocket | "Thin. Light." (15.0 s) | Wait... that's a foldable? | arriba |
| clip2_questions | "First foldable?" 8th gen (15.0 s) | the questions everyone asks before going foldable | abajo |
| clip3_hinge | Disrupt Techmentary Thinness (23.2 s) | ever wondered what's inside a foldable hinge? | abajo |
| clip4_inside | Disrupt Techmentary Lightness (22.3 s) | POV: you finally get to look inside a foldable | abajo |

Clip 1 y 2 miden exactamente 15.0 s (el mínimo): no se pueden recortar. Clip 3 y 4 comparten gran parte del material: no publicar ambos en la misma cuenta.

## Captions (sin handle: son videos de marca)
- TikTok / Instagram: `<gancho> Galaxy Z Fold8 #Ad #ExploreGalaxy`
- YouTube Shorts (el caption es el título): `Galaxy Z Fold8 #Ad #ExploreGalaxy`
- Pendiente confirmar el modelo exacto de cada video de marca con la tabla del PDF (Brand V1-V2 = Ultra, V3-V4 = Z Fold8 según el PDF; el mapeo a los archivos no es explícito). Clip 1 muestra "Galaxy Z Fold8" en pantalla. En clip 2 el final no muestra modelo.

## Receta (ffmpeg)
```
ffmpeg -i ENTRADA.mp4 -vf "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:textfile=gancho.txt:fontsize=54:fontcolor=white:borderw=7:bordercolor=black:line_spacing=14:text_align=center:x=(w-text_w)/2:y=1350:enable='between(t,0.3,3.4)'" -c:v libx264 -crf 22 -c:a copy -movflags +faststart SALIDA.mp4
```


## Versión 2 (18 dic 2026): ganchos con el estilo del video, hechos con Orkas-VideoStudio (`ovs`)
Sanmi pidió no usar texto genérico. Se rehicieron con el repo Orkas-AI/Orkas-VideoStudio (CLI `ovs`, render HyperFrames) y su rúbrica `composition-design-review`.
- Tipografía Outfit (geométrica, la alternativa libre más cercana a la de Samsung), en tipo oración como Samsung.
- Clips 1 y 2: burbuja de comentario blanca con avatar, copiando las burbujas del propio video de Samsung ("Is it durable?").
- Clips 3 y 4: texto blanco limpio como el de esos videos; el gancho termina en el s 1.7 porque en el s 2.0-2.8 el video destella a blanco.
- Audio original exacto (se vuelve a montar la pista original sin re-codificar; el render bajaba ~2.4 dB).

| Clip | Gancho |
|---|---|
| clip1_bolsillo | Wait… that's a foldable? |
| clip2_be_honest | Be honest… would you go foldable? |
| clip3_bisagra | What's inside a foldable hinge? |
| clip4_por_dentro | Ever seen a foldable from the inside? |

Autocrítica aplicada (fallos míos corregidos): texto partido en burbuja estrecha (CSS left:50%), minúsculas iniciales, afirmación dentro de burbuja de comentario, texto blanco ilegible durante el destello, palabras sueltas en la última línea, audio más bajo.
Pendiente: clips 3 y 4 comparten el inicio: publicar solo uno por cuenta. Manifest y página de cada clip en samsung/ovs/.
