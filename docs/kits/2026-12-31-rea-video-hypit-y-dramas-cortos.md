# rea-video, hypit y como enganchan los dramas cortos (31 dic 2026). Guia GENERAL
**Que se vio (ampliado el 1 ene 2027):** las 444 hojas de los 5 videos nuevos en tamaño compacto (tutorial 46, reels 8, DramaWave 182, DramaBox 208) y su voz; 96 de los 97 reels que Sanmi ha mandado, 12 cuadros de cada uno, medidos con rea-video y medir_ritmo. Uno (DhbMFn8yTT7) no se deja bajar. Codigo de rea-video revisado antes de instalarlo (commit 52d2e0a): solo usa la red para bajar modelos; aislado, sin Gemini. hypit: solo documentacion.
## Repos
| | rea-video (JuneYaooo) | hypit (hypit-ai) |
|---|---|---|
| Para que | DESARMA un video: dice como se hizo cada plano y como rehacerlo | FABRICA versiones de un video cambiando partes |
| Da | planos, camara, luz, textos con tiempos, BPM, efectos, plan para rehacer; informe + VIDEO.md | flujo editable: clips, subtitulos, B-roll, musica |
| Fuerte en | saber si es filmado, IA, 3D o codigo | muchas variantes; gente hablando, rankings, entrevistas |
| Debil en | videos recomprimidos de redes: 88,6 % sin modelo de vision (cifra suya) | se ancla a palabras: encaja poco con videos sin voz |
| Costo | gratis; no hace falta Gemini | programa gratis, modelos aparte |
| Licencia | Apache 2.0 | Apache modificada: uso propio comercial si; no revender ni dar como servicio |
## Tutorial
- Clip IA de 15 s copiado con rea-video + Higgsfield (Seedance 2.5): unos 320 creditos. rea-video dijo «camara fija» y estaba mal: se corrigio mirando los cuadros. No da las fotos de los personajes.
- Short 3D de 65 s rehecho solo con codigo (Three.js + Remotion): 1 h 17 min, 0 creditos de video.
- Leccion: primero saber COMO se hizo; eso decide el camino (IA, codigo o camara).
## Los 2 reels (parecen IA; no comprobado)
- Juego proyectado, 12 s, cortes en 1,0/3,6/5,4/7,3/9,3: «Day 1 / 20 / 40 / Results». Una cuenta que obliga a ver el final. Su promesa (bajar de peso en 40 dias) no se copia.
- Chaleco con bolsa de aire, 10 s, cortes en 2,2/4,5/7,5: susto en el segundo 0, el producto reacciona antes de 1 s, ella se rie, explica como se pone, segundo susto mayor. Texto «Wait for her reaction».
- En los dos el producto CAUSA lo sorprendente y se ve funcionando.
## Dramas: lo visto
1. Empiezan en pleno conflicto: «Lastima que sea mi ex» (0:01); voto para expulsarlo (0:02).
2. Injusticia clara: humillan a alguien bueno.
3. Quien mira sabe algo que el personaje no sabe (ella no sabe que la niña es su sobrina; el si sabe que hay en la caja).
4. Objeto misterioso que se cierra y se abre despues (caja fuerte 0:18, se abre pasado el minuto 5).
5. Poder oculto y vuelta: los que lo echaron vuelven a pedirle comida (2:30).
6. Cada respuesta abre otra pregunta, y cortan en la mas grande.
7. Caras muy de cerca. Cortes: DramaWave uno cada ~3 s; DramaBox uno cada ~6 s. Engancha la pregunta, no solo el corte.
8. El de DramaBox deja un cuadro congelado de 19:14 a 24:45: relleno, no se copia.
**Supuesto:** que eso sea lo que retiene. No se midio retencion ni ventas.
## Como se pasa a un video de 12 s
injusticia o rechazo que se ve (0-2 s) -> algo que el publico sabe y el personaje no -> el producto da la vuelta (antes del segundo 4-5) -> quien dudaba ahora lo quiere -> cortar ahi. El «malo» es la situacion o la duda, no una persona.

# Los 96 reels de Sanmi: que formulas repiten (1 ene 2027)
**Corregido despues de mirar los 680 planos:** 35 / 28 / 12 / 6 / 2 / 13. Ficha de cada uno: `2027-01-01-fichas-96-reels-como-estan-hechos.md`. El «84 % IA» de rea-video no vale como prueba: fallo el control (8 de 23).
Clasificados a ojo por Claude; los numeros, con las herramientas. Son los que Sanmi eligio, no una muestra al azar: dicen que se usa, no que venda.
| Formula | Cuantos | Ejemplo |
|---|---|---|
| **«The problem / Vs / The solution»** (o concepto, idea, 2015 contra 2026) | 33 | GramStep DhbFxzfpg24, silla DfNkZayyote |
| **Llamar a un grupo** («Every sports mom needs this», «Don't show this to a...», «Send this to...») | 26 | DhCg94Chs2z |
| **El regalo perfecto / la mejor compra** | 11 | DhbHKFAtUBc |
| **Alguien se burla o duda, y el producto lo calla** | 6 | «My brother-in-law laughed» DhbwJKNAf2c; «Stop buying stupid stuff, you're 54» Df-s_1EuC3n |
| Otras | 20 | reaccion, POV, mascota |
## Medidas (mediana de los 96)
13,9 s · 7 planos · primer plano 3,2 s · los demas ~1,8 s · velocidad 15 · pico 47 · camara casi quieta (1,7) · 6 son un solo plano. Musica en casi todos; 48 de 95 piden comentar una palabra (texto leido por la maquina, puede faltar alguno).
- rea-video cree que el 84 % de los 672 planos son IA. **Sin confirmar:** sin modelo de vision su confianza es limitada, y Claude solo miro 12 cuadros por reel.
- **Corrige lo anterior:** no se mueven siempre mas que los nuestros. Lo que tienen es UN golpe fuerte y claro.
## Como se hacen (deduccion)
Un clip corto por plano, cada uno desde su foto; distinta gente y lugar entre planos sin problema; una sola accion por clip; el arreglo casero ridiculo primero; caja del producto en el «Vs»; texto arriba de 2 a 5 palabras que cambia con cada parte.
## Con quien competimos mas de cerca
Df-s_1EuC3n (asiento que se lleva puesto, hombre de 54), DfhhiXJOzsY (baston-asiento), De-jTWbMigs (ayuda para caminar), GramStep. Mirarlos antes de cada guion del baston; la psicologia va en su carpeta.
## Nuestros datos
En la tanda del 28 dic, los de mas visitas fueron regalo (38.726), idea contra producto (12.735) y autobus (9.144) a ~22 h. Coincide con estas formulas; con 9 videos no es prueba.
## Error de Claude y como no repetirlo
`medir_ritmo.py` pide PRIMERO el json de salida y luego los videos; al reves, escribe encima del video.
