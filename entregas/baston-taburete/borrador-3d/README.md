# Borrador 3D de Nitorelo (25 dic 2026)
Costo: 0 creditos de APIMART. Pedido por Sanmi: usar lo mejor de Blender y de Three.js, con la persona y el fondo completos.

| Herramienta | Que hace aqui | Por que |
|---|---|---|
| Blender 5.3 (`bpy`) | modelo, simulacion de la lona (`tela.py`), fotos fieles (`fotos/`) y `baston.glb` | tela y luz mas reales; mas lento |
| Three.js | visor en el celular (`borrador.html`), fondo y video (`grabar.js`) | rapido y se gira con el dedo; tela y luz mas simples |
| `geometria.py` + `escena.py` | una sola fuente de medidas y movimiento para los dos | asi no se contradicen |

## Medido (`revisar.py`)
Cerrado 86,0 cm · abierto 69,0 · asiento 49,3 de alto (proveedor: 50) y 32,7 de lado (proveedor: 32). Ninguna pata toca pies ni piernas.
Brazo izquierdo: le faltan hasta 9,8 cm para llegar a la lona hacia el segundo 1,1; el muneco no llega a tocarla.

## Que enseno
- Con los pies a menos de unos 60 cm, una pata choca con el pie al abrirse: abrirlo por delante, con espacio.
- En el suelo la lona queda baja: hay que levantarlo unos 27 cm para abrirlo de pie.
- Al abrirse, el mango baja de 86 a 69 cm y se inclina unos 37 grados.
- Sentarse es otra escena: para tener el mango delante hay que rodear el baston; se resuelve con un corte.

## Como pasa a video real: CAMBIO del 25 dic (sin probar)
Sanmi pidio que Muse reciba el video 3D. El modo `referencia` acepta video y fotos juntos (validado gratis): `@Video1` = movimiento y camara, `@Image1` = foto realista, `@Image2` y `@Image3` = producto. Un MP4 por escena, de 4 s. Lo de abajo, sin mandar el MP4, queda de reserva.

### Reserva: solo foto y prompt
1. `fotos/cuadro-inicio-abrir.png` + mockup y hoja de planos -> foto realista con la misma composicion (0,085).
2. Esa foto es el primer cuadro en Muse, modo `mixto` (4 s = 0,48).
3. Los tiempos y la camara van escritos en el prompt.
4. No mandar el MP4 como `video_guia`: el 23 dic devolvio casi el mismo video. Se veria como 3D.

### Accion en numeros, escena ABRIR (4 s)
0-0.15 s de pie, mano derecha en el mango. 0.15-0.75 levanta el baston ~27 cm. 0.35-0.9 la izquierda va a la lona. 0.9-1.8 las tres patas se separan a la vez como tijera alrededor de la union negra; la lona pasa de doblada a triangulo. 1.8-2.6 lo baja y las tres conteras tocan el suelo a la vez, a unos 60 cm de sus pies. 2.6-3.15 la izquierda va al asiento. 3.2-3.75 presiona una vez; la lona cede y vuelve. Camara: ~2 m, altura 1,42 m, torcida ~2 grados; entre 1.0 y 1.9 s baja tarde hacia el baston.
### Escena SENTARSE (4 s)
0-0.45 s de pie sobre el baston, mango delante. 0.45-1.75 baja con el torso inclinado. 1.75-2.3 la lona cede con el peso. 2.1-2.9 endereza la espalda y mira al frente. Manos siempre en el mango.

## Simplificado
Sin correa de velcro ni la lengueta que cuelga de la lona; manos sin dedos; cara sin rasgos. La fuerza y el sonido no se simulan.

## Repetir
`python tela.py tela.npz && python escena.py tela.npz datos.json && python revisar.py && python modelo.py datos.json fotos glb foto:80:abierto:1080:1080:48` (Python 3.13 con `bpy` 5.3.1) y `TRES=<ruta a three 0.180.0> node grabar.js <carpeta>`.

Pagina para girarlo (privada, cuenta de Sanmi): https://claude.ai/artifact/G1pZw5Q8fcjqAQaU3uR1Af
