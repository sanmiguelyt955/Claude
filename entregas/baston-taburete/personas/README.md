# Personas 3D de Nitorelo (25 dic 2026)
Creadas por nosotros con [parametric-human](https://github.com/bdamokos/parametric-human) (codigo MIT, cuerpos CC0). `avatares.json` tiene la receta de cada persona: mama 72, papa 75, hija 46, hijo 48. Cambiando `age`, `morphs`, `face`, `asymmetry.seed`, `skinHex`, `hair` y `wardrobe` sale otra persona.

## Rehacer desde cero
1. Clonar el repo (commit ed4d12b) en `repo/` y correr `npm ci --ignore-scripts`.
2. Bajar MPFB 2.0.18 de extensions.blender.org a `ext/user_default/mpfb` y los materiales CC0 de MakeHuman a `assets/`.
3. Con `bpy` 5.3.1 y las variables `BLENDER_USER_EXTENSIONS`, `_CONFIG` y `_SCRIPTS` apuntando a esta carpeta: `python run_build.py female build standard $PWD/assets` (y `male`). Unos 30 s cada uno. Los cuerpos pesan 39 MB cada uno y no se suben.
4. `node foto.js` dibuja la familia. `node mover.js Mama 0 204 1 salida` graba caminar y sentarse.

Los scripts sirven los archivos desde su propia carpeta: `repo/`, `build/` y ellos deben estar juntos.

## Fallos vistos en la primera prueba (18 + 18 cuadros de 204 revisados)
- Al estar de pie, el mango del baston le atraviesa el cuerpo: falta que lo rodee con las piernas antes de sentarse.
- Sentada, la manga hace un bulto raro detras del hombro.
- Solo camina y se sienta. Faltan: abrir el baston, casi perder el equilibrio y el fondo.
