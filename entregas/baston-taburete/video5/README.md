# Video 5 «La caja» en 3D (27 dic 2026)
`la-caja-3d.mp4`: 11,5 s, 6 escenas, textos y «Bonito» (no va al repo). **Falta el si de Sanmi; nada generado en Muse, 0 creditos.**
Rehacer: escenas en `../movimiento-real/desde-video/` (`grab84.js 101|102|84|c85|105|106`), luego `montar.py`.
- **101 caja:** cuerpo con movimiento real de sentarse; la caja (3,5 kg) la mueve solo ese cuerpo en MuJoCo (`caja101.py -.33 .4 .05 0`): resbala, se traba en una junta de 1,5 cm y se voltea. El cuerpo no se simula: su reaccion (0,2 s) esta animada.
- **102 hija voltea, 105 palma, 106 risa:** movimiento animado, no sacado de video real.
- **Salto del brazo que vio Sanmi (seg. 1,96):** 59 grados en un cuadro, porque sostener y soltar usaban dos reglas distintas de codo. Arreglado; el codo izquierdo tenia otro mas chico (2,3).
