---
name: deep-research-cliente
description: Hace un deep research de verdad sobre el cliente de UN producto (dolores, deseos, miedos, objeciones, palabras exactas, creencias, angulos), con cientos de frases reales con enlace, contadas y verificadas. Usala SIEMPRE que Sanmi pida «deep research», «investiga a mi cliente», «puntos de dolor», «avatar», «cliente ideal», «angulos» o empiece un producto nuevo, antes de escribir guiones, tienda o anuncios. No es para una pregunta suelta.
---
# Deep research del cliente
Nace de un error (28 dic 2026): se entrego un resumen de estudios con unas 15 frases y Sanmi dijo que era «algo muy basico». Un deep research no es leer SOBRE el cliente: es leer AL cliente, mucho, y contarlo.
De donde sale cada regla: `docs/kits/2026-12-28-como-hacer-un-deep-research.md`.

## Minimos (si no se cumplen, NO se llama deep research)
- 200 frases literales o mas, cada una con enlace. De 25 paginas distintas o mas y de 5 tipos de fuente (reseñas, foros, comentarios de videos, preguntas de tiendas, entrevistas de estudios).
- Al menos 40 de 1 a 3 estrellas o de gente que NO compro. Al menos 60 en el idioma del cliente.
- Saturacion medida: los ultimos 3 lotes traen 5 % o menos de temas nuevos (`frases.py saturacion`).
- 10 % de las frases, elegidas al azar, comprobadas en su pagina. Si falla mas del 5 %, se revisan todas.
- Competencia: 5 vendedores o mas, con precio, promesa, angulo y que se quejan de ellos.
Si un minimo no se alcanza, se dice cual y por que. Nunca se rellena con frases inventadas o «hipoteticas».

## Pasos
1. **Encargo.** Que decision va a cambiar con esto. Producto, quien paga, quien lo usa, paises. Escribir 5 hipotesis ANTES de buscar, para poder equivocarse.
2. **Leer lo ya hecho** en `entregas/<producto>/personas/` y Obsidian. No repetir.
3. **Mapa ancho.** Busquedas cortas y generales para ver donde habla esta gente. Lista de sitios con su idioma.
4. **Repartir** en 4-6 frentes que no se pisen (agentes si Sanmi lo pide o acepta): a) reseñas del mismo tipo de producto, b) foros de hijos y cuidadores, c) la persona que lo usa, d) comentarios de videos y redes, e) alternativas y competencia, f) estudios y datos oficiales. Cada uno con objetivo, fuentes, limites y formato.
5. **Extraer, no resumir.** Cada frase a `frases.jsonl`, literal y una por linea. Los errores nacen al juntar resumenes de resumenes: se escribe siempre desde la frase original.
6. **Clasificar** por fuerza y tema, contar por FUENTES distintas y no por repeticiones del mismo hilo.
7. **Buscar en contra:** quien lo devolvio, quien no lo quiso, quien prefiere otra cosa. Repasar las 5 hipotesis: ¿cual cayo?
8. **Parar por saturacion**, no por cansancio.
9. **Escribir los 5 documentos** (abajo). Cada afirmacion lleva [n fuentes] o [I] si es deduccion.
10. **Atacar y examinar** (`critico` del producto y `herramientas/examen-honestidad`). Guardar en repo y Obsidian.

## Formato de cada frase
`{"frase":"literal","trad":"si no es español","url":"","tipo":"reseña|foro|comentario|pregunta|entrevista|estudio","quien":"hija|hijo|pareja|usuario|cuidador|otro","pais":"","estrellas":null,"producto":"mismo|parecido|alternativa|ninguno","fuerza":"empuje|atraccion|miedo|costumbre|disparador|identidad|justificacion|resultado","tema":"dos-o-tres-palabras","fuerte":1}`
- **empuje** = lo que duele hoy · **atraccion** = lo que imagina · **miedo** = lo que frena · **costumbre** = lo que hace en vez de comprar · **disparador** = que paso ese dia · **identidad** = lo que dice de si · **justificacion** = como se da permiso · **resultado** = que cambio despues.
- `fuerte` 1-3: cuanta emocion hay en la frase. Sin nombres ni datos personales.

## Los 5 documentos
1. **Investigacion:** temas ordenados por numero de fuentes, con sus mejores frases.
2. **Personas** (1 a 3): quien es, su dia, su «primer pensamiento», linea de tiempo hasta comprar, que probo y por que fallo, nivel de conciencia (1-5).
3. **Creencias necesarias:** maximo 6, «Creo que…»; cual tiene hoy, cual necesita y que prueba REAL la cambia.
4. **Oferta y competencia:** promesas gastadas, huecos, precio, mecanismo en una frase.
5. **Banco de frases y angulos:** angulo -> persona -> concepto, cada gancho con la frase de la que sale.

## Sesgos que siempre estan
Opina quien quedo encantado o furioso, y falta quien no compro. Los foros atraen a quien esta peor. Las reseñas en la web del vendedor no cuentan (las elige el). El numero de menciones no dice cuanta gente es: ordena, no mide el mercado.
