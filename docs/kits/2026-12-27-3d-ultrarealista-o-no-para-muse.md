# ¿3D ultrarrealista para Muse? No: es el movimiento lo que se copia (27 dic 2026)
Sanmi prefirio el clip anterior de la caja: en el nuevo «todavia hay rastro de modelado 3D y movimientos 3D».

## Medido (MediaPipe, 46 cuadros del plano 1; `desde-video/cuanto_copio_muse.py`)
| Clip | Diferencia de postura con su 3D | Desfase | Parecido de velocidades |
|---|---|---|---|
| Anterior (gusto mas) | 13 % sin alinear, 9 % alineado | 8 cuadros | -0,07 (ninguno) |
| Nuevo (se ve 3D) | 3,1 % | 0 | 0,91 (casi calcado) |
En el nuevo Muse calco la animacion; en el anterior puso su propio movimiento. Son solo dos clips: indicio fuerte, no prueba.

## Guia oficial de Meta para Muse Video 2 (leida: dev.meta.ai/docs/skills/muse-video-2-guide.md)
- **§7, 3D a video.** Figuras articuladas SOLO si importa el movimiento exacto del cuerpo. Si importan camara, posiciones y tiempos: **formas simples (cajas, capsulas), un color por persona**. Si solo importa la camara: el lugar vacio.
- Cada plano, unos 3 s o mas (los cortes rapidos se saltan). Previo de 10 s como mucho.
- No narrar camara ni tiempos; gastar las palabras en aspecto, expresion y sonido. Si prompt y 3D se contradicen, suele ganar el prompt.
- **§3:** evitar «Blender», «render», «mannequin», «placeholder»: hacen aparecer maniquies (lo dice de las imagenes de composicion). Nuestros prompts decian «3D rehearsal», «3D figures», «smooth plastic faces»: posible segunda causa, sin probar.
- Primero convertir la composicion en foto realista y usar esa foto. Se pueden dar fotos de inicio, de en medio (con su segundo) y final.
- §6: para copiar un movimiento de verdad, video bien encuadrado, cuerpo entero, prompt corto y varias tomas.

## 3D ultrarrealista: existe, pero no lo arregla
- MetaHuman (Unreal): gratis por debajo de 1 M USD al año; solo se crea en Unreal 5.6 o posterior. Necesita una computadora con buena grafica: el contenedor no tiene. `charbaby` (MIT) tambien pide GPU. Sin probar ninguno.
- Mejora la piel, no el movimiento; y la piel ya la pone la foto.

## Metodo nuevo a probar
1. Capsulas de colores para camara, posiciones y tiempos (y la caja y el ladrillo con su fisica). 2. Fotos realistas de los momentos clave. 3. El prompt cuenta la accion como una persona, sin palabras de 3D. 4. Si hace falta un movimiento exacto: video de una persona real, no animacion.

## Probado el mismo dia: Sanmi lo RECHAZO («Esta muy feo»)
Ver `2026-12-27-como-lo-hacen-los-que-salen-reales.md`. Lo que sigue es la medicion, no una aprobacion.
Con capsulas y prompt sin palabras de 3D, el clip 1 v3 se ve grabado: 11,2 % de diferencia con el 3D y velocidades 0,10. Cambiaron dos cosas a la vez (guia y prompt): no se sabe cual peso mas.
La guia NO debe llevar pista de audio en silencio: Muse la copio y el clip salio mudo.

## Humanos ultrarrealistas que se abren en Three.js
| Opcion | Que hace | Rapidez | Licencia | Estado |
|---|---|---|---|---|
| **LHM++** (aigc3d/LHM-plusplus) | Persona real y animable desde una o varias fotos; exporta PLY de gaussianas | ~1-2 s con GPU de 8 GB o mas (segun sus autores) | Apache-2.0; usar la version SMPLX-FREE (SMPL-X tiene licencia aparte) | Sin probar: espacio gratuito pide cuenta (cuota 0 sin iniciar sesion) y el conector de HF tiene apagado ejecutar espacios |
| MetaHuman + `metahuman-to-glb` | Pasa un MetaHuman a GLB (~40 MB) para Three.js | rapido al ver, lento al crear: pide Unreal | codigo MIT; MetaHuman, licencia de Unreal | Su demo publica no cargo (404) |
| charbaby | Persona desde fotos de referencia | GPU NVIDIA; con CPU, lento | MIT, mallas CC0 | Sus autores avisan de defectos en el pelo |
Con los tres, Muse seguiria copiando el movimiento que le demos.
