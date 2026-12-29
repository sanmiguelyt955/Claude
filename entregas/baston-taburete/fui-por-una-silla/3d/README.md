# Boceto 3D de «Fui por una silla» (29 dic 2026, gratis). Para que Sanmi lo apruebe; NO se le da a Muse
Rehacer: en la carpeta de `../../movimiento-real/desde-video/` (con `repo/`, `build/`, `hdri/red_wall.hdr` y `grab84.html`), `python3 armar_silla.py` y `bash full_silla.sh 201:0:30 202:0:48 203:0:54 204:0:20 205:0:34 206:0:45 207:0:34 208:0:39`. Despues `montar.py <cuadros> <cancion> <salida> <temporal>`.
Escenas: 201 espera, 202 hija con silla, 203 abre y apoya, 204 la hija sigue en camino, 205 se sienta, 206 llega, 207 avanza la fila, 208 otra vez sentada. 11,9 s, 8 planos, cortes al compas.
Cancion: Bamboleo, Gipsy Kings (SoundCloud de Nonesuch, su sello). Desde 47,03 s; el estribillo (51,2) cae cuando el baston termina de abrirse (4,1 s del video).
**Movimiento:** abrir y sentarse, de personas reales grabadas; caminar, con el calculador de pasos de parametric-human; expresiones y silla, animadas. Sin simulacion de fisica.
**Medido (abrir y sentarse):** codos de 33 grados o mas; baston a 2,1 cm o mas del cuerpo al abrir y 4,3 al sentarse; patas a 0 cm del piso.
**Ritmo:** accion 11 (meta 16), rato quieto 1,2 s (meta 1). Se queda corto a proposito: subirlo pedia gestos sin logica.
**Fallos conocidos:** la mano llega a 1,07 m/s al apoyar el baston (a su edad, 0,8); entre apoyarlo delante y sentarse hay un corte que esconde como se coloca de espaldas al asiento; la fila casi no se ve en los planos 206-208; la peaton del 204 no entra en cuadro.
**Truco nuevo:** el gesto de abrir estaba ajustado al papa; en una persona mas baja el brazo se estiraba y saltaba 11 cm. Se busco otra posicion del baston con `J='[{...}]' node silla.js 203 0 1 1 x`.
