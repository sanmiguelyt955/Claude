# «Sentarse»: escena de 4 s en 3D y prueba A/B para Muse (25 dic 2026)
Mama de 72 anos (1,49 m) se sienta en el baston abierto: una pierna a cada lado, mano derecha en el mango, izquierda en el muslo. 720x1280, 24 fps, 96 cuadros (los 96 revisados). Grabar tarda 91 s. Fondo y luz: `palermo_sidewalk`, polyhaven.com, CC0. Los scripts van junto a los de `personas/` (carpetas `repo/`, `build/`, `hdri/`): `G=4.71 node sentarse.js Mama 0 102 1 salida`; se descartan los 6 primeros cuadros.

Medido: camara 12 % del ancho/s (meta 10-15), saturacion 29 % (28-35), casi negro 9 % (10-15), quemado 0,4 % (3-5).

**Prueba:** A = `prompt-numeros.txt` (sin 3D) contra B = `prompt-con-3d.txt` (con el 3D como @Video1). Misma foto y mismas referencias. Costo: foto 0,085 + 2 x 0,48 = 1,045. SIN GENERAR: falta el si de Sanmi.

Fallos conocidos: la falange queda en el extremo del mango; la persona sigue pareciendo 3D; hay una colilla en el suelo de la foto real (no va en la foto de Muse); la inclinacion y los tiempos son estimaciones.
