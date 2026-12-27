# Video 5 «La caja» en 3D (27 dic 2026)
`la-caja-3d.mp4`: 11,5 s, 6 escenas, textos y «Bonito» (no va al repo). **Falta el si de Sanmi; nada generado en Muse, 0 creditos.**
Rehacer: escenas en `../movimiento-real/desde-video/` (`grab84.js 101|102|84|c85|105|106`), luego `montar.py`.
- **101 caja (v2, 27 dic):** Sanmi vio que el papa quedaba sentado en el aire. Medido: su peso llegaba a 39 cm detras de los talones. Ahora toca la caja en 0,63 s, reacciona a ~0,17 s y la inclinacion del tronco se calcula (`resuelve.py`) para que el peso quede siempre sobre los pies (-5 a +9 cm).
  Papa y caja se empujan en los dos sentidos (`caja101.py -.30 .4 .35 .10 250`): fuerza maxima 154 N. **La caja va sobre un ladrillo**: bien plantada en el piso no se voltea. La v1 se volteaba con fuerzas de miles de N, irreales.
- **Equilibrio de las 6 escenas** (`equilibrio.py`): peso sobre los pies, o ya en el asiento. Rodillas del papa 147 N m (limite estimado 190).
- **Limite:** no es una simulacion muscular completa: el movimiento se dibuja y se corrige con las leyes de equilibrio y fuerza. La ropa no tiene fisica.
- **102 hija voltea, 105 palma, 106 risa:** movimiento animado, no sacado de video real.
- **Salto del brazo que vio Sanmi (seg. 1,96):** 59 grados en un cuadro, porque sostener y soltar usaban dos reglas distintas de codo. Arreglado; el codo izquierdo tenia otro mas chico (2,3).

## Clip 1/3 en Muse: la caja y la hija que voltea (27 dic 2026)
Carpeta `clip-caja/`. Gastado: 0,565 (foto 0,085 + clip 0,48). Ojo: 3D sin textos como `@Video1`, foto realista como `@Image1`, modo `referencia`.
- **Salió bien:** aspecto real, camara fija, el papa reacciona y se levanta, la caja cae sola y queda quieta, el ladrillo no se mueve. Siguio las posiciones y el corte del 3D, pero va ~0,2-0,4 s adelantado: el papa ya esta de pie en 1,4 s (en el 3D aun se levanta). Es rapido para ~74 anos; en un susto es discutible.
- **Fallos:** (1) en el plano 2 la caja salia otra vez parada sobre el ladrillo; vino de la foto, que la enseñaba parada. Borrada con `limpiar.py`, sin tocar a las personas. (2) Desde ~3,5 s el papa sube los ojos casi hacia la camara: usar solo 2,0-3,4 s. (3) La caja caida ya no se ve en el plano 2. (4) La pared no es identica entre planos.
- **Leccion:** la foto manda. Lo que cambia de estado durante el clip (caja parada/caida) no debe salir en la foto en el estado viejo si se ve en el plano siguiente.
