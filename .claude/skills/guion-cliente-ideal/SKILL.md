---
name: guion-cliente-ideal
description: Convierte frases reales de clientes en ganchos y guiones que venden, no solo que se ven. Clon del metodo de Marc Verdu (viewer ideal contra cliente ideal) mejorado con nuestras reglas. Usala antes de cada tanda de guiones de CUALQUIER producto, y cuando Sanmi diga «tengo vistas y no vendo», «cliente ideal», «viewer ideal» o «haz los videos como Marc».
---
# Guion para el cliente ideal
Origen: video uBoBcAwlClI, visto entero el 2 ene 2027. Analisis y limites: `docs/mentores/2027-01-02-marc-viewer-o-cliente.md`.

**La idea:** el viewer piensa «que bonito» y sigue. El cliente piensa «ese soy yo, lo necesito para el sabado». El cliente es una persona concreta, en una situacion concreta, con un problema concreto.

## Paso 0. ¿De verdad falla el video? (antes de escribir nada)
| Que pasa | Donde buscar |
|---|---|
| Muchas vistas y casi nadie entra a la tienda | video, llamado a comprar o perfil |
| Entran y no añaden al carrito | publico, pagina, precio |
| Añaden y no pagan | envio, pago, confianza |
Sacar los numeros de Shopify (`FROM sessions ... GROUP BY referrer_name`) y abrir el enlace del perfil como lo abriria un cliente.

## Paso 1. Datos reales, nunca inventados
Banco de `deep-research-cliente` (50-100 frases como minimo para esto). 5 estrellas = deseo · 1-2 = miedo · 3 = objeciones. Comentarios propios: «precioso» = viewer; «¿cuanto cuesta?», «¿hay en XL?», «¿llega antes del 20?» = cliente. Videos de referencia: 10-15 con **comentarios de compra**, no los de mas vistas.

## Paso 2. El prompt (se ejecuta tal cual, con los huecos llenos)
```
Actua como investigador de clientes. Vendo: [producto, precio, medidas, enlace]. Pais: [pais]. Idioma del video: [idioma].
Frases reales de clientes, con su codigo: [50-100]
Mis numeros: [vistas, visitas a la tienda, carritos, ventas]
Usa SOLO estos datos. Si algo no aparece, pon «hipotesis».
1. Agrupa a los compradores en 3 perfiles segun su SITUACION, no solo su edad.
2. De cada perfil: quien es y que ocasion tiene; que problema le resuelve; que dolor siente (frase literal); que deseo hay que activar; que probo antes y por que fallo; que le frena; 10 palabras o frases literales que usa. Di si es problema, deseo o utilidad.
3. Elige el perfil con mas intencion de compra y justificalo con los datos. Di que dato te haria cambiar de idea.
4. Tabla «viewer contra cliente»: quien sale, primera frase, que se enseña, que comentarian.
5. 10 ganchos con sus palabras: 5 de dolor, 3 de ocasion, 2 de objecion. Cada uno con el codigo de la frase de la que sale.
6. 3 guiones: situacion, problema, producto en uso, objecion resuelta, llamado a comprar hoy.
```
Nuevo frente al de Marc: codigos de cada frase, numeros propios, «que dato te haria cambiar de idea» y los 2 huecos de idioma.

## Paso 3. Estructura del guion
**Problema -> agitacion -> solucion** (si resuelve algo) o **-> deseo** (si no hay dolor).
- Primera imagen: el problema YA paso (sofa roto, no «alguien de pie»).
- Agitacion: lo que pierde, sin susto ni culpa.
- Primera frase: SITUACION + algo que solo el cliente reconoce. Nunca un adjetivo del producto.
- Ultima: una accion, hoy.

## Paso 4. Cinco preguntas (un NO = se reescribe)
1. ¿Quien nunca lo compraria se iria sin problema? (si le gusta a todos, es para viewer)
2. ¿El cliente diria «ese soy yo» en los primeros 2 segundos, sin sonido?
3. ¿La frase sale de una frase real con codigo?
4. ¿Contesta UNA objecion con la imagen?
5. ¿Los comentarios esperados serian precio, medida o envio, y no «que lindo»?
Despues, los filtros de siempre: logica, intencion de compra del producto y viralidad.

## Paso 5. Tanda y medida
Un solo perfil por tanda. 10 videos: 5 dolor, 3 ocasion, 2 objecion. Se compara **visitas a la tienda por cada 1.000 vistas**, no vistas. Es normal que bajen las vistas. Se varia el que traiga ventas; si no hay, carritos; si no hay, visitas.

## Cuando NO sirve
Producto de impulso que gusta a casi todos: cerrar demasiado el publico quita compradores. No vale para afirmar nada que el producto no haga. Y es una apuesta hasta que tus numeros digan otra cosa.
