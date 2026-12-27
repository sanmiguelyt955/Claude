# Muse Video 2 de principio a fin: cómo lo hacen los que logran buenos videos (27 dic 2026)

Pedido de Sanmi tras rechazar el clip v4 (el papá patea el cajón). Fuentes: guía oficial de Meta, pruebas con tiempos medidos, tutoriales (transcripciones, no el video visto) y bibliotecas de prompts. El modelo salió el 16 dic 2026: todo es reciente y puede cambiar.

**Ojo con las fuentes:** casi todos los tutoriales de YouTube los paga Higgsfield. Lo que dicen de «el más realista» o «usa Soul Cinema» es opinión de vendedor. Pesan más: Meta, OpenArt (15 clips, un intento cada uno, fallos incluidos), Atlas Cloud, y el video independiente en tono `G8GXdV5hzOY`, que enseña sus fallos.

## 1. Qué hace bien y qué hace mal
| Bien | Mal |
|---|---|
| Caras, gestos pequeños, pausas, gente hablando | Objetos sin peso: un plato que flota, una lata que abre mal |
| Aspecto de celular, luz que respeta su fuente | Acción rápida, choques, varios cuerpos y objetos tocándose |
| Seguir los tiempos: 8 de 9 cortes a menos de 1 s de lo pedido (OpenArt) | Cortes exactos al compás; planos de más pasados ~20 s |
| Producto simple con foto y palabras | Copiar un 3D con exactitud: lo sigue «a grandes rasgos» |
| Cambiar algo de un clip ya hecho | Corregir una mano en un segundo: redibuja de más |

La física no se arregla repitiendo: un tester pidió con una frase que el plato cayera y la toma 2 «sigue sin estar bien». La lista de fallos de `universal-video-skills` lo clasifica como **límite del modelo: no reescribir, rodear**.

## 2. Por qué fallaron los nuestros
El v4 pedía en 4 segundos y un solo plano: sentarse, caja que oscila, resbala y cae, brazos, paso, agarrar a la hija, ella suelta la bolsa y lo sujeta. Son unas 8 acciones con 2 cuerpos y 2 objetos en contacto. Es la suma de los puntos donde el modelo falla. **El error principal fue de guion y de planificación (mío), no de una palabra del prompt.** Llevábamos v1 a v4 insistiendo en la misma toma imposible.

El clip que le gustó a Sanmi (`estilo-celular/`) tenía una persona, un objeto y una acción lenta.

## 3. El método
1. **Guion por planos, antes de generar.** Un plano = una acción visible = un movimiento de cámara. El accidente se cuenta con **cortes**, como en el cine: causa (mano y caja) / reacción (cara y hija) / resultado (caja ya en el suelo). El golpe ocurre fuera de cuadro o en el corte. DomoAI lo resume: lo difícil pasa «donde la cámara no lo ve».
2. **Caras y lugar reales primero.** «Si el primer retrato parece plástico, todo lo demás lo parecerá». Retrato con poros, asimetría y sin retoque; ficha del personaje; lugar vacío; producto con su foto. Si un detalle sale mal dos veces, mirar **la foto** antes que el prompt (el coche de policía salía apagado porque la foto lo estaba).
3. **Foto de arranque cuando la posición importa.** Tres tutoriales la usan para fijar dónde está sentada la persona y la escala. Otro dice que solo con foto de arranque sale peor que con referencias. Solución que cubre las dos: **foto de arranque + fichas** (modo `mixto`).
4. **Prompt corto y concreto.** ~100 palabras un plano, ~40 más por cada plano extra (OpenArt). Orden: qué es cada imagen → lugar y luz con su fuente → cámara → tiempos → sonido → cierre.
5. **Escribir lo que se ve, no lo que se siente.** «Aprieta los labios, mira al suelo», no «está asustado». Contar: «one crate», «exactly two people».
6. **Causa y efecto en la misma frase**, con el contacto: qué mano, dónde agarra, hacia dónde se mueve, cómo termina.
7. **Probar en pequeño.** 4 a 5 s de lo más difícil; si sale, el resto. Es lo que hacen Meta y casi todos.
8. **Varias tomas y quedarse con los mejores segundos.** Media documentada: ~3 por plano útil y solo 25 % de los clips entra al montaje (Seedance, no Muse); un tráiler con Muse: 355 generaciones, 46 usadas. En los planos de contacto, más. Tope sano: 3; después se cambia el plano, no la frase.
9. **Notas de corrección:** segundo exacto + qué está mal + qué quiero ver + qué se queda igual. Una sola cosa por intento.
10. **Montaje:** recortar mucho (de 15 s se usan 4), empezar tarde y salir pronto, cortar en el movimiento, tapar el fallo con otro plano.
11. **Sonido:** es la mitad del realismo. Pedir 2 a 4 sonidos atados a acciones. «No music» falló en 1 de 14 clips: escuchar siempre. Un fondo continuo del lugar une los cortes.
12. **Acabado:** mínimo. Muse ya da ruido y compresión de celular. Grano leve solo si se ve liso y nunca doble. Escalar a 4K: unos lo hacen, otros lo prohíben; para celular no hace falta. **No borrar los metadatos que marcan el video como IA** (lo recomienda RenderIO): choca con nuestra regla de etiquetarlo.

## 4. Revisión en orden (lo barato primero)
1. Datos del archivo. 2. Hoja de contacto con los 2 últimos segundos. 3. Normal, a media velocidad y **cuadro a cuadro ampliado** en cada contacto: manos, pies, objetos. 4. De cada objeto que se mueve, escribir **quién lo mueve**. 5. Sonido. 6. Dejarlo pasar una vez como lo vería un cliente.

## 5. Plantilla para nuestras escenas
```
Real phone home video, vertical 9:16, [N] seconds, [N] shots joined by hard cuts. Exactly two people.
@Image1 is the opening frame. @Image2 is the father: keep his face, hair and clothes. @Image3 is the cane stool: same parts and colors.
[Place], [light source and side].
Shot 1 (0-2s): [size], phone propped on [thing]. [One action: which hand, what it touches, how it ends.]
Shot 2 (2-4s): hard cut, [size]. [Reaction only. The other object is out of frame.]
Sound: [2-4 sounds tied to actions]. No speech, no music, no captions.
```
«Phone propped» (celular apoyado) da realismo **y** cámara quieta, como pide Sanmi.

## 6. Aplicado al Video 5 (propuesta, sin generar)
Quitar el derrumbe en un solo plano. Dos salidas:
- **A (recomendada): la caja solo avisa.** Plano 1, cerca: el papá apoya la mano en la caja y la caja se ladea. Plano 2: él retira la mano, se endereza cansado y la hija, que lo vio, le toma el brazo. Nadie cae y nada resbala. Sigue siendo «casi sale mal».
- B: el derrumbe contado en tres cortes. Más fuerte, pero más riesgo.

## 7. Qué quedó agotado y qué no
- **Agotado (se repite):** estructura del prompt, fichas, una acción por plano, probar corto, ~10 s, sonido, revisión.
- **Sin respuesta en ninguna fuente:** porcentaje de aciertos de Muse en contacto físico; personas mayores sentándose; objetos que se pliegan. Eso solo lo dirá nuestra prueba.
- **No pude leer:** Reddit (bloquea; no se salta) e hilos completos de X, Instagram y Facebook, solo sus resúmenes.
- **Sin comprobar:** que las caras de GPT Image den peor resultado que Soul o Seedream. Lo dicen 3 tutoriales de Higgsfield; nuestro mejor clip salió de GPT Image.

## Fuentes principales
dev.meta.ai (guía de prompts) · openart.ai/blog/muse-video-2-prompt-guide · fal.ai (7 prompts de realismo) · atlascloud.ai (7 prompts) · domoai.app · evolink.ai (34 casos) · getimg.ai · arcads.ai · mindstudio.ai (corto «Census») · github: svenkatreddy/universal-video-skills, masonmosen/muse-video-prompt-skill, museaigen/awesome-muse-prompts · invideo.io (tomas por plano) · ruwana.studio (revisión) · prompt-architects.com (física; Physics-IQ, arXiv 2501.09038) · YouTube: G8GXdV5hzOY, 9hzqy9M2HdU, s2-LIwEI2cQ, N_K7oueMjbE, uPIYvvJHiO0, t3SJAKgGOiI, VNbNPngTN_I, 8dObzEQeJRM, lN9epMRq1PI, fUiAZ_jVQrI, OdyRCvcYy9g, aWZRIE1CMe8, e6kSb36nsrc, poCj3NS0m7M, _W2pipDfHxs, eak2YSmsyX4.
