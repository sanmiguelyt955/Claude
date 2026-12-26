# Videos 8 y 9 del chat (11 y 12 del repo): solo 3D, 26 dic 2026
- `escenas.html?c=81..83|91..93` + `escenas.js`: `G=0|2.9|3.2 node escenas.js <escena> <desde> <hasta> 1 <carpeta>` a 24 fps (G: 0 en el 8; 2,9 en 91 y 92; 3,2 en 93). Necesita `repo/`, `build/`, `hdri/` y `avatares.json`.
- Fondos de uso libre (CC0) de Poly Haven: `red_wall` y `palermo_park`, 4K.
- `montar.py <8|9> clip1 clip2 clip3 <temporal> <salida> <cancion> --3d` (sin `--3d` sirve para los clips de Muse).
- 576 cuadros con 4 procesos: unos 6 min.
- Canciones (no van al repo): «Bonito», https://soundcloud.com/jarabedepalo/bonito · «Caminando por la vida», https://soundcloud.com/melendi-official/caminando-por-la-vida
- Fallos conocidos del 3D: la mano aprieta el asiento con la palma abierta; se agachan mucho al abrir; brazos algo rigidos. El prompt pide movimiento natural.

## Clip 81 con fisica real (26 dic 2026)
`fisica81/opt2.py`: `MU=.3 MC=2.5 python opt2.py 215 -.33` (4 nucleos, unos 4 min) busca la recuperacion; `exporta.py <tray> 1.25` crea `tray81.json`; `escenas.html?c=81` solo lo dibuja. Rutas del contenedor: ajustar.
Medido: codo 972 -> 70 grados/s; mano 2,02 -> 1,17 m/s; caja volcada 90 grados y 27 cm atras, solo por el empujon de la cadera.
Limites: movimiento de perfil (no cae de lado), los brazos no chocan con la caja, fuerza muscular estimada. Los otros 8 clips siguen siendo los viejos.
