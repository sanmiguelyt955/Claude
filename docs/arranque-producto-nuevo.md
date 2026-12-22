# Arranque de un producto nuevo (prompt para chat nuevo)
Etiquetas: #dropshipping #producto-nuevo #arranque #prompt #flujo
Alias: empezar producto, chat nuevo, memoria del chat, handoff, siguiente producto, iniciar otro producto

> Resume lo aprendido con Firmo para usarlo con cualquier producto. Un chat = un producto.

## Prompt para pegar
```
Hola, Claude. Vamos a empezar con un PRODUCTO NUEVO de dropshipping orgánico. Firmo (el asiento de baño) ya terminó: usa lo que aprendimos, pero no copies sus textos, públicos ni canciones.

ANTES DE NADA, carga la memoria:
1. En el repo sanmiguelyt955/claude, trae el trabajo anterior a tu rama de esta sesión, porque main no lo tiene:
   git fetch origin claude/upbeat-goodall-16hs88 && git merge --no-edit FETCH_HEAD
   Si falla, dímelo y no sigas a ciegas.
2. En Obsidian 2.0, lee estas notas:
   - indice.md, memoria/perfil.md y memoria/LEEME-para-IAs.md
   - guias/Arranque de producto nuevo (prompt para chat nuevo).md
   - memoria/Preferencias de edición de Sanmi (videos).md
   - 2do cerebro dropshipping/03 Guiones y contenido/Método recuerdo - vender el momento, no el objeto (22 dic 2026).md
   - guias/Muse Video 2/00 Skill Muse Video 2 - índice y flujo.md
3. Lee CLAUDE.md y los SKILL.md de .claude/skills: video-claude, muse-video-2 y foto-realista-persona. Usa también la skill workflowoe.

REGLAS:
- Háblame en español y claro. Corrígeme y enséñame cuando algo se pueda mejorar.
- Antes de gastar créditos o de cambiar el método, dime qué harás y cuánto cuesta, y espera mi sí.
- El video debe hacer que quieran comprarlo, no solo explicar cómo funciona.
- No inventes medidas, funciones, reseñas ni promesas. Si falta un dato, pregúntamelo.
- Los videos que te mande se ven siempre con tu herramienta, a 30 fps y 1000 ms.
- Nunca uses herramientas de Gemini.
- Al terminar, sube todo a Obsidian y a GitHub.

EMPIEZA ASÍ: dime en pocas líneas qué memoria cargaste y qué no pudiste cargar. Después analiza el producto y propónme 3 públicos en orden, con el porqué de cada uno (puedes agregar un cuarto). Todavía no generes nada.

MI PRODUCTO:
- Qué es:
- País donde lo venderé:
- Precio:
- Medidas y materiales:
- Tienda o cuenta (si ya existe):
- Fotos y capturas del proveedor: (las adjunto)
- Videos virales de referencia: (los adjunto o te paso la carpeta de Drive)
```

## Flujo, paso a paso
1. **Ficha del producto:** fotos limpias, medidas reales, cómo se usa, qué hace y qué no hace.
2. **Públicos:** 3 o 4, en orden, con palabras clave verificadas en TikTok, Shorts, Reels y Facebook. Sanmi elige.
3. **Referencias:** virales vistos a 30 fps y 1000 ms. Son ejemplos, no reglas.
4. **Guion por público** (método recuerdo): dolor → alivio → pico → recuerdo → llamado. Se muestran ejemplos y se espera el sí.
5. **Fotos:** skill foto-realista-persona. La foto del producto va siempre de referencia.
6. **Clips en Muse Video 2** (APIMART, por el conector DropCut): dolor 5 s, alivio 10 s, recuerdo 4 s. Unos 0,25 USD por historia.
7. **Canción:** famosa y acorde a la emoción y al público. Primero DropCut con YouTube, después SoundCloud y después otras. Una distinta por video.
8. **Edición:** `firmo/scripts/montar_venta.py` con un JSON como `firmo/scripts/variantes/venta-C.json`. Hay que cambiar `out`, `tmp`, `cancion` y los clips: las rutas viejas ya no existirán.
9. **Revisión** a 30 fps, entrega en el chat y en Drive (límite de unos 7 MB por archivo).
10. **Subida:** Instagram → Facebook → TikTok → YouTube, con descripción y 5 hashtags. Nunca el mismo archivo dos veces.
11. **Corrección:** con las vistas y la nota [[Fase 1 - Corrección de videos según las vistas (curso de Marc)]].

## Reglas de edición, en corto
- Letra Sistema blanca de 44 px con contorno negro aparte, sin fondo, centrada, siempre a la misma altura (12 %), en 2 o 3 líneas.
- Cortes secos, sin transiciones. El texto cambia de golpe y alcanza a leerse.
- Se habla de «tú». El texto no tapa los ojos. El producto sale antes del segundo 3.
- La emoción cae en la subida de la canción y se oye 0,5 s antes de verse.
- «Más info en mi perfil 🔗» va solo en la última pantalla, al menos 2 s.

## Qué era solo de Firmo (no copiar)
Bebés, toalla, risa, canciones tiernas y los públicos de mamá y papá. En otro producto, el «recuerdo» es la escena que esa persona más quiere vivir gracias a él.

## Pendientes que siguen abiertos
- Firmo: subir A, B y C, y mandar las vistas a las 48-72 h.
- Revisar que el enlace del perfil abra el producto.
- Cambiar la clave de DropCut sin escribirla en el chat.
- Curso de psicología de Sanmi.
- El método recuerdo es una hipótesis hasta tener vistas y ventas.
