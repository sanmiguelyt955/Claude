# Arranque de un producto nuevo (prompt para chat nuevo)
Etiquetas: #dropshipping #producto-nuevo #arranque #prompt #flujo
Alias: empezar producto, chat nuevo, memoria del chat, handoff, siguiente producto, iniciar otro producto

> Resume lo aprendido con Firmo para usarlo con cualquier producto. Un chat = un producto.

## El proceso, en orden (dicho por Sanmi, 22 dic 2026)
No se salta ningún paso y no se hacen videos antes del paso 5.

| # | Skill | Qué sale | Qué pasa al siguiente |
|---|---|---|---|
| 1 | `/priorizar-productos` | orden para probar los productos (hasta 10, uno por mensaje) | el producto número 1 |
| 2 | `/identidad-cuenta` | nombre, @, descripción, foto de perfil y colores | nombre, colores y logo |
| 3 | `/crear-tienda-shopify` | tienda de un solo producto | marca, precio, ángulo y textos |
| 3.1 | `/politicas-legales-tienda` | aviso legal, privacidad, cookies, términos, reembolsos, envíos y contacto | políticas pegadas en Shopify |
| 4 | `/descripcion-pas-infografias` | descripción PAS e infografías de la ficha | ángulo, objeción y estilo |
| 5 | `/workflowoe` | videos, textos, canciones y tanda de subida | vistas para corregir |

## Prompt para pegar
```
Hola, Claude. Vamos a empezar con PRODUCTOS NUEVOS de dropshipping orgánico. Firmo (el asiento de baño) ya terminó: usa lo que aprendimos, pero no copies sus textos, públicos ni canciones.

ANTES DE NADA, carga la memoria:
1. Trabaja en el repo sanmiguelyt955/claude. La rama main ya tiene todo lo anterior: comprueba que existan docs/arranque-producto-nuevo.md y las skills de .claude/skills. Si faltan, dímelo y no sigas a ciegas.
2. En Obsidian 2.0, lee estas notas:
   - indice.md, memoria/perfil.md y memoria/LEEME-para-IAs.md
   - guias/Arranque de producto nuevo (prompt para chat nuevo).md
3. Lee CLAUDE.md.

EL PROCESO, EN ESTE ORDEN Y SIN SALTARTE NINGUNO:
1. /priorizar-productos
2. /identidad-cuenta
3. /crear-tienda-shopify
   3.1. /politicas-legales-tienda (dentro del paso 3, con la tienda ya montada; archivo: .claude/skills/politicas-legales-tienda/SKILL.md)
4. /descripcion-pas-infografias (si no te sale como skill, lee .claude/skills/descripcion-pas-infografias/SKILL.md)
5. /workflowoe
Usa cada skill completa. Al terminar cada paso, dime qué quedó listo, guárdalo en Obsidian y espera mi sí para pasar al siguiente. No hagas videos antes del paso 5.

PARA QUE LOS PASOS NO SE PISEN:
- El nombre, los colores y el logo se deciden en el paso 2. En los pasos 3 y 5 reutilízalos, no propongas otros.
- En el paso 3.1, usa los datos que ya tengas y pregúntame solo lo que falte. Antes de redactar, pregúntame qué plazo de devolución usaré: la tienda promete 90 días y esta skill pone 14. Deja el mismo plazo, y los mismos tiempos de envío, en la ficha, el sello y las políticas.
- No me pidas publicar el tema de Shopify hasta terminar el paso 4: después de publicarlo ya no puedes escribir en él.
- En el paso 4 todavía no tendré un video viral mío. Usa el ángulo elegido y un viral de referencia del nicho solo para aprender cómo habla la gente. No pongas sus comentarios como si fueran de mis clientes.
- Antes del paso 5, lee en Obsidian memoria/Preferencias de edición de Sanmi (videos).md, el Método recuerdo y la guía de Muse Video 2, y en el repo las skills video-claude, muse-video-2 y foto-realista-persona.

REGLAS:
- Háblame en español y claro. Corrígeme y enséñame cuando algo se pueda mejorar.
- Antes de gastar créditos, publicar algo o cambiar el método, dime qué harás y cuánto cuesta, y espera mi sí.
- No inventes medidas, funciones, reseñas, valoraciones, ventas ni escasez. Si falta un dato, pregúntamelo.
- Los videos que te mande se ven siempre con tu herramienta, a 30 fps y 1000 ms.
- Nunca uses herramientas de Gemini.
- Al terminar, sube todo a Obsidian y a GitHub.

EMPIEZA ASÍ: dime en pocas líneas qué memoria cargaste y qué no pudiste cargar. Después arranca con el paso 1, /priorizar-productos, y pídeme los productos uno por uno.
```

## Qué tener listo en cada paso
1. **Priorizar:** foto de cada producto, nombre, qué hace y si el contenido va en inglés.
2. **Identidad:** foto, para qué sirve, a quién se le vende (o «no»), idioma y dominio (o «no lo tengo»).
3. **Tienda:** foto limpia de al menos 800 px, ángulo de venta y precio. El conector de Shopify encendido, el tema de Zendrop instalado y una copia del tema sin publicar.
   - **3.1 Políticas:** dominio, países, correo de contacto, plazo de respuesta, días de preparación, entrega por zona, costo de envío y si se publican los datos del titular.
4. **PAS e infografías:** ángulo, viral de referencia con 5 a 15 comentarios, medidas, qué trae la caja, colores, modo de uso y garantía. Lo que no se sepa no se pone.
5. **WorkFlowOE:** pantallazo del proveedor, país y de 3 a 5 virales en archivo de video.

## Cómo se conectan (para que no se pisen)
- **Nombre:** sale del paso 2. La parada 1 de la tienda (5 nombres) se salta.
- **Logo:** el del paso 2 es un icono sin letras, para la foto de perfil. La tienda necesita además el nombre escrito para el encabezado: se hace en su parada 2, con los mismos colores.
- **Imágenes:** los 4 banners de la tienda no llevan texto y van junto a los bloques PAS. Las del paso 4 llevan texto y van en la galería. Son distintas. Si el PAS cambia en el paso 4, revisar que los banners sigan coincidiendo.
- **Políticas (3.1):** se hacen con la tienda montada y antes de publicarla. Sustituyen a las plantillas de Shopify del punto 4 de la lista final de la skill 3. Claude entrega los textos y Sanmi los pega en Configuración → Políticas, porque el conector no tiene ese permiso.
- **Choque de plazos:** la skill 3 promete 90 días «sin preguntas» y la 3.1 fija 14 días, con el envío de vuelta a cargo del cliente. Sanmi elige uno y se usa en todas partes. Los tiempos de envío también deben coincidir.
- **Límite legal:** los textos son una base, no asesoría. Si se vende a la UE, los datos del titular son obligatorios (lo dice la propia skill). Para México u otro país, comprobar qué datos exige antes de responder «NO».
- **Botón de desistimiento (UE):** la 3.1 pide una app y la 3 dice «cero apps». Si se vende a la UE, manda la 3.1.
- **Tema:** se publica al terminar el paso 4, porque la API no escribe en un tema publicado.
- **Paso 4 se hace dos veces:** la primera con el ángulo elegido. La segunda, cuando un video propio se haga viral, con su gancho y sus comentarios reales. Solo entonces se usan las plantillas de comentarios reales (P11) y «Viral en TikTok».
- **Ojo con la tienda:** la skill 3 trae por defecto «4,8/5 +1000», «SOMOS VIRALES | ÚLTIMAS UNIDADES» y un precio tachado al doble. En una tienda nueva no son ciertos: cambiarlos por datos reales, como la garantía.

## Paso 5 por dentro: lo aprendido con Firmo
1. **Públicos:** 3 o 4, en orden, con palabras clave verificadas en TikTok, Shorts, Reels y Facebook. Sanmi elige.
2. **Referencias:** virales vistos a 30 fps y 1000 ms. Son ejemplos, no reglas.
3. **Guion por público** (método recuerdo): dolor → alivio → pico → recuerdo → llamado. Se muestran ejemplos y se espera el sí.
4. **Fotos:** skill foto-realista-persona. La foto del producto va siempre de referencia.
5. **Clips:** Muse Video 2 (APIMART, por el conector DropCut): dolor 5 s, alivio 10 s, recuerdo 4 s. Unos 0,25 USD por historia.
6. **Canción:** famosa y acorde a la emoción y al público. Primero DropCut con YouTube, después SoundCloud y después otras. Una distinta por video.
7. **Edición:** `firmo/scripts/montar_venta.py` con un JSON como `firmo/scripts/variantes/venta-C.json`. Hay que cambiar `out`, `tmp`, `cancion` y los clips: las rutas viejas ya no existirán.
8. **Revisión** a 30 fps, entrega en el chat y en Drive (límite de unos 7 MB por archivo).
9. **Subida:** Instagram → Facebook → TikTok → YouTube, con descripción y 5 hashtags. Nunca el mismo archivo dos veces.
10. **Corrección:** con las vistas y la nota [[Fase 1 - Corrección de videos según las vistas (curso de Marc)]].

## Recordatorio del proceso
- Mod `proceso-producto`: `/proceso` (en qué paso vas), `/proceso listo`, `/proceso ir 3.1`, `/proceso reiniciar`. Avisa si se salta un paso. El avance es de cada chat.
- Para tenerlo en todos los chats: subir `dist/plugins/proceso-producto.zip` a la cuenta, en Customize → Plugins. También están ahí las skills 3.1 y 4.
- Sin el mod, `CLAUDE.md` ya le pide a Claude recordar el orden.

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
