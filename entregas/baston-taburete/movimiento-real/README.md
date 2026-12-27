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

## 26 dic, codo corregido: **RECHAZADO por Sanmi, no usar**
`3d-81`, `3d-82`, `3d-72` y `tres-3d-codo-corregido.mp4` no sirven como referencia. Fallos comprobados:
1. **La mano izquierda agarra aire en todo el clip (82 y 72).** El tubo mide 62 cm desde el piso y el codigo la deja buscar agarre hasta 86: agarraba a 67-85, o sea 5-23 cm mas alla de la punta. Se midio el codo, pero no si la mano tocaba algo.
2. El baston se acerco al cuerpo: las patas bajan junto a los zapatos (5-6 cm del centro del pie) y las manos quedan pegadas al vientre, con las muñecas dobladas.
3. Al terminar se quedan agachados ~0,7 s sin hacer nada y sueltan con las dos palmas abiertas al aire.
4. La cabeza da un tiron al enderezarse (3,1 s en el 82).
5. `81`: el señor queda en cuclillas casi quieto mas de 1 s antes de que la caja se vuelque; no reacciona cuando se va.
Causa de fondo: el cuerpo es grabado, pero esa persona no abria un baston; las manos se pegaron encima con formulas. **Antes de entregar otro:** medir distancia mano-tubo (limite real 0,62) y mirar todos los cuadros en grande.

### Dos fallos mas, vistos por Sanmi (27 dic)
6. **La caja del `81` se mueve sola.** De 1,25 a 2,12 s gira 90 grados y se corre unos 24 cm mientras la cadera solo se mueve 1 cm. `tray81.json` salio de una simulacion en la que OTRO cuerpo la empujaba; despues se cambio el cuerpo por el grabado y se dejo la misma trayectoria, movida en el tiempo (`TC`). El empuje ya no existe.
7. **Tiemblan brazos y manos** (`82` y `72`): la mano izquierda se desvia 3,6-3,9 mm de media y cambia de sentido 6 veces; la cabeza salta hasta 32 mm a 3,1 s. En el `81`, 1 mm y sin cambios de sentido. Las correcciones de `grab.html` (`acerca`, `brazo` y el agarre cada 1 cm) avanzan a escalones y se deciden cuadro por cuadro, sin mirar el anterior.
**Reglas:** cuerpo y objeto se calculan JUNTOS; si cambia uno, se rehace el otro. Toda correccion, continua en el tiempo. Medir temblor y empuje antes de entregar.
