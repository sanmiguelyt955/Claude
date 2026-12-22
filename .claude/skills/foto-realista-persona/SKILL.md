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
3. **Revísalo** (obligatorio, antes de mostrarlo o usarlo). Busca el revisor en este orden:
   - **Claude Code (repo):** `python3 .claude/skills/foto-realista-persona/scripts/revisar_prompt.py "<prompt>"`
   - **Cowork / claude.ai:** `scripts/revisar_prompt.py` dentro de la carpeta de esta skill, si existe.
   - **Si no existe** (la tarjeta de skill guardó solo este SKILL.md): copia el bloque de la sección
     «Revisor incluido» de abajo a `/tmp/revisar_prompt.py` y corre `python3 /tmp/revisar_prompt.py "<prompt>"`.
   - **Sin Python** (chat sin herramientas): revisa a mano las 12 piezas de la tabla y la lista de prohibidas, y dilo.
   Si sale «NO PASA», corrige lo marcado y vuelve a correrlo. Si Sanmi trajo un prompt suyo, compara:
   `revisar_prompt.py --comparar original.txt nuevo.txt` (los dos prompts guardados en archivos de texto).
4. **Entrega:** el prompt en un bloque de código, el informe del revisor (12/12), y en una línea la proporción
   recomendada: `9:16` para TikTok/Reels/avatar; `4:5` para Instagram; `16:9` solo para YouTube horizontal.
5. **Generar (solo si Sanmi dice «sí»: gasta créditos).** Conector APIMART, herramienta `crear_imagen`:
   `model: "gpt-image-2.6-ext"`, `version: "sunburst"` (detalle; `flare` para borradores), `resolution: "1K"`,
   `size: "9:16"`. Precio fijo: 0,085 créditos. **No uses** `gpt-image-2.6-sunburst` ni `-flare` como `model`:
   se cobran por tokens y salen unas 5 veces más caros. Luego `consultar_generacion` (~60-90 s) y `ver_resultado`.
   - **Con producto:** pasa su foto en `image_urls` y descríbelo pieza por pieza («exactly as in the reference image»).
   - **Para video:** la imagen se usa como primer cuadro en la skill `muse-video-2`.
   Gratis para borradores: conector Imágenes-Flux, `generar_imagen` (FLUX), mismo prompt.

## Qué NO prueba el revisor
Solo revisa el TEXTO (palabras clave). Que pase 12/12 no garantiza la imagen. Revisa la imagen tú mismo:
manos (5 dedos), pies completos si es cuerpo completo, piel con textura, ropa con arrugas, fondo sin cosas derretidas.
Si algo falla, agrégalo al prompt como dato concreto (no como «sin errores»).

## Archivos
- `scripts/revisar_prompt.py`: revisor y comparador (pruebas: `python3 scripts/test_revisar_prompt.py`).
- `references/ingenieria-inversa.md`: evidencia, hipótesis, fallas e incógnitas del prompt original.
- `references/prompt-original.txt`, `references/prompt-mejorado.txt`: el original (11/12, error «leans») y el corregido (12/12).

<!-- revisor-incluido:inicio (generado por scripts/empaquetar_cowork.py; no editar a mano) -->
## Revisor incluido
Copia exacta de `scripts/revisar_prompt.py` (úsala solo si ese archivo no existe).

```python
#!/usr/bin/env python3
"""Revisa un prompt de foto realista de persona contra la «lista de obligaciones» (método de REA:
cada pieza es una obligación con su evidencia; la reconstrucción solo pasa si las cubre todas).

    python3 revisar_prompt.py "A realistic full-body photo of ..."      # informe en español
    python3 revisar_prompt.py --archivo prompt.txt
    python3 revisar_prompt.py --comparar original.txt nuevo.txt         # pieza por pieza, lado a lado
    python3 revisar_prompt.py --json "..."                             # para otras herramientas

Sale con código 0 si cubre las 12 piezas y no tiene palabras prohibidas; 1 si falta algo.
Solo revisa TEXTO (palabras clave en inglés, que es como se escriben estos prompts). No mide si la imagen salió bien.
"""
import json, re, sys
from pathlib import Path

# (id, nombre, para qué sirve, patrones: basta que aparezca UNO)
PIEZAS = [
    ("P1", "Tipo de foto + realismo al inicio", "le dice al modelo desde la 1.ª palabra que es foto real y qué encuadre",
     [r"\b(realistic|candid|real)\b.{0,40}\b(photo|photograph|picture)\b"]),
    ("P2", "Encuadre", "cuánto cuerpo se ve (full-body, medium, close-up)",
     [r"full[- ]body", r"medium shot", r"waist[- ]up", r"close[- ]up", r"head[- ]and[- ]shoulders", r"three[- ]quarter"]),
    ("P3", "Edad exacta", "un número concreto evita caras genéricas",
     [r"\b\d{2}[- ]year[- ]old\b", r"\bin (his|her|their) (early |mid |late )?\d0s\b"]),
    ("P4", "Rasgos con imperfección", "pelo, vello, pecas, lunares: lo que hace única a la persona",
     [r"\bhair\b", r"stubble|beard|freckle|mole|scar|dimple|eyebrow"]),
    ("P5", "Ropa con color + material + ajuste", "prendas concretas de cabeza a pies",
     [r"\b(sweater|shirt|t-shirt|hoodie|jacket|dress|blouse|top|coat)\b", r"\b(jeans|pants|trousers|shorts|skirt|leggings)\b|\bdress\b",
      r"\b(sneakers|shoes|boots|sandals|heels|loafers|barefoot)\b"]),
    ("P6", "Lugar vivido con objetos concretos", "un sitio real y desordenado, no un set perfecto",
     [r"lived[- ]in|real[, ]+(lived|messy)|messy|cluttered|unmade", r"\b(bed|desk|kitchen|sofa|couch|table|shelf|window|street|car)\b"]),
    ("P7", "Luz: fuente + dirección + calidad", "de dónde viene la luz y cómo es",
     [r"\b(daylight|sunlight|window light|lamp light|overcast|golden hour|soft light|natural light)\b",
      r"from the (side|left|right|window|front|back)|side[- ]?light|backlit"]),
    ("P8", "Pose y mirada", "qué hace el cuerpo y hacia dónde mira",
     [r"\b(stands|standing|sits|sitting|leans|leaning|walking|kneels|kneeling|crouching|squatting)\b", r"faces the camera|looking at the camera|face (is )?(clearly )?visible"]),
    ("P9", "Expresión natural/asimétrica", "sonrisa o gesto no perfecto",
     [r"\b(smile|smiling|grin|expression|laugh)\b"]),
    ("P10", "Piel real (anti-IA)", "poros, rojeces, granitos: lo que la IA suele borrar",
     [r"pores", r"redness|blemish|texture|imperfection|uneven skin"]),
    ("P11", "Tela con arrugas", "la ropa de IA suele verse planchada y de plástico",
     [r"wrinkle|fold|crease|lint|pilling"]),
    ("P12", "Cámara/óptica + anti-retoque", "lente concreto y frases que niegan el retoque",
     [r"\b\d{2,3} ?mm\b|smartphone|iphone|dslr|film camera", r"not retouched|unedited|not airbrushed|no retouch|raw photo"]),
]

# Palabras que hacen que la imagen se vea MÁS falsa (tono de anuncio o de render).
PROHIBIDAS = [r"\bmasterpiece\b", r"\bhyper[- ]?realistic\b", r"\bultra[- ]?realistic\b", r"\b8k\b", r"\bflawless\b",
              r"\bperfect (skin|face|body)\b", r"\bbeautiful\b", r"\bstunning\b", r"\bcinematic\b", r"\bunreal engine\b",
              r"\boctane\b", r"\bglossy skin\b", r"\bporcelain\b", r"\bbest quality\b"]

# Palabras que meten imperfección controlada (el «secreto» del prompt original: 9 de estas).
IMPERFECCION = [r"\bslightly\b", r"\ba few\b", r"\bsubtle\b", r"\bsmall\b", r"\bnatural\b", r"\blight\b", r"\brelaxed\b",
                r"\bmessy\b", r"\bunmade\b", r"\blived[- ]in\b", r"\bloose\b", r"\basymmetrical\b", r"\bvisible pores\b"]

# Errores de dedo que ya vimos en prompts reales (el modelo los adivina mal o los ignora).
TYPOS = {r"\bleans\b(?= ?(and|,|\.))": "«leans» parece «jeans»", r"\bsneackers\b": "«sneackers» → «sneakers»",
         r"\bfreckels\b": "«freckels» → «freckles»"}


def revisar(texto: str) -> dict:
    t = texto.lower()
    piezas = []
    for pid, nombre, para, pats in PIEZAS:
        hallados = [p for p in pats if re.search(p, t)]
        # P5 pide las 3 prendas; las demás piden todos sus patrones salvo P2/P3/P9 (basta uno).
        necesita = len(pats) if pid in ("P4", "P5", "P6", "P7", "P8", "P10", "P12") else 1
        piezas.append({"id": pid, "nombre": nombre, "para": para, "ok": len(hallados) >= necesita,
                       "faltan": [p for p in pats if p not in hallados] if len(hallados) < necesita else []})
    prohibidas = sorted({m.group(0) for p in PROHIBIDAS for m in re.finditer(p, t)})
    imperf = sum(len(re.findall(p, t)) for p in IMPERFECCION)
    typos = [msg for p, msg in TYPOS.items() if re.search(p, t)]
    formato = re.search(r"\b(\d{1,2}:\d{1,2})\b", t)
    avisos = []
    if formato and formato.group(1) == "16:9" and re.search(r"full[- ]body", t):
        avisos.append("16:9 (horizontal) con cuerpo completo deja a la persona pequeña y con mucho fondo; para TikTok/Reels o avatar usa 9:16 o 4:5.")
    if re.search(r"\b4k\b", t):
        avisos.append("«4K» escrito en el texto NO cambia la resolución ni el costo; la resolución la pone la herramienta (APIMart: ver la regla de 1K).")
    if not re.search(r"hand|finger", t):
        avisos.append("No dice nada de las manos: es donde la IA más falla. Agrega p. ej. «hands relaxed at his sides».")
    return {"cubiertas": sum(p["ok"] for p in piezas), "total": len(piezas), "piezas": piezas,
            "prohibidas": prohibidas, "imperfeccion": imperf, "typos": typos, "avisos": avisos,
            "pasa": all(p["ok"] for p in piezas) and not prohibidas and not typos}


def informe(r: dict) -> str:
    out = [f"Piezas cubiertas: {r['cubiertas']}/{r['total']} · palabras de imperfección: {r['imperfeccion']} (meta ≥ 6)"]
    for p in r["piezas"]:
        out.append(f"  {'✅' if p['ok'] else '❌'} {p['id']} {p['nombre']}" + ("" if p["ok"] else f" — falta: {p['para']}"))
    if r["prohibidas"]: out.append(f"🚫 Quita: {', '.join(r['prohibidas'])} (hacen que se vea a IA/anuncio)")
    for x in r["typos"]: out.append(f"✏️ Error de dedo: {x}")
    for x in r["avisos"]: out.append(f"⚠️ {x}")
    out.append("RESULTADO: " + ("PASA ✅" if r["pasa"] else "NO PASA ❌ (corrige lo marcado)"))
    return "\n".join(out)


def comparar(a: str, b: str) -> str:
    ra, rb = revisar(a), revisar(b)
    out = ["Pieza                                   | Original | Nuevo"]
    for pa, pb in zip(ra["piezas"], rb["piezas"]):
        out.append(f"{(pa['id'] + ' ' + pa['nombre'])[:40]:40}|    {'✅' if pa['ok'] else '❌'}    |  {'✅' if pb['ok'] else '❌'}")
    out.append(f"Imperfección: {ra['imperfeccion']} → {rb['imperfeccion']} · prohibidas: {len(ra['prohibidas'])} → {len(rb['prohibidas'])}"
               f" · errores de dedo: {len(ra['typos'])} → {len(rb['typos'])}")
    return "\n".join(out)


if __name__ == "__main__":
    args = sys.argv[1:]
    leer = lambda x: Path(x).read_text(encoding="utf-8")
    if "--comparar" in args:
        i = args.index("--comparar"); print(comparar(leer(args[i + 1]), leer(args[i + 2]))); sys.exit()
    if "--archivo" in args:
        texto = leer(args[args.index("--archivo") + 1])
    else:
        texto = " ".join(a for a in args if not a.startswith("--"))
    if not texto.strip():
        sys.exit(__doc__)
    r = revisar(texto)
    print(json.dumps(r, ensure_ascii=False, indent=1) if "--json" in args else informe(r))
    sys.exit(0 if r["pasa"] else 1)
```
<!-- revisor-incluido:fin -->
