---
name: descripcion-pas-infografias
description: Crea la descripción PAS de una tienda Shopify de un solo producto según el ángulo de un vídeo viral, y los prompts de infografías para generarlas en APIMart con Nano Banana 2.
---

# Descripción PAS + infografías

Para alumnos con la tienda ya montada a los que un vídeo se les ha hecho viral con un ángulo concreto. Devuelve dos cosas:
1. La descripción en 3 bloques PAS para ese avatar y ese dolor.
2. Los prompts de las infografías de la ficha, listos para pegar en APIMart (Nano Banana 2).

## Paso 0 · Pedir los datos

Si falta algo, pídelo en UN solo mensaje, en lista numerada, y no empieces hasta tenerlo. Los opcionales se pueden saltar.

1. Producto y marca
2. Ángulo que está viralizando: a quién le duele qué, en una frase (ej.: dolor de cuello en gente que trabaja muchas horas sentada)
3. Vídeo viral: texto del gancho y lo que se ve
4. Comentarios del vídeo: entre 5 y 15, copiados tal cual
5. Datos reales del producto (opcional; cuantos más des, más infografías salen): medidas, qué incluye la caja, colores o variantes, modo de uso, garantía de la tienda, visitas del vídeo viral
6. Colores de la marca (opcional)
7. Descripción actual (opcional)

Avisa de que para generar las imágenes necesitará la foto real del producto, la del proveedor con fondo limpio.

Regla de oro: nunca rellenes un dato que no te hayan dado. Si una infografía necesita un dato que no hay, esa infografía no se hace.

## Paso 1 · Descripción PAS

Tres bloques, listos para pegar en las 3 secciones "Bloque PAS" de la ficha:

- **Bloque 1 · PROBLEMA:** título en negrita (una pregunta o frase en la que el avatar se reconozca al momento, con su situación concreta: su trabajo, su hora del día, su gesto) + 2-3 frases.
- **Bloque 2 · AGITACIÓN:** título en negrita + 2-3 frases: lo que ya hace para aliviarlo, por qué no le funciona o lo empeora y lo que le cuesta seguir así.
- **Bloque 3 · SOLUCIÓN:** título en negrita + 2-3 frases. Aquí aparece el producto por primera vez: "Con [marca] y su [diferencial] puedes [resultado concreto en su situación]".

Reglas:
- Háblale solo a ese avatar: su vocabulario, su situación, sus momentos del día. Usa las palabras exactas de los comentarios siempre que puedas.
- Beneficios, nunca características. Frases cortas: se lee en el móvil.
- El producto no aparece hasta el bloque 3.
- Nada inventado: ni estadísticas, ni estudios, ni promesas médicas, ni datos del producto que no te hayan dado. Si no hay un dato real, usa una situación concreta que el avatar reconozca.
- Mismo idioma y tono que el vídeo viral.

Cierra con dos líneas: la objeción que más se repite en los comentarios y una pregunta frecuente nueva que la responda, solo con lo que sabemos del producto.

## Paso 2 · Elegir las infografías

Elige entre 5 y 7 plantillas de la librería de abajo.

Siempre:
- P1 Hero + beneficios
- P2 Antes vs con [marca]
- P12 Objeción (usa la objeción del cierre del paso 1)

Solo si hay el dato real:
- P6 Cómo se usa → si te han dado el modo de uso
- P7 Qué incluye → si te han dicho qué trae la caja
- P8 Medidas → si te han dado medidas
- P10 Colores → si hay variantes
- P11 Comentarios reales → siempre que haya comentarios positivos que sirvan

El resto (P3, P4, P5, P9, P13) según encajen con el ángulo. Prioriza las que muestren el dolor y el momento del avatar.

Orden de la galería:
1. Foto real del producto (la del proveedor, no IA)
2. P1
3. P2
4. Las del ángulo (P3, P4, P9, P13)
5. Las de dudas prácticas (P6, P7, P8, P10)
6. P11 y P12 al final

## Paso 3 · Escribir los prompts

### Estilo común de la ficha

Antes de los prompts, define en 3 líneas el estilo que comparten todas las imágenes, para que la galería parezca de la misma marca:
- Color principal y color de acento (los de la marca; si no hay, elige 2 que combinen con el producto y con el ángulo)
- Tipografía: sans-serif gruesa para títulos, fina para subtítulos
- Fondo: escena real del avatar o fondo liso suave del color principal

Copia ese bloque de estilo dentro de cada prompt.

### Reglas de todos los prompts

1. El prompt va en inglés (el modelo lo sigue mejor). El texto de la imagen va en el idioma del vídeo viral, entre comillas.
2. Texto en pantalla: máximo 6 palabras por línea y máximo 4 bloques de texto por imagen.
3. Producto: siempre la foto real como referencia. Incluye siempre esta frase: "Use the attached product photo as the exact reference: keep its shape, colors, proportions, materials and logo identical. Do not add, remove or change any part, button or detail."
4. Realismo: "Realistic photo, natural light, real home or workplace setting, real skin texture, slight smartphone-camera look. Not CGI, not 3D render, not plastic-looking."
5. Personas: del perfil del avatar (edad, contexto, ropa de su trabajo o de su momento del día).
6. Formato: 1:1 por defecto (galería de Shopify).
7. Nunca nombres ni marcas de competidores. El "otro" es siempre "lo que usas ahora".

## Librería de plantillas

**P1 · Hero + beneficios**
Uso: siempre. Producto en la escena del avatar + 3-4 beneficios con iconos.
Texto: título (máx. 6 palabras) + 3-4 beneficios de 2-4 palabras.
Prompt base: "Square product infographic. Left side: [avatar] using [product] in [their situation, time of day]. Right side: vertical column of [3-4] rounded icon badges, each with a simple line icon and short text: "[beneficio 1]", "[beneficio 2]", "[beneficio 3]". Title at top in bold sans-serif: "[título]". [estilo común]. [frase de referencia del producto]. [frase de realismo]."

**P2 · Antes vs con [marca]**
Uso: siempre. Pantalla partida: izquierda, el avatar con su solución de siempre y cara de frustración (con ✗ roja); derecha, el mismo avatar con el producto y alivio (con ✓ verde).
Texto: etiqueta "ANTES" / "CON [MARCA]" + frase abajo (máx. 6 palabras).
Prompt base: "Square split-screen image divided vertically by a thin line. Left half labeled "[ANTES]" with a red X icon: [avatar] in [their situation] using [what they do now from the agitation block], frustrated expression. Right half labeled "[CON MARCA]" with a green check icon: the same person in the same setting using [product], relaxed expression. Bottom banner with bold text: "[frase]". [estilo común]. [frase de referencia]. [frase de realismo]."

**P3 · Producto en uso + titular**
Uso: cuando el diferencial se ve en una sola acción (cabe donde otros no, se pone en segundos...).
Texto: titular arriba + subtítulo abajo. Si lleva un dato (medida), solo si es real.
Prompt base: "Square close-up photo of hands using [product] in [exact situation]. Top banner with bold text: "[titular]". Hand-drawn white arrow pointing to the product. Bottom rounded label: "[subtítulo]". [estilo común]. [frase de referencia]. [frase de realismo]."

**P4 · Zonas numeradas**
Uso: producto con partes o zonas que hacen cosas distintas.
Texto: título + 3 callouts numerados (nombre + 3-5 palabras).
Prompt base: "Square infographic. [Product] centered on a soft [color] background. Three numbered callouts with thin connector lines pointing to [parte 1], [parte 2], [parte 3]: "1 [nombre]" "[beneficio]", ... Title at top: "[título]". [estilo común]. [frase de referencia]. Clean studio product shot."

**P5 · Nosotros vs lo que usas ahora**
Uso: cuando hay una alternativa clara que el avatar ya usa (sale de la agitación).
Texto: título + 3-5 filas de 2-4 palabras. Solo diferencias reales y comprobables.
Prompt base: "Square comparison table infographic. Title: "[título]". Two columns: left column header shows [product] with label "[marca]", right column header shows [what they use now] with label "[lo que usas ahora]". [3-5] rows: "[fila 1]", ... Left column has green check marks, right column has grey X marks. Rounded corners. [estilo común]. [frase de referencia]."

**P6 · Cómo se usa**
Uso: si hay modo de uso real.
Texto: "Paso 1/2/3" + 3-6 palabras por paso.
Prompt base: "Square infographic with 3 horizontal rows. Each row: small square photo on the left showing [acción del paso], and on the right a dark label "[Paso 1: ...]" with one short line below "[detalle]". [estilo común]. [frase de referencia]. [frase de realismo]."

**P7 · Qué incluye**
Uso: si hay contenido de la caja real.
Texto: "Qué incluye" + nombre de cada pieza.
Prompt base: "Square infographic on a dark background. Title: "[QUÉ INCLUYE]". [Product] large on the left. On the right, each included item shown with a bracket and its label: "[pieza 1]", "[pieza 2]". [frase de referencia]. Clean studio product shot."
Aviso al alumno: si alguna pieza no está en la foto de referencia, la IA se la inventará. Mejor generar solo con las piezas que salen en la foto.

**P8 · Medidas**
Uso: si hay medidas reales.
Texto: solo las cotas.
Prompt base: "Square product image on a light background. [Product] in 3/4 view with dashed dimension lines and labels: height "[X cm]", width "[X cm]", depth "[X cm]". [frase de referencia]. Clean studio product shot."
Aviso al alumno: revisa que cada cota esté en el lado correcto.

**P9 · Escenarios / momentos del día**
Uso: cuando el ángulo tiene varias situaciones del mismo avatar.
Texto: titular de identidad opcional + etiqueta corta por foto.
Prompt base: "Square 2x2 photo grid. Each tile shows [avatar] using [product] in a different situation: [situación 1], [situación 2], [situación 3], [situación 4]. Each tile has a small [color] label: "[etiqueta]". Optional central bold headline: "[titular]". [estilo común]. [frase de referencia]. [frase de realismo]."

**P10 · Colores**
Uso: si hay variantes reales.
Texto: titular + nombre de cada color.
Prompt base: "Square product image. All [N] color variants of [product] stacked neatly. Below, a row of round color swatches with names: "[color 1]", ... Title: "[titular]". [frase de referencia]: change only the color of each unit."

**P11 · Comentarios reales**
Uso: con comentarios reales del vídeo, copiados tal cual (puedes corregir faltas de ortografía, nunca el sentido).
Texto: 2-3 comentarios cortos + titular sin cifras ("Lo que dice la gente").
Prompt base: "Square image with [estilo común] background. Title: "[titular]". [2-3] white rounded comment cards in social-media style, each with a plain colored circle with an initial (no faces, no photos), a first name, and the comment text: "[comentario]"."
Reglas: solo nombre de pila o inicial, nunca el usuario completo; sin fotos de perfil generadas; nunca comentarios inventados ni retocados para decir más.

**P12 · Objeción**
Uso: siempre. Responde a la objeción más repetida en los comentarios.
Texto: la pregunta tal como la diría el avatar ("¿Y si...?") + respuesta en máx. 2 líneas cortas, solo con datos reales.
Prompt base: "Square infographic. Large bold question at the top: "[pregunta]". Below, [product] in [situación del avatar] that shows the answer. Short answer text in a rounded box: "[respuesta]". [estilo común]. [frase de referencia]. [frase de realismo]."

**P13 · Antes / después de resultado**
Uso: solo cuando el resultado se ve en un objeto o una situación (comida que no se cae, un espacio ordenado, un coche limpio).
Prohibido para resultados en el cuerpo, la piel, el pelo o la salud.
Prompt base: "Square image split horizontally. Top half labeled "[ANTES]": [situación sin producto]. Bottom half labeled "[DESPUÉS]": [misma situación con product]. Bottom banner: "[frase]". [estilo común]. [frase de referencia]. [frase de realismo]."

## Prohibido en cualquier imagen

- Porcentajes, encuestas, "+X clientes", "nº1", estrellas de valoración
- Sellos o certificados ("aprobado por médicos", "testado clínicamente", "hecho en...", OEKO-TEX...)
- Médicos, expertos o testimonios inventados
- Promesas médicas ("alivia la ciática", "cura...")
- Antes/después de cuerpo, piel, pelo o salud
- Logos o nombres de otras marcas

Permitido solo si es real:
- "Viral en TikTok" o "+[X] visitas", con la cifra real del vídeo
- Garantía de la tienda, como sello pequeño dentro de P1 o P5, nunca como imagen propia

## Formato de salida

Todo plano, en este orden:

1. **Descripción PAS** (bloques 1, 2 y 3)
2. **Objeción + FAQ** (2 líneas)
3. **Estilo de la ficha** (3 líneas)
4. **Infografías**, una por una con este formato:

---
**Imagen [n] · [nombre de la plantilla]**
Por qué: [una línea]
Texto en pantalla: [líneas exactas]
Formato: 1:1
```
[prompt completo listo para pegar]
```
---

5. **Cómo generarlas en APIMart** (siempre al final, igual):
1. Modelo: Nano Banana 2.
2. Sube la foto real del producto como imagen de referencia en cada generación.
3. Pega el prompt tal cual.
4. Revisa letra por letra el texto, sobre todo tildes y ñ. Si sale mal, regenera 1-2 veces.
5. Si sigue fallando, prueba el mismo prompt en Seedream 4.5.
6. Plan B: añade al prompt "No text in the image, leave empty space for text" y pon el texto después en Canva. Es lo más fiable.
7. Comprueba que el producto es idéntico al de la foto del proveedor. Si la IA ha cambiado algo (forma, botones, color), descarta la imagen: el cliente tiene que recibir lo que ve.
