# 3D con movimiento humano grabado (26 dic 2026)
Tronco, cadera, piernas y cabeza salen de grabaciones de personas reales; las manos van al baston o a los muslos por cinematica inversa. El cajon conserva la fisica de MuJoCo.
| Clip | Persona grabada | Movimiento de base |
|---|---|---|
| 3d-81 (cajon, 5 s) | hombre de 75 | sentarse y levantarse, frenado a ritmo normal |
| 3d-82 (papa abre) | hombre de 75 | agacharse a la altura de la rodilla |
| 3d-72 (hija abre) | mujer de 22 (no hay de 46) | igual |
| 3d-92 (hijo abre) | hombre de 24 (no hay de 48) | igual |
Orden: `baja.py` -> `hacer.py` (usa `conv.py`, `fk.py`) -> `grab.html` + `grab.js`. Medidas: `medir.py`, `seg.py`, `medidas.json`.
Credito obligatorio (CC BY 4.0): Pogrzeba, L. y otros. *A Full-Body IMU-Based Motion Dataset of Daily Tasks by Older and Younger Adults*. Sci Data 12, 531 (2025). doi 10.6084/m9.figshare.26983645. Movimientos recortados y reajustados en el tiempo.

## 26 dic, codo corregido
`3d-81`, `3d-82` y `3d-72` redibujados: codo minimo 24-36 grados y nunca hacia delante en los 312 cuadros (`codos.py`). `3d-92` y `cuatro-3d-movimiento-real.mp4` son de antes de la correccion; el 92 ya no se usa. En `3d-72`, desde 2,3 s la mano izquierda queda algo separada del tubo: usar solo 0,3-2,1 s.
