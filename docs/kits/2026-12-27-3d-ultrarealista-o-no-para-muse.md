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
