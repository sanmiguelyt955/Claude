# Revisar y corregir

## Cómo revisar
1. Baja el archivo antes de que caduque el enlace.
2. `python3 -I .claude/skills/video-claude/scripts/ver_video.py "<ruta>" --salida <carpeta>` y mira las hojas.
3. Las hojas estiran los videos 9:16: saca cuadros reales con ffmpeg para juzgar proporciones, manos y producto.
4. Compara el producto con la foto real en el primer cuadro, a la mitad y en el último.
5. Escucha: idioma, acento, frases repetidas, música no pedida.
6. Di a Sanmi qué revisaste, qué falla y si sirve. No digas «perfecto» si hay un defecto.

## Lista de revisión
| # | Punto | Pasa si… |
|---|---|---|
| 1 | Producto | Mismas piezas, forma, color y escala que la foto, en todo el video; solo uno |
| 2 | Texto inventado | No hay letras, logos ni etiquetas que nadie pidió |
| 3 | Manos | Dedos correctos, agarre creíble, nada atraviesa ni desaparece |
| 4 | Cara | Igual al inicio y al final; piel con textura; rasgos pedidos |
| 5 | Física | Agua, tela, peso y sombras se comportan bien |
| 6 | Cámara | Sin cortes no pedidos; el encuadre se siente humano |
| 7 | Diálogo | Una vez cada frase, acento correcto, labios a tiempo |
| 8 | Sonido | Sin música metida; si la hay, se reemplaza |
| 9 | Formato | 720×1280 si es vertical, sin barras |
| 10 | Verdad | No promete ni muestra nada que el producto no haga; sin testimonio falso |
| 11 | Menores y personas | Bebés ficticios cubiertos y con un adulto al lado; nadie real sin permiso |
| 12 | Gancho | Se entiende sin sonido en el primer segundo |
| 13 | Publicación | Etiqueta de IA activada; texto y canción que no se han usado; archivo no repetido |

Si falla 1, 10 u 11, no se publica.

## Qué cambiar según el error
| Sale… | Cambia |
|---|---|
| Piel de plástico | Quita «beautiful», «cinematic», «8K»; añade poros, brillo, pelo suelto |
| Cámara de robot | Un error de encuadre y reacción tardía |
| Persona posando | Dale una tarea y empieza a mitad de ella |
| Otro producto | Revisa las fotos primero; luego la descripción pieza por pieza; prueba `referencia` en vez de solo texto |
| Producto que se deforma | Producto quieto, movimiento más lento, clip más corto |
| Objeto que se mueve solo, flota o es pateado | No insistir: partir en planos y dejar el contacto fuera de cuadro |
| Un detalle sale mal dos veces | Corregir la foto de referencia, no el prompt |
| Objeto que desaparece | Menos acción; nombra qué sostiene cada mano en cada tramo |
| Etiqueta inventada | «It carries no text and no logo» y foto sin letras |
| Acción atropellada | Menos tramos o más segundos |
| Corte no pedido | `one continuous shot, no cuts` y menos de 15 s |
| Acento equivocado | El acento antes de **cada** línea |
| Mueve la boca quien no debe | Candado «Quién habla» de SKILL.md: quién habla, quién calla y con los labios cerrados |
| Una pieza cambia al quedar tapada (tubo que se vuelve correa) | Candado «Pieza rígida»: recta, su color y visible hasta el último cuadro |
| Colores de piezas cambiados | Candado «Colores por pieza», una por una |
| Copia el viral entero | Quita el video original; foto propia de cada escena |
| Frase repetida o inventada | `Say each quoted line just once`; deja menos tiempo vacío o llénalo con una acción |
| Alguien habla sin pedirlo | `no speech` |
| Música | `No music`; si insiste, cambia el audio en la edición |
| Izquierda y derecha al revés | Según el espectador, desde el primer cuadro, sin objetos duplicados |
| Escena oscura que sale clara | Foto del lugar ya iluminado como referencia |
| Texto dibujado en pantalla | Quita notas de producción y palabras como «trailer», «TikTok» o «ad» |
| Rasgos distintos a los pedidos | Describe piel, ojos, cejas y pelo; mejor, ficha de personaje |

## Cómo corregir sin gastar de más
- Cambia **una** cosa por intento y anota cuál.
- Si falla un solo plano, haz un clip de 4 s con las mismas referencias y sustitúyelo en la edición.
- Arregla en la edición lo que se pueda: recorte, sonido, texto, velocidad.
- Tras tres intentos con el mismo error, para. Cambia el planteamiento o el modelo y díselo a Sanmi.

## Registro de cada generación
Guarda en las notas del proyecto: fecha, plataforma, `task_id`, prompt completo, referencias, modo, duración, costo, qué salió bien, qué falló y qué se cambió. Si la lección sirve para todo, añádela a esta skill.

## Lo aprendido con las demos de Firmo (22 dic 2026)
| Prueba | Resultado |
|---|---|
| v1: solo la foto del producto, modo `referencia` | Producto y movimiento correctos, pero luz y fondo de estudio. Audio casi mudo |
| v2: foto realista de arranque + foto del producto, modo `mixto` | Mucho más real: piel, baño vivido, aspecto de celular. Producto fiel |

- **Fallo de v2:** pedir «gives the arm one gentle press» tras el «clic» hizo que el brazo se hundiera solo (5,3 a 6,5 s). Parece que el producto no aguanta.
- **Regla:** en piezas que se ajustan, la última acción es el clic. Después, manos quietas, y se escribe «the arm stays locked at the new height until the end; the tube length does not change».
- **Revisión:** mide la pieza móvil al principio, tras el clic y al final. Si cambia sola, corta antes del fallo o repite.
- Dos acciones seguidas en 8 s ya es mucho: mejor una sola.

## Lo aprendido con Nitorelo (23 dic 2026)
| Clip 1 (farmacia, 6 s, `mixto`) | Resultado |
|---|---|
| Toma 1 | Se abre bien. Desde 3,5 s el tubo del mango se vuelve correa; los dos señores mueven la boca; dos patas negras y una plateada |
| Toma 2, con los candados | Solo habla el de atrás y el tubo queda firme hasta el final. Falta: un tubo plateado sale negro debajo de la unión |

- Es una sola prueba con candados: ayudan, no garantizan. Hay que revisar igual.
- «Each tube keeps one single color above and below the joint» se añadió después de la toma 2. Funcionó en la foto y en el video del clip 2.
- En fotos de personas mayores no pidas «scar»: salió como una herida reciente y recuerda a una caída. Usa lunares, manchas de edad y arrugas.
