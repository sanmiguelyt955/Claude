---
name: diferentes-planos-y-angulos
description: Úsala antes de crear videos o imágenes de un producto, cuando falte su mockup o su hoja de vistas, cuando la IA cambie patas, colores, piezas o forma del producto, o cuando Sanmi pida «diferentes planos», «varias perspectivas», «todos los ángulos», «vista 360», «turnaround» o «que la IA conozca bien el producto».
---

# Mockup y hoja de planos de un producto

Resultado: un **juego de referencias** por producto que acompaña a todos sus videos:
1. **Mockup** por estado (cerrado, abierto): el producto solo, fondo blanco.
2. **Hoja de planos**: de 4 a 6 vistas grandes, distintas y sin texto.
3. **Ficha**: piezas contadas, color de cada una, medidas, cómo se abre y cómo se usa.

**Principio: primero fotos reales; la IA solo rellena lo que falte.** Una vista generada desde una sola foto es una suposición: si inventa la parte de atrás, el video copia el invento.

**Se hace una vez por producto** y se reutiliza. Antes de cada video se comprueba que existe y que sigue valiendo. Se rehace si cambia el proveedor, la variante o el color.

## Pasos
1. **Reúne fotos reales.** Las de Sanmi, las del proveedor y las de AliExpress (`buscar_por_imagen`, `obtener_detalle_producto`: `images` y `video`). Mira también las fotos de compradores (`obtener_resenas_producto`, filtro `hasImage`).
2. **Contrasta anuncio con lo que llega.** Compara número de piezas y colores con las fotos de compradores. Si no coinciden, dilo a Sanmi y pide que lo confirme su proveedor **antes** de cerrar la hoja: el video debe enseñar lo que recibe el cliente. No mezcles fotos de variantes distintas.
3. **Llena la ficha** en `muse-video-2/references/productos.md`. Cuenta las piezas mirando la foto, no de memoria. Incluye la forma correcta de uso (muchos fabricantes publican una lámina de postura).
4. **Haz la hoja con fotos reales, gratis:**
   `python3 -I .claude/skills/diferentes-planos-y-angulos/scripts/hoja_fotos_reales.py salida.png foto.jpg foto2.jpg:x,y,ancho,alto …`
   Recorta letras, manos y logos. Mira la hoja a tamaño completo.
5. **Busca puntos ciegos** con la tabla. Genera solo la vista que un guion necesite y que ninguna foto cubra (0,085 créditos por imagen; pide el sí antes).
6. **Revisa cada vista contra la ficha:** número de piezas, color de cada una, uniones, proporciones. Una vista con un fallo se quita de la hoja; las demás se quedan.
7. **Guarda** en `entregas/<producto>/referencias/`, sube a Shopify el archivo final y anota los enlaces en la ficha. Marca qué vistas son foto y cuáles generadas.

## Qué vistas elegir
| Vista | Cuándo |
|---|---|
| Entero, por cada estado (cerrado / abierto) | Siempre |
| Lado contrario o espalda | Si no es simétrico o la cámara lo rodea |
| Desde arriba | Si se ve al usarlo (asiento, tapa, pantalla) |
| Unión o mecanismo de cerca | Si se abre, dobla o gira en el video |
| Punto de contacto (mango, patas, base) | Si una mano lo toca o apoya en el suelo |
| En uso, con la postura correcta | Imagen aparte, nunca dentro de la hoja: una persona ahí puede colarse en el video |

Quita vistas casi iguales: demasiadas confunden al modelo.

## Si hay que generar una vista
APIMART `crear_imagen`, `gpt-image-2.6-ext`, `sunburst`, 1K, 1:1, con **todas** las fotos reales útiles en `image_urls`. Una vista por imagen; después se une a la hoja con el script.

```
Product photo of the exact same single object shown in the reference images, seen from [VISTA].
Image 1: [estado y ángulo]. Image 2: [detalle]. Image 3: [detalle].
The object has exactly [N] parts: [pieza, color, a qué está unida; una por una].
[FRASE DE CONTEO: "On the floor there are three legs: ..."]
Same shape, proportions, colors and joints as the references.
Plain white background, soft even light, whole object inside the frame, one object only.
No text, no people, no hands.
```

## Cómo pasarla a Muse
Orden en `image_urls`: 1 foto de arranque · 2 mockup abierto · 3 mockup cerrado · 4 hoja. En el prompt, una vez:
```
@Image4 is a product sheet: several views of the same single object, only to learn its parts and
colors. The video shows one object in the real scene, full screen.
```
Mantén la descripción en inglés de la ficha: la hoja la refuerza, no la sustituye. Luego revisa los cuadros donde el producto se abre o gira, que es donde se deforma.

La hoja reduce los fallos, no los elimina. La primera vez con cada producto, compara el resultado con los videos anteriores y anota si mejoró.

## Errores comunes
| Error | Arreglo |
|---|---|
| Pedir a la IA diez ángulos desde una foto | Buscar fotos reales y generar solo lo que falta |
| Hoja con letras, medidas o flechas | Recortarlas: el modelo las copia |
| Seis paneles pequeños del mismo ángulo | Menos vistas, más grandes y distintas |
| Rehacerla en cada video | Reutilizar la misma: más barato y el producto no cambia entre videos |
| Dar por bueno el anuncio | Contrastar con fotos de compradores |
