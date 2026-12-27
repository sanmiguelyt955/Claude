# Clip 1 v4: método nuevo, sin 3D (27 dic 2026)
Foto a media acción (0,085, `task_01MATWWFP1PJEA9EQHPJ8ZBX4M`) sin ninguna referencia. Clip pendiente del sí de Sanmi a la foto: 0,48 (`vid.py --si`, modo `primer_cuadro`). `vid.py` usa `api.py` del scratchpad (subir, usar, esperar).
Video 5: 1,695 gastado; 2,175 con el clip (tope 1,8).
Fallos menores de la foto: rejilla de la caja algo irregular; el otro pie de la hija no se ve; la cabeza de la hija queda alta a la derecha (cuidar el texto centrado).

## Resultado (0,48 créditos, `task_01MATX1JC98760R6B5ETHYYNG4`). Video 5: 2,175 (tope 1,8)
96 de 96 cuadros vistos. **Falta el sí de Sanmi.** `clip-listo.mp4` = 0,4 a 2,7 s.
- **Bien:** la caja resbala cuando él carga, cae y queda quieta; paso torpe, manos borrosas, susto de los dos; ella lo agarra del brazo y le toma la mano; nadie mira a la cámara; piel y ropa reales. Cámara en mano: quieta en el 6 % de los cuadros (GramStep 1 %, clips v1-v3 100 %).
- **Fallos:** en 1,33-1,40 s el zapato se funde con el pantalón (~2 cuadros, en pleno movimiento). Desde ~2,75 s el coche del fondo cambia de sitio: fuera con el corte. La reja de la caja pierde detalle al caer.
- **Lección:** foto a media acción + prompt corto + `primer_cuadro`, sin 3D, salió a la primera. Es un solo clip.

## CORRECCIÓN: él patea la caja (lo vio Sanmi, 27 dic)
Mi revisión decía que la caja resbalaba con su peso: era falso. En 0,87 s levanta el pie derecho hacia atrás y entre 0,9 y 1,3 s la pierna empuja la caja, que se levanta del piso.
- **Causa:** en la foto la caja está AL LADO y detrás de la pierna, no bajo la cadera: no podía sentarse en ella. Y el prompt pedía «one short clumsy step» sin decir que los pies quedan plantados hasta que la caja cae.
- **Arreglo gratis:** `sin-patada.mp4` (1,67 s): cuadros 5-20 + 41-64 acercados 1,33; el sonido de la caída va bajo el corte. Ya no se ve la patada, pero tampoco el resbalón.
- **Si se rehace (0,565):** foto con la cadera justo ENCIMA de la caja, vista de lado, los dos pies plantados delante y sin tocarla; prompt en orden causa -> efecto: apoya el peso, la caja se ladea hacia atrás, y solo entonces mueve los pies.
