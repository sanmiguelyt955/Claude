# Como se hace un deep research de verdad (28 dic 2026)
Guia general, sirve para cualquier producto. Se ejecuta con la skill `deep-research-cliente`. [D] = leido en la fuente o en extractos largos de ella; [V] = lo dice un vendedor, sin comprobar; [I] = deduccion.

## Que hacia mal
Leia estudios SOBRE el cliente y lo resumia con unas 15 frases sueltas. Eso es un resumen de fuentes. Faltaba leer AL cliente, en cantidad, clasificarlo y contarlo.

## Que hacen los que mejor investigan
1. **Ancho primero, hondo despues.** Busquedas cortas y generales, ver que hay y luego cerrar. Los agentes tienden a hacer busquedas largas que traen poco, y a quedarse con paginas hechas para Google antes que con fuentes buenas. [D] [Anthropic](https://www.anthropic.com/research/multi-agent-research-system)
2. **Repartir en frentes que no se pisen**, cada uno con objetivo, formato, fuentes y limites. Con instrucciones vagas repiten trabajo y dejan huecos. [D] misma fuente.
3. **Escribir desde la frase original, no desde resumenes.** En un sistema medido, los extractos de un solo documento tenian 3,8 % de errores y las notas que juntan varios, 70,8 %. Otro fallo comun: poner una cifra exacta a una fuente que no la dice. [D] [EMNLP 2026](https://aclanthology.org/2026.emnlp-main.1681.pdf)
4. **Voz del cliente:** frases literales en una hoja, separadas en situacion, meta, beneficio, dolor y miedo; luego temas. Una especialista junta 100 lineas o mas y para cuando deja de salir algo nuevo. [D] [Valchanova](https://valchanova.me/message-mining-guide-template/)
5. **Las cuatro fuerzas de una compra:** lo que empuja, lo que atrae, el miedo a lo nuevo y la costumbre. Se reconstruye la historia desde el primer pensamiento, y tambien la de quien casi compro y no lo hizo. [D] [Jobs to be Done](https://jobstobedone.org/switch-interview/)
6. **Medir cuando parar:** los temas nuevos de las ultimas fuentes, divididos entre los de las primeras; 5 % o menos es una señal de saturacion, no una garantia. [D] [Guest 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7200005/)
7. **Buscar los casos que contradicen** la idea y contarlos. [D] [NICE](https://www.nice.org.uk/corporate/ecd9/chapter/appendix-4-conduct-of-qualitative-research-studies)
8. **Los de ecommerce sacan varios documentos:** investigacion (20 a 60 paginas), cliente, oferta y 4 a 6 creencias necesarias («Creo que…»). [V] [Mark Builds Brands](https://www.youtube.com/watch?v=bBjYDak1dRI). Otro reune primero frases de Reddit y Amazon y corrige el plan antes de lanzarlo. [V] [teyjarn](https://www.youtube.com/watch?v=qlO0sWMBxbg)

## Lo que NO se copia de ellos
- Pedirle a la IA «frases hipoteticas pero realistas» del cliente, como hace [esta plantilla de Klaviyo](https://www.klaviyo.com/ai-prompt-library/build-psychographic-personas). En una comparacion, las entrevistas inventadas por IA se dejaron necesidades que si salieron con personas (conexion emocional, cultura) y exageraron lo que la pregunta sugeria. [D] [Das 2026](https://doi.org/10.1115/1.4071386)
- «Tardo un minuto y son cuatro documentos»: uno de los videos vistos enseña justo eso. Rapido y largo no quiere decir cierto. [I]
- Creer que mas paginas es mejor. Anthropic vio agentes que seguian buscando cuando ya tenian bastante. [D]

## En que no estan de acuerdo
- **Contar o no contar.** Unos ordenan por frecuencia; Valchanova avisa de que 8 menciones contra 7 no significan nada, aunque 8 contra 2 suele indicar algo. Lo nuestro: contar FUENTES distintas y usarlo para ordenar, nunca como porcentaje del mercado.
- **Cuantas personas.** 5 a 8 entrevistas segun Jobs to be Done; la saturacion depende del tema y de lo variada que sea la gente. Lo nuestro: medirla.

## Cuando NO funciona
- Las reseñas no representan a todos: escriben los encantados y los furiosos, y falta quien no compro. En un experimento, al opinar todos, solo 3 % dio 5 estrellas. [D] [Hu 2009](https://cacm.acm.org/research/overcoming-the-j-shaped-distribution-of-product-reviews/); tambien [280 millones de reseñas](https://journals.sagepub.com/doi/10.1177/0022243720941832).
- Leer comentarios no sustituye hablar con compradores. Cuando haya ventas: preguntar que paso ese dia.
- Dice que probar, no que va a vender. Eso lo dicen los numeros.

## Limites de esta guia
De varios articulos lei extractos largos, no el texto entero. De ecommerce lei dos videos completos; YTAPI se quedo sin creditos y otros cuatro no se pudieron leer. Los 200 frases / 25 paginas / 40 negativas son un minimo NUESTRO, no un numero de un estudio.
