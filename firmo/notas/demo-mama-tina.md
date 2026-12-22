# Demo de Firmo con Muse Video 2 (22 dic 2026)
- **Foto de arranque:** `firmo/imagenes/arranque-mama-tina-v1.png`, hecha con la skill `foto-realista-persona` (12/12) y la foto real del producto. Prompt: `firmo/prompts/foto-mama-tina.txt`. 0,085 créditos.
- **v1 (solo manos):** correcta, pero con aspecto de estudio.
- **v2 (mamá, modo mixto):** muy realista. Clic a los 4,5 s. De 5,3 a 6,5 s el brazo baja solo: **no usar esa parte**.
- **Corte bueno:** `demo_mama_v2_corte5s.mp4`, de 0 a 5 s. Los videos no van al repo (`.gitignore`).

## Toma 3 y montaje (22 dic 2026): WorkflowOE + Murch
- **Toma 3** (`demo_mama_v3.mp4`): gran sonrisa, pero el brazo vuelve a bajar entre 3 y 4,5 s aunque el prompt lo prohibía. Muse no controla bien ese mecanismo: se resuelve en el montaje, cortando en el clic.
- **De WorkflowOE:** 3 textos seguidos (gancho → beneficio → CTA), siempre en la misma posición, cambio de texto en el corte y subidón tras enseñar el producto. Si el texto tapa la cara, se acerca el plano anclado arriba.
- **De Murch:** emoción primero (concentración → clic → sonrisa), cortes al beat, clic real y corte en la acción.

| Video | Planos | Canción | Duración |
|---|---|---|---|
| `demo_mama_editado.mp4` | v3 0–2,2 · v2 3–5 · v3 4,9–7,96 (zoom 1,75) | You've Got a Friend in Me (cover de cjezell, SoundCloud); la voz entra con la sonrisa | 8,2 s |
| `demo_manos_editado.mp4` | v1 0,1–2,1 · v1 2,1–4,42 (zoom 1,45) · v1 4,6–7,39 | Over the Rainbow (Israel Kamakawiwo'ole); la voz entra tras el clic | 7,7 s |

- Script: `firmo/scripts/montar_demo_corta.py`; configuración en `firmo/scripts/variantes/demo-*.json`.
