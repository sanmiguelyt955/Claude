---
name: foto-realista-persona
description: >
  Escribe prompts de foto REALISTA de una persona (que no se vea hecha con IA): avatar o actor para videos UGC,
  modelo para un producto, persona de referencia para animar. Usa una plantilla de 12 piezas sacada por ingeniería
  inversa (método REA) de un prompt que funciona, y revisa cada prompt con un script antes de usarlo. Úsala cuando
  Sanmi pida «foto realista de una persona», «avatar», «que no se vea a IA», «persona para el video», o pegue un
  prompt de persona para mejorarlo o compararlo. No genera la imagen sola: generar gasta créditos.
---

# Foto realista de persona

Plantilla de 12 piezas + un revisor sin IA. De dónde sale cada pieza: `references/ingenieria-inversa.md`.

## Pasos

1. **Datos de la persona.** Si Sanmi no los dio, propón valores concretos y dilos en una línea (no preguntes 12 cosas).
   Para escoger al avatar de un producto, usa antes la skill `casting-avatar-para-video-viral`.
2. **Escribe el prompt EN INGLÉS** con las piezas en este orden, cada una con datos concretos:

   | # | Pieza | Cómo (ejemplo del original) |
   |---|---|---|
   | P1 | Foto real al inicio | «A realistic … photo of» |
   | P2 | Encuadre | `full-body` / `three-quarter body` / `medium shot` |
   | P3 | Edad exacta | «a 27-year-old man» (un número, no «young») |
   | P4 | Rasgos con imperfección | pelo largo/color/textura + «slightly messy», vello, pecas o lunares |
   | P5 | 3 prendas: color + material + ajuste | sweater + jeans + sneakers (de arriba a abajo) |
   | P6 | Lugar vivido + 3-4 objetos | «lived-in bedroom: an unmade bed with grey sheets, a wooden desk…» |
   | P7 | Luz: fuente + calidad + dirección | «soft daylight coming in from the side» |
   | P8 | Pose + mirada (+ manos) | «stands naturally… faces the camera, face clearly visible, hands relaxed at his sides» |
   | P9 | Expresión imperfecta | «relaxed, slightly asymmetrical smile» |
   | P10 | Piel real | «visible pores, subtle redness on the cheeks, small natural blemishes» |
   | P11 | Tela real | «natural wrinkles and folds» |
   | P12 | Lente + anti-retoque (negaciones solo aquí) | «shot on a 35mm lens at chest height, unedited real photograph, not retouched, not airbrushed» |

   Reglas: sustantivos concretos; mínimo 6 palabras de imperfección (`slightly`, `a few`, `subtle`, `small`, `natural`,
   `messy`, `unmade`, `loose`…); **nunca** `masterpiece`, `8k`, `hyperrealistic`, `flawless`, `beautiful`,
   `cinematic`, `perfect skin`. No escribas «4K» ni la proporción dentro del texto: van en la herramienta.
3. **Revísalo** (obligatorio, antes de mostrarlo o usarlo):
   ```bash
   python3 .claude/skills/foto-realista-persona/scripts/revisar_prompt.py "<prompt>"
   ```
   Si sale «NO PASA», corrige lo marcado y vuelve a correrlo. Si Sanmi trajo un prompt suyo, compara:
   `revisar_prompt.py --comparar original.txt nuevo.txt`.
4. **Entrega:** el prompt en un bloque de código, el informe del revisor (12/12), y en una línea la proporción
   recomendada: `9:16` para TikTok/Reels/avatar; `4:5` para Instagram; `16:9` solo para YouTube horizontal.
5. **Generar (solo si Sanmi dice «sí»: gasta créditos).** Conector APIMART, herramienta `crear_imagen`:
   `model: "gpt-image-2.6-sunburst"` (detalle de piel y caras; usa `gpt-image-2.6-flare` solo para borradores),
   `size: "9:16"`, `prompt: "<prompt>"`. Luego `consultar_generacion` hasta que termine (~60-90 s) y `ver_resultado`.
   Sin `model`, el conector usa `flux-schnell` (sale peor). Si `gpt-image-2.6-sunburst` falla, prueba `-ext` y
   anota cuál sirvió en Obsidian `buzon/capacidades.md`.
   Gratis para borradores: conector Imágenes-Flux, `generar_imagen` (FLUX), mismo prompt.

## Qué NO prueba el revisor
Solo revisa el TEXTO (palabras clave). Que pase 12/12 no garantiza la imagen. Revisa la imagen tú mismo:
manos (5 dedos), pies completos si es cuerpo completo, piel con textura, ropa con arrugas, fondo sin cosas derretidas.
Si algo falla, agrégalo al prompt como dato concreto (no como «sin errores»).

## Archivos
- `scripts/revisar_prompt.py`: revisor y comparador (pruebas: `python3 scripts/test_revisar_prompt.py`).
- `references/ingenieria-inversa.md`: evidencia, hipótesis, fallas e incógnitas del prompt original.
- `references/prompt-original.txt`, `references/prompt-mejorado.txt`: el original (11/12, error «leans») y el corregido (12/12).
