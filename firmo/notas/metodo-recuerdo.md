# Método «recuerdo»: vender el momento, no el objeto (22 dic 2026)

Estructura: **dolor → alivio → pico (risa) → recuerdo + CTA**. 12–14 s, cortes secos, 4 textos.

| Parte | Segundos | Qué se ve | Texto |
|---|---|---|---|
| Gancho | 0–2,6 | la persona con su dolor, cara visible | nostalgia, validación o humor |
| Alivio | 2,6–5,2 | piececitos en el producto + plano de uso | beneficio en «tú» |
| Pico | en la subida de la canción | la risa del bebé | lo que gana emocionalmente |
| Recuerdo | últimos 3 s | bebé en toalla, abrazo | emoción + «Info en mi perfil» |

## Por qué
- Las experiencias suelen dejar más satisfacción que los objetos (Gilovich, Cornell). Pero si salen mal pueden dejar más infelicidad (Nicolao, Irwin y Goodman, 2009): no prometer de más.
- Nostalgia anticipada: imaginar que se va a extrañar algo motiva (Universidad de Southampton).
- Pico y final: es lo que más se recuerda de un anuncio (iMotions).
- 63 % de los videos con mejor CTR de TikTok muestran el mensaje o producto en los primeros 3 s (TikTok, citado por Wpromote).
- Virales en español de baño: «Qué tonta. Casi me pierdo esto…» (57x su mediana), «Un día voy a mirar este video…» (48x).

## Reglas
- Nunca «la mejor compra de tu vida»: eso lo dicen los clientes reales en reseñas. No inventar testimonios.
- El producto es una ayuda de baño; no evita ahogamientos (AAP). Siempre una mano adulta junto al bebé.
- El texto nunca tapa los ojos: 2 líneas si la cara está alta, o elegir otro tramo del clip.
- La risa se oye 0,5 s antes de verse (`risa` en `montar_venta.py`).

## Videos
| Video | Canción | Subida | Configuración |
|---|---|---|---|
| A · mamá cansada | What a Wonderful World, Louis Armstrong | 25,27 s | `scripts/variantes/venta-A.json` |
| B · mamá con miedo | Isn't She Lovely (acústica, Sound of Inspiration) | 35,32 s | `scripts/variantes/venta-B.json` |
| C · papá empapado | Sunday Best, Surfaces | 16,72 s | `scripts/variantes/venta-C.json` |

Receta: foto realista (dolor, alivio, toalla) → Muse Video 2 (5 s + 10 s + 4 s) → `montar_venta.py`.

## Lecciones de producción (22 dic 2026)
- Por historia: 3 fotos y 3 clips. Dolor 5 s y toalla 4 s en `primer_cuadro`; alivio 10 s en `mixto` con la foto del producto. Unos 0,25 USD.
- La foto de alivio es la referencia de la foto de la toalla (misma familia).
- El mecanismo del producto no se mueve; pedir «No visible breath or steam» y sonido real sin música.
- Evitar besos cerca de la boca; el filtro rechaza escenas de forcejeo con bebés.
- Es una hipótesis: la confirman las vistas y las ventas a las 48-72 h.
- El llamado va SOLO en pantalla al final (≥2 s): «Más info en mi perfil 🔗», sin mezclarlo con la frase emotiva (Sanmi, 22 dic 2026).
