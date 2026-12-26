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
Limites: movimiento de perfil (no cae de lado), los brazos no chocan con la caja, fuerza muscular estimada. 

## Los otros 8 clips con fisica real (26 dic 2026)
`fisica81/`: `gente.py` (persona: masas de de Leva, musculos con tope, pies, manos), `sentar.py 3|83|93`, `abrir.py 2|82|92`, `silla.py`, `carrito.py`. Cada uno tarda unos segundos y crea `trayNN.json`; `escenas.html?c=NN` solo lo dibuja (`G`: 4.71 en 1-3, 0 en 8x, 2.9 en 91-92, 3.2 en 93).
- **Sentarse:** la tela es un muelle (11.000 N/m) que lo recibe y se hunde; el tronco se adelanta para que el peso no salga de los pies.
- **Abrir:** el baston gira por la fuerza de la mano contra el roce y la tela; cada mano recibe el tiron de vuelta.
- **Silla:** cuerpo suelto de 3,2 kg sobre sus patas; se va sola al soltarla y la mano la alcanza 0,7 s despues, a 28 grados.
- **Carrito:** 9 kg; un tope lo retiene hasta 30 N y luego rueda 24 cm.
- **Comprobacion:** `medir.js` + `anal.py` (manos y codos) y el centro de presion en la suela, que imprime cada script.
**Limites:** pies fijos (no hay pasos); quien acompaña no se simula; abrir las piernas a los lados del baston se hace al dibujar; la fuerza maxima de los musculos es una estimacion.
