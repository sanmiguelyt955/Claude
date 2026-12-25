# Prueba PAS «La fila» (25 dic 2026)
8 s, sin hablar. Problema 0-2: mama cansada en una fila sin asientos, se sienta en un cajon. Agitacion 2-4: el cajon se voltea y su hija la sostiene; no toca el suelo. Solucion 4-8: la hija abre el baston (4-6) y la mama se sienta con el mango delante (6-8).
Objetivo: saber si Muse sigue el video 3D sin copiar su aspecto. Si no funciona, se vuelve a fotos y prompt (decidido por Sanmi).

- `borrador-fila.mp4`: video 3D (`@Video1`). `cuadro-inicio.png`: composicion para la foto. `foto.txt`: prompt de la foto. `prompt.txt`: prompt de Muse, modo `referencia`.
- Textos (en edicion): «¿Tu mamá ya no aguanta las filas?» 0-2 · «Y no hay dónde sentarse» 2-4 · «Es bastón y también asiento» 4-6 · «Comenta BASTÓN» 6-8.
- Costo: foto 0,085 + video 0,96; hasta 0,96 mas si APIMART cobra los segundos del video 3D. Total 1,045 a 2,005.
- Repetir: `python escena_fila.py` y `DIRB=<esta carpeta> TRES=<three 0.180.0> node ../grabar.js <salida>`.

## Resultado (task_01MAQ437EQQEKPXWAVBH7M814G): FUNCIONA
Gastado: 0,085 + 0,96 = 1,045. El video 3D no se cobro. `foto-realista.png`, `prueba-muse.mp4` (720x1280, 24 fps, 8 s, -24,3 LUFS).
Bien: mismos cortes (4,0 y 6,0 s), poses, posiciones y camara que el 3D; sin aspecto de muneco; baston con 3 patas plateadas y un mango, se abre por la union negra; postura correcta; nadie mira a la camara.
Mal: el cajon se queda inclinado bajo la mama (2,3-3,0 s), se endereza y luego cae; una contera roza el tenis de la hija (4,8-5,3 s); la mama termina seria, falta el alivio; volumen bajo.
Para el siguiente: en el 3D, pie de la hija mas lejos (el hueco lateral no se veia desde la camara) y cajon que cae sin nadie encima; pedir una sonrisa pequena al final.
