# Fisica real para el 3D (deep research, 26 dic 2026)
Pedido de Sanmi: nada de suposiciones; el 3D cumple las leyes de la vida diaria. **[D]** leido en la fuente · **[S]** solo resumen del buscador · **[I]** calculo o decision nuestra.
Base de las leyes: OpenStax, *University Physics* vol. 1 (gratis). Entre parentesis, la seccion.

## 1. Las leyes y la regla que sale de cada una
| Ley | Que dice en la vida diaria | Regla para el 3D |
|---|---|---|
| Caida libre (3.5) [D] | Todo cae igual, pese lo que pese: 9,8 m/s cada segundo | Nada baja a velocidad constante. Cae 5 cm en 0,10 s, 20 cm en 0,20 s, 45 cm en 0,30 s, 1 m en 0,45 s [I] |
| 1.ª de Newton, inercia (5.2) [D] | Lo quieto sigue quieto si nadie lo empuja; lo que se mueve sigue hasta que algo lo frena | **Ningun objeto se mueve sin una causa visible.** Este fue el fallo de la caja |
| 2.ª de Newton (5.3) [D] | Mas masa, mas cuesta moverlo y pararlo | Arrancar y frenar toman tiempo. Una caja de 2,5 kg sale facil; una persona de 71 kg no |
| 3.ª de Newton (5.5) [D] | Si empujo la caja, la caja me empuja igual | Al empujar o jalar, el cuerpo tambien se mueve |
| Rozamiento (6.2) [D] | Hay que vencer un tope para que algo resbale; luego frena solo | Empieza de golpe y se detiene poco a poco. Madera-piedra 0,2-0,4; goma-concreto 0,6-0,85; cuero-madera 0,3-0,4 (Engineering ToolBox) [D] |
| Impulso y choques (9.2, 9.4) [D] | Un golpe corto es fuerte; parte de la energia se pierde | Metal y madera rebotan muy poco y suenan; la tela no rebota |
| Energia (8.3) [D] | La altura se convierte en velocidad | Nada sale mas rapido de lo que entro |
| Palanca y giro (10.6, 10.7) [D] | Empujar arriba voltea; empujar abajo arrastra | Una caja se voltea si el empujon alto le gana a su base; si no, resbala |
| Equilibrio (12.1) [D] | Se cae lo que tiene su centro de masa fuera de su base | El centro de masa va sobre los pies, o la persona se esta cayendo o apoyando |
| Pendulo (15.4) [D] | Lo que cuelga oscila segun su largo, no su peso | Brazos, correas y bolsas se balancean y llegan tarde. Un brazo de 60 cm tarda cerca de 1,3 s en ir y volver [I] |
| Amortiguacion (15.5) [D] | Toda oscilacion se apaga | Tela y correas se mueven un poco y paran |
| Rodar sin resbalar (11.1) [D] | La rueda gira justo lo que avanza | Giro = distancia / radio |
| Elasticidad (12.3) [D] | Todo cede algo bajo peso | La tela del asiento se hunde; el metal, casi nada |
| Aire (6.4) [D] | Frena lo ligero y ancho | Solo importa en hojas, pelo y telas |

## 2. El cuerpo
| Dato | Valor | Fuente |
|---|---|---|
| Peso por parte, hombre | cabeza 6,94 %, tronco 43,46 %, muslo 14,16 %, pierna 4,33 %, pie 1,37 %, brazo 2,71 %, antebrazo 1,62 %, mano 0,61 % | [D] de Leva 1996 (tabla en exrx.net) |
| Caidas reales grabadas, 80 años de media | cadera llega a 2,14 m/s; 0,58 s desde que empieza a bajar; 1,27 s desde que pierde el equilibrio; 21 de 25 ponen la mano | [D] resumen, Choi 2015, PubMed 25769730 |
| Asiento que se va | caso real grabado: la silla de ruedas **rueda hacia atras al recibir el contacto** y no da apoyo | [D] Robinovitch 2013, PMC3540102 |
| Causas de caida | mal reparto del peso, 41 % (93 de 227); sentarse, 12 % de los casos | [D] mismo estudio |
| Reaccion de brazos | musculos del brazo antes de 0,2 s en el 91 % de los ensayos; en mayores llega mas tarde | [D] resumen, PubMed 31377381 y 28478945 |
| Piernas de mayores | reaccionan 0,02-0,03 s mas tarde y con menos fuerza al principio | [D] resumen, PubMed 12122159 |
| Al sentarse | los mayores inclinan menos el tronco y controlan peor el final | [D] resumen, PubMed 33838526 |
| Ponerse de pie | 1,67 s de media en mayores sanos (1,26 a 2,13) | [D] resumen, PubMed 7668956 |

**Que nota la gente:** hay estudios sobre cuanto se perciben los errores de gravedad y salto en personas animadas (Reitsma y Pollard 2003) [S].
**Sin fuente propia:** la fuerza maxima de cada musculo a los 75 años es una estimacion nuestra, a la baja.

## 3. Como se aplica
1. Los objetos son cuerpos sueltos en MuJoCo con su peso y rozamiento. Nada los mueve por formula.
2. La persona es un cuerpo con peso, topes en las articulaciones y musculos con fuerza limitada. Reacciona 0,2 s despues.
3. Un optimizador busca como se recupera **sin** poder saltarse la gravedad. Si no puede, cae: entonces se cambia la escena.
4. Three.js solo dibuja lo que salio de la simulacion.

## 4. Lista antes de entregar un clip (si falla una, no se entrega)
- [ ] ¿Que empuja a cada objeto que se mueve? Se ve en pantalla y ocurre antes.
- [ ] ¿Cae acelerando y se detiene por contacto o rozamiento?
- [ ] ¿Centro de masa sobre los pies, o hay apoyo, o se esta cayendo?
- [ ] Mano: 0,8 m/s maximo en gestos normales. En un susto puede ir mas rapido, pero la mueve el cuerpo.
- [ ] Codo entre 8 y 140 grados, sin saltos; brazos sueltos colgando.
- [ ] Nada atraviesa a nada; los pies no patinan.
- [ ] Medido con numeros, no a ojo.

## Fuentes
https://openstax.org/books/university-physics-volume-1/pages/3-5-free-fall (y 5-2, 5-3, 5-5, 6-2, 6-4, 8-3, 9-2, 9-4, 10-6, 10-7, 11-1, 12-1, 12-3, 15-4, 15-5) · https://www.engineeringtoolbox.com/friction-coefficients-d_778.html · https://exrx.net/Kinesiology/Segments · https://pubmed.ncbi.nlm.nih.gov/25769730/ · https://pmc.ncbi.nlm.nih.gov/articles/PMC3540102/ · https://pubmed.ncbi.nlm.nih.gov/31377381/ · https://pubmed.ncbi.nlm.nih.gov/28478945/ · https://pubmed.ncbi.nlm.nih.gov/12122159/ · https://pubmed.ncbi.nlm.nih.gov/33838526/ · https://pubmed.ncbi.nlm.nih.gov/7668956/ · https://dl.acm.org/doi/pdf/10.1145/882262.882304
