# Movimiento de un video real pasado al 3D, manos incluidas (27 dic 2026)
**Estado: prueba entregada a Sanmi, falta su opinión.** Gratis, sin créditos.

**Video de origen:** demostración «How To Use» de Ta-Da Chair Series 2 (step2gold.com), un bastón-taburete de tres patas de otro fabricante. Persona real, cuerpo entero, cámara fija, 1,5 s. El video NO se sube ni se publica: solo se toman las posiciones.

**Orden:** `pose.py` (MediaPipe: cuerpo y manos) → `limpia.py` (filtro de 4,5 Hz) → `expo.py` (pasa a metros, apertura suavizada) → `grab84.html` + `grab84.js` (persona 3D) → `m84.py` (mide).
Render: `X="&f=215&st=1&z=.36&up=.085&w=.65&s=.6&u0=.085&w0=.52" node grab84.js 84 0 48 1 salida`

**Qué es real y qué es calculado**
- Real: recorrido, dirección y ritmo de las dos manos, balanceo del tronco. Va 1,35 veces más lento por la edad (la persona del video es joven).
- Calculado: largo de los huesos (la profundidad sale de ahí), cierre de los dedos, cabeza mirando el bastón y sitio exacto del bastón. El nuestro es más largo: las manos quedan más separadas que en el video.

**Medido (48 cuadros):** codos 31-92°; muñeca a mango 9,2 cm y a tubo 9,5 cm, constantes; temblor 0,2-0,3 mm; bastón a 4 cm o más del cuerpo; velocidad máxima de mano 0,42 m/s.

**Defecto conocido:** en los primeros cuadros la mano queda a la altura de la barbilla.

**Fallos del camino:** con todos los números bien, el codo subía sobre el hombro y la mano se volteaba. Solo se vio mirando las imágenes.
