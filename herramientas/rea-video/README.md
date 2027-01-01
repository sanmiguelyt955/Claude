# rea-video: como se usa aqui (probado el 1 ene 2027)
1. `bash instalar.sh <carpeta>` (se pierde al cerrar la sesion; tarda ~2 min). Sin Gemini.
2. `rea-video --lang en decompose V.mp4 -o out --no-vlm --ocr-lang en --no-asr --no-stems` (30-60 s por reel).
3. **Obligatorio:** `rea-video sight --by claude --pictures` y `rea-video review out --by claude`; mirar los cuadros, llenar `review_answers.json` y `rea-video apply-review out --by claude`. Sin esto el plan de recreacion sale vacio.
4. Leer `out/video/remake.md` (textos por plano) y adaptarlos a Muse: los escribe para MiniMax H3.
## ¿Acierta? Prueba con videos de origen conocido
| Origen real | Planos bien | Que dijo |
|---|---|---|
| IA (3 nuestros, Muse) | 8 de 11 | 3 los llamo filmados |
| 3D (boceto en Three.js) | 0 de 8 | todo «IA» |
| Filmado (4 grabaciones de laboratorio, recomprimidas) | 0 de 4 | 3 «3D», 1 «IA» |
Total 8 de 23, sin modelo de vision. **Tiende a decir «IA»:** su «84 % es IA» en los reels no prueba nada solo. Muestra pequeña. Sus autores dan 88,6 % en videos recomprimidos.
**Si sirve para:** cortes, duracion de planos, textos con tiempos, BPM y el plan para rehacer. **El origen se decide mirando:** ropa que cambia entre planos, letras deformes, objetos que se funden.
Fichas de los 96 reels: `docs/kits/2027-01-01-fichas-96-reels-como-estan-hechos.md`.
