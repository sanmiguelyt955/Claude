# Movimiento de un video real pasado al 3D, manos incluidas (27 dic 2026)
**Estado: a Sanmi le gustó («quedó bien el 3D») salvo el brazo derecho; corregido en la v2 y aprobado, igual que los brazos y sentarse.** Video: `abrir-apoyar-sentarse.mp4` Gratis, sin créditos.

**Video de origen:** demostración «How To Use» de Ta-Da Chair Series 2 (step2gold.com), un bastón-taburete de tres patas de otro fabricante. Persona real, cuerpo entero, cámara fija, 1,5 s. El video NO se sube ni se publica: solo se toman las posiciones.

**Orden:** `pose.py` (MediaPipe: cuerpo y manos) → `limpia.py` (filtro de 4,5 Hz) → `expo.py` (pasa a metros, apertura suavizada) → `grab84.html` + `grab84.js` (persona 3D) → `m84.py` (mide).
Render: `X="&f=215&st=1&z=.36&up=.085&w=.65&s=.6&u0=.085&w0=.52" node grab84.js 84 0 48 1 salida`

**Qué es real y qué es calculado**
- Real: recorrido, dirección y ritmo de las dos manos, balanceo del tronco. Va 1,35 veces más lento por la edad (la persona del video es joven).
- Calculado: largo de los huesos (la profundidad sale de ahí), cierre de los dedos, cabeza mirando el bastón y sitio exacto del bastón. El nuestro es más largo: las manos quedan más separadas que en el video.

**Medido (48 cuadros):** codos 35-92°; muñeca a mango 9,2 cm y a tubo 9,5 cm, constantes; temblor 0,2-0,3 mm; bastón a 4 cm o más del cuerpo; velocidad máxima de mano 0,42 m/s.

**Defecto conocido:** en los primeros cuadros la mano queda a la altura de la barbilla.

**Fallos del camino:** con todos los números bien, el codo subía sobre el hombro y la mano se volteaba. Solo se vio mirando las imágenes.

**v2, codo que se metía hacia adentro (lo vio Sanmi):** entre 0,5 y 1,1 s el codo derecho entraba 8 cm y volvía; en la persona real se mueve menos de 1 cm. El calculador movía el codo para no girar la muñeca. Arreglo: `elbowFixed:true` en ese brazo (en el izquierdo empeora: no usarlo). Ahora recorre 2,5 cm de lado. **Medir siempre el recorrido del codo contra el real** con `br.py` (`T=brazo.json node grab84.js ...` y luego `br.py brazo.json`): el ángulo del codo y el temblor salían bien y no lo detectaron.

## Brazos con proporción real (27 dic 2026, lo vio Sanmi: mucho bíceps y poco antebrazo)
La base de `parametric-human` trae antebrazos delgados en los 4 personajes: de 2,3 a 3 desviaciones por debajo de ANSUR II (4.082 hombres y las mujeres del mismo estudio; son militares de EE. UU., casi todos jóvenes). Papá: brazo 30,7 cm, antebrazo 25,5; con ese brazo lo normal es 28,3.
**Arreglo, en todas las personas:** `proportions:{upperarm:{girth:1},forearm:{girth:1.11}}` (idea de Sanmi: conservar el bíceps, no adelgazarlo). El largo ya era correcto. Efecto secundario: la muñeca engorda (unos 19 cm contra 17). Se mide con `prop.py` y `measure84.mjs`.

## Sentarse (`grab84.js 85 0 60 1 salida`)
Mismo video de origen, 18,3-19,9 s. Real: ritmo de bajada, apertura de piernas, balanceo. Calculado: inclinación extra del tronco por la edad (hasta 36°), mano al muslo, cabeza. 1,55 veces más lento.
Medido (60 cuadros): baja en 1,3 s; pies sin deslizar; mano fija en el mango (9,9 cm); codos de 43° o más; mano derecha con 2 mm de temblor como máximo.


## Bastón que atravesaba la pierna (27 dic 2026, lo vio Sanmi)
En sentarse, el tubo del mango entraba 5,4 cm en el muslo. No se midió porque `libre()` solo estaba en el clip de abrir. Arreglo: bastón recto entre las piernas (`ry` 0) y rodillas más abiertas (`an` .25, `ab` .35): 6,1 cm de holgura mínima. **En todo clip nuevo: medir cada tubo contra cada muslo y pantorrilla.**

## Apoyar el bastón (`grab84.js 84 0 92 1 salida`, misma toma que abrir)
Ritmo de la mano y del tronco: hombre real de Ta-Da Series 1, 10,2-11,5 s. Calculado: giro del bastón hasta quedar sobre sus tres patas y bajada de la otra mano. Medido (92 cuadros): mano 0,72 m/s como máximo, holgura 2,2 cm o más, patas a 0 cm del piso al final, sin atravesarlo.
Fallo corregido: al dibujar por tandas, cada una calculaba su propio arranque y la mano saltaba. Ahora el arranque se fija siempre en T1.
