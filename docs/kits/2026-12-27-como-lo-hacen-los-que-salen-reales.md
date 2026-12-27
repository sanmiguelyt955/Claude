# Cómo hacen los demás los videos de IA que se ven reales, y en qué fallamos (27 dic 2026)
Pedido de Sanmi tras rechazar el clip 1 v3 («Está muy feo»). ~28 búsquedas, 12 transcripciones, ~12 páginas, 3 Sommeliers, guía oficial de Meta y 3 reels.

## Respuesta
Usan el 3D para la CÁMARA, no para el cuerpo. La persona real sale de una foto realista o de un video REAL. Nosotros animábamos cuerpos en 3D y Muse copiaba esa animación.
**Nuestro mejor clip (el señor de la parada, `estilo-celular/`) se hizo SIN 3D:** foto de arranque + mockup + una acción + celular en mano. CLAUDE.md lo había confundido con «La fila» (`borrador-3d/fila/`), que sí llevaba 3D.

## Lo que dicen las fuentes
| Fuente | Dice |
|---|---|
| Video 4RiXpZm8Spc (previs con Claude) | «No arms ever. If you add arms, the model copies your stiff arms». No usar previs en planos quietos o de celular en mano sencillos: basta el prompt |
| AI Video School, 2QQTLDzAalw | Quita al personaje del 3D antes de generar: si se queda, la animación sale tosca. Deja solo cámara y entorno |
| Scenario (SKILL scenario-blender-blockout) | Figura con extremidades = el modelo copia su forma de andar; sin ellas, inventa cuerpo y movimiento |
| Meta, guía Muse Video 2 §6-7 | Figuras articuladas solo si importa el gesto exacto. Copiar movimiento: video claro, cuerpo entero, prompt corto, hasta ~4 tomas |
| Reddit r/Seedance_AI 1xjbb6v (solo el extracto; Reddit bloquea abrirlo) | «3D guides seem to hurt realism»: sin referencias le sale muy real |
| Higgsfield, MAGI-2 con maniquí gris | Funciona con maniquí, pero con un ROBOT y movimiento de herramienta de captura. Avisa: el video de referencia manda sobre las fotos |
| fal.ai, realismo en Muse | Empezar a media acción; cámara que llega un poco tarde y con un error humano; imperfecciones; sin poses |
| Vi3W | Evitar animación IA en acción con mucho contacto (nuestro caso: sentarse, caja, agarrar) |
| Dropshippers con Muse (Amir awD8uLlxZ1I, Ricky Amador, q2r6K86gO-M, Melero) | Foto del producto + VIDEO REAL de referencia; cambian persona, fondo y producto; repiten solo el trozo malo |
| Tomas por clip bueno | No hay cifra universal. Un episodio: 164 clips, 41 usados (4 a 1); LTX dice de 3 a 10 intentos |

En contra: rj-DupVeHb4 (patrocinado) sí anima una cara 3D y la vuelve real; solo cara, de frente y quieta.

## Los tres reels (vistos a 4 cuadros/s completos y a 12-15 cuadros/s los momentos difíciles; canciones sin analizar)
| | SideDesk (4.472 me gusta, 152 comentarios) | GramStep (620 / 32) | The Nestly (34 / 11) |
|---|---|---|---|
| Duración / planos | 12,2 s / 8 | 12,3 s / 4 | 12,5 s / 7 |
| Primer plano | 3,1 s | 3,6 s | 2,3 s |
| Gancho | tira la mesa sobre la cama | la caja resbala al subir a la camioneta y la hija la agarra | «NO le enseñes esto a…» |
| Comentarios (1.ª página) | casi todos «Desk» | 14 de 15 «Step» | sin leer |
«Step» y «Desk» son la palabra que pide el video: señal de interés, no de venta.
- **Tienen errores y no importa:** en SideDesk el pantalón del señor cambia de liso a manchado al caer la mesa y la mesa se despliega sola en el aire. Dura décimas y lo tapa el movimiento.
- GramStep: ella pierde el apoyo, manotea borroso, la hija la abraza en ~0,5 s y la cámara se mueve detrás. No sé si es IA o grabado.

## Medido: ellos y nosotros
| Video | Cuadros con cámara totalmente quieta |
|---|---|
| GramStep | 1 % |
| Señor de la parada (nuestro mejor) | 2 % |
| La fila | 0 % |
| The Nestly / SideDesk | 45 % / 69 % |
| Nuestros clip-caja v1, v2 y v3 | 100 % |
Cámara quieta no es mala por sí sola, pero 100 % clavada no la tiene ninguno. (Fondo seguido con OpenCV, umbral 0,1 px a 360 px de ancho.)

## Nuestros fallos
1. Animar cuerpos en 3D (y luego cápsulas, que tampoco aportaban: era un plano sencillo). 2. Cámara clavada. 3. Señor solo y lejos, con pared vacía, como un escenario; ellos llenan el cuadro con dos personas y objetos encimados. 4. Prompts larguísimos con segundos y grados. 5. Una sola toma. 6. En el clip no sale el producto.

## Método nuevo (falta probarlo y el sí de Sanmi)
1. **Foto realista a media acción**, dos personas cerca, lugar vivido, producto a la vista si toca.
2. **Muse abre con esa foto** (`mixto` o `primer_cuadro`; APIMART también ofrece `primer_ultimo`). Una acción por clip. Sin video 3D.
3. **Prompt corto:** qué grabación es, qué pasa, cómo reacciona cada uno, cámara en mano que llega un poco tarde, sonido.
4. **Acción difícil: video real de celular** de alguien haciéndola (tras cojines, sin riesgo) como guía; Muse cambia persona, ropa y lugar. No usar clips ajenos.
5. **3D solo** para cámara complicada o para ubicar cosas, sin personas.
6. Cortar rápido y quedarse con el mejor trozo.
Costo: 0,565 por clip de 4 s con foto; cada toma extra 0,48. El tope de 1,8 deja poco margen para repetir.

## Hilos
Agotados: 3D previo a video, realismo en Muse, flujo de dropshippers (ya se repite). Sin agotar: hilos completos de Reddit (bloqueado), cómo se hizo cada reel, y video real como guía en APIMART (en nuestra prueba del 23 dic devolvió casi el mismo video).
