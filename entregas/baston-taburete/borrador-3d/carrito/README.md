# «El carrito» (prueba 2, 25 dic 2026): el mismo guion en Three.js y en Blender
8 s, 3 planos. P 0-1,9: espera de pie y se recarga en su carrito · A 1,9-3,6: el carrito rueda y casi se va · S 3,6-6: abre el baston · 6-8: se sienta.
- `escena_carrito.py`: movimiento comun (comprueba que nadie se estire, codos y velocidades). `borrador.html`: Three.js. `en_blender.py`: Blender (cuerpo de una pieza, luz de cielo, naranja con Bullet).
- `foto.txt` y `prompt.txt`: listos, SIN generar. El prompt pide copiar acciones y tiempos, pero con fisica real (idea de Sanmi).

## Por que «La fila» salio falsa
Muse copio el movimiento del 3D, errores incluidos: brazos rigidos en el tiron, codo de la hija hacia atras y mano que se estiraba. Se corrige en el 3D, no solo en el prompt.

## Resultado
Tiempo medido, 192 cuadros a 540x960, 4 nucleos sin tarjeta grafica: Three.js 90 s, Blender 1158 s (19 min 18 s): 13 veces mas.
Blender se ve mas humano (cuerpo y ropa de una pieza, sombras). El movimiento es el mismo en los dos.
Falta: codo libre algo atras al abrir (4,3-5 s); en la escena 3 se ve de espaldas y no se nota el alivio.
