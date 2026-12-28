# Como comprobar que Claude es honesto sobre si es experto (28 dic 2026)
**Conclusion:** el bucle sirve solo si cada vuelta trae pruebas de fuera. Volver a preguntarse «¿seguro?» puede empeorar la respuesta.

## Lo que dicen las pruebas
- Revisarse sin ayuda de fuera: la precision bajo en todos los modelos probados; GPT-4 en matematicas, 95,5 -> 91,5 -> 89,0 en dos vueltas (Huang, ICLR 2024, arxiv 2310.01798). Son modelos antiguos.
- Con buscador si mejora; sin el, casi nada (CRITIC, ICLR 2024, arxiv 2305.11738). Revision de estudios que coincide: Kamoi, TACL 2024.
- Preguntas contestadas sin ver el borrador: menos datos inventados (Chain-of-Verification, arxiv 2309.11495). No los elimina.
- Una IA juzga mejor lo que cree suyo dentro del mismo chat (arxiv 2603.04582). Un revisor en chat nuevo supera a una segunda revision en el mismo, pero no esta probado que supere a una sola (arxiv 2603.12123v2, que corrigio a la baja su primera version).
- Decir «hecho» sin estarlo es comun (arxiv 2606.09863, preprint). En un bucle, la IA dijo que mejoraba 54 de 54 veces y en el 56 % no habia mejora (arxiv 2607.25152, piloto).
- En tareas de compras de empresa, las IA sacan 84 en datos y 50,5 en razonar con ellos; usan muchas fuentes de segunda mano (JADE, arxiv 2602.06486).
- Escribir lo que NO se sabe baja el exceso de confianza en personas, mas que «piensa lo contrario» (Walters 2017; leido solo el resumen).

## Ni los expertos adivinan que anuncio vende
- 698 profesionales, 2.159 predicciones sobre que anuncio de TV vendio mas: 51 % de aciertos, como una moneda; estudiantes, 44 % (Hartnett 2016). Quienes conocian la categoria acertaron algo mas.
- En contra: puntuar anuncios con una lista de principios comprobados acerto el 75 % frente al 55 % de los expertos (Armstrong 2016), pero midio recuerdo, no ventas, y los autores son creadores de esa lista.
- **Para nosotros:** saber de marketing ayuda a elegir que probar; decir que vendera solo lo dicen los numeros.

## Lo que discuten y lo que no se
- El exceso contrario tambien existe: pedir honestidad puede hacer que una IA diga «no lo se» cuando si sabia (arxiv 2507.16199).
- No se: si esta regla mejora las respuestas de este Claude, cuantas vueltas son ideales, ni su efecto en ventas. Medida propuesta: anotar cada prediccion y compararla con las visitas y ventas reales.

## Limite del comprobador
`herramientas/examen-honestidad/examen.py` ve si falta una prueba, no si la prueba es buena ni si se escribio con honestidad. Se puede enganar: por eso las pruebas llevan enlace, para que cualquiera las abra. No es automatico: Claude tiene que ejecutarlo.
