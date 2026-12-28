# «Tres lugares» (idea A, 28 dic 2026)
Prueba: mas movimiento. Camara en mano suave, aprobada por Sanmi SOLO para este video. Un clip = una accion, tres personas.
| Clip | Lugar | Accion | Foto |
|---|---|---|---|
| 1/3 | parada, llega el autobus | se abre y se apoya | `1.png`: CORREGIR, el baston ya sale casi abierto y no se veria la apertura |
| 2/3 | mercado | se sienta | `2.png`: bien (tres patas, un mango, mango delante) |
| 3/3 | farmacia | se levanta sin ayuda y avanza | `3.png`: bien |
Contesta la duda «cuesta levantarse». Texto solo al final: «Su baston es su asiento / Enlace en mi perfil».
Gastado: 0,255. Falta: rehacer foto 1 (0,085) y 3 clips (1,44). Total previsto 1,78; tope 1,8.

## 28 dic, foto 1 rehecha
Aprobada por Sanmi y hecha por 0,085: `1b.png` (baston cerrado). Sustituye a `1.png`. Gastado: 0,34. Los 3 clips (1,44) esperan su si.

## 28 dic, clips generados (1,44; total del video 1,78 de 1,8)
| Clip | Veredicto | Detalle (hojas completas, 1 de cada 2 cuadros, y ampliaciones) |
|---|---|---|
| 1/3 parada | BIEN | abre en ~1,6 s con la mano que jala la tela, apoya a los 2,6 s; tres patas, un mango; el autobus carga gente |
| 2/3 mercado | BIEN, el mas real | se sienta, sube el tronco, una mano y luego la otra al mango; gente cruzando |
| 3/3 farmacia | FALLA desde ~2,1 s | el mango se separa del taburete y queda como otro baston; la cabeza se sale por arriba de 1,6 a 2,8 s. Sirve de 0 a 1,55 s |

**Causa (error de Claude en el prompt):** pidio «de pie, espalda recta, las dos manos en el mango». Abierto, el mango esta a 69 cm: una persona de 1,60 m erguida no llega sin agacharse.
**Para repetir (CORREGIDO: nadie carga su peso en el mango, puede volcar):** se levanta con las piernas, manos en los muslos; el mango no sube nunca de medio muslo; el baston se queda quieto detras. Foto mas abierta, con sitio arriba para la cabeza de pie. Costo: 0,48 (o 0,565 con foto nueva): pasa el tope, pedir su si.

## 28 dic, repeticion del clip 3 (aprobada: 0,565; total 2,345)
- Foto nueva `3b.png` (0,085): salio con un tubo de mas sobre el mango; borrado a mano y encuadre recortado.
- Clip `3b`, tarea task_01MAZH0J8SWR8Q7Q4DYVY1FM31 (0,48). **Error de Claude:** se lanzo pidiendo «both hands pressing down on the T handle», antes de releer la regla de seguridad que ya estaba en `personas/pilares-y-musica.md`. Al revisarlo: si se ve que carga su peso en el mango, ese tramo no se publica.
- **Clip 3b recibido y montaje hecho** (`montar.py`, `alejar.py`; antes de montar, regenerar `clip1-alejado.mp4` con `python3 alejar.py clip1.mp4 clip1-alejado.mp4`). Un solo baston, mango unido, cabeza entera. De 0,7 a 1,5 s carga su peso en el mango: NO se usa; entra desde 1,83 s, casi de pie.
- 10,1 s, 5 cortes. Fallos propios corregidos en la revision: texto sobre las caras, cabeza cortada en un acercamiento, estirado visible arriba y zapatos cortados al final.
- Pendiente: no enseña el momento completo de levantarse. Si algun dia se repite: manos en los muslos.
- Critico: PUBLICAR. Punto debil: son tres personas distintas y el final es tranquilo.
