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

## Clip 1 en 3D, v3: manos en la caja y nadie congelado (27 dic 2026)
Pedido de Sanmi: las manos flotaban y al final parecian robots. Carpeta `clip-caja-v2/` (`3d.mp4`, `foto.txt`, `prompt.txt`). **Falta su si; 0 creditos.**
- **Papa:** entra ya sentandose, mano derecha en el borde de la caja, la izquierda llega a 0,3-0,45 s, carga en los brazos, la caja cede a 0,61 s y cae mientras el reacciona (0,78 s) y se agarra los muslos. Sigue apoyado, respirando.
- **Hija:** cabeza, tronco, cadera, un paso y la mano. El papa del fondo usa el balanceo grabado de un hombre de 66-75 (CeTI-Age-Kinematics, CC BY 4.0).
- **Medido:** palma a 1-3 cm de la caja; codos 27 grados o mas; presion -7 a +7 cm (vale -7 a +18; un cuadro justo en el limite a 0,79 s, al perder el apoyo); hija fuera 4 cuadros durante el paso, normal en un paso. Sin saltos. Fuerza de manos 185 N.
- **Que es simulado:** caja, ladrillo, empuje de manos y cadera (`manos101.py "zf=-.235,hz_=-.262,j=.123,bk=.06,w=.04,t0=.42,izq=.44,um=4"`). El cuerpo es animado y corregido con equilibrio (`resuelve_manos.py`).
- **Ladrillo de canto** (10 cm de alto): la caja queda mas alta y se entiende que ceda.
- **Descartado:** caja mas cerca. La cadera la sujetaba y caia sola medio segundo despues.
- **Flojo:** el ultimo segundo del papa es casi quieto y no llega a mirar la caja; en el montaje se corta hacia 1,9 s. Las manos van a 2 m/s en el susto, mas que el limite de 0,8 m/s de la tabla (que es para gestos tranquilos).

## Clip 1 v2 en Muse (27 dic 2026): 0,565 creditos (foto 0,085 + clip 0,48). Video 5: 1,13 de 1,8
Archivos en `clip-caja-v2/`: `clip.mp4` (original) y `clip-listo.mp4` (3,3 s: sin el tramo quieto 1,92-2,58, con nitidez y grano leve).
- **Bien:** siguio el 3D casi cuadro por cuadro: manos al borde, caja que cede y rueda bajo el empuje, susto con ojos abiertos, manos a los muslos, hija que gira y da un paso. La caja ya no reaparece parada. Nadie mira a la camara.
- **Fallos:** piel algo lisa por culpa mia (suavice la foto con nlmeans antes de subirla: NO repetir; suavizar solo la pared con mascara). La caja queda a la derecha del papa en el plano 1 y a la izquierda en el 2. El papa del fondo apenas se mueve.
- Sonido: dos golpes de la caja hacia 1,1 y 1,4-1,6 s.

- **Sanmi prefiere el clip anterior** (`clip-caja/`): este se ve 3D. Medido: Muse calco la animacion (3 % de diferencia). Ver `docs/kits/2026-12-27-3d-ultrarealista-o-no-para-muse.md`.

## Clip 1 v3 en Muse con figuras simples (27 dic 2026): 0,48 creditos. Video 5: 1,61 de 1,8
`clip-caja-v3/`: `guia-simple.mp4` (capsulas, 7 s en dibujarse con `desde-video/caps.js`), `prompt.txt` sin palabras de 3D, `foto.png` (original volteada, sin suavizar), `clip.mp4` y `clip-listo.mp4` (3,4 s).
- **Medido:** 11,2 % de diferencia con el 3D de personas y velocidades 0,10 (la v2: 3,1 % y 0,91). Se movio por su cuenta.
- **Mejor:** piel, ropa y gestos reales; el papa da un paso para equilibrarse; la hija gira y camina; la caja queda del mismo lado en los dos planos.
- **Fallos corregidos gratis:** la hija miraba ~0,5 s fuera de su papa (cuadros 71-83 quitados, con acercamiento 1,25 para tapar el corte). Salio mudo porque la guia llevaba una pista de silencio (NO repetir): sonido tomado de la v2.
- **Quedan:** el papa solo toca la caja, no llega a sentarse; la caja caida no tiene la misma posicion en los dos planos.

- **Sanmi rechazo la v3** («Esta muy feo»). Metodo nuevo propuesto: `docs/kits/2026-12-27-como-lo-hacen-los-que-salen-reales.md`.
