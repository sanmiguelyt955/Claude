# Skills para Muse Video 2 y para prompts de video (27 dic 2026)

Pedido de Sanmi: buscar en los tres Sommeliers y en todo internet. Nada instalado: se bajaron solo para leer.
Estrellas y licencia: buscador de GitHub, 27 dic 2026. Las estrellas miden popularidad, no calidad.

## Las que sirven para lo nuestro
| Skill | Licencia | Leido | Que aporta | Que choca con nosotros |
|---|---|---|---|---|
| `ESRHENG/ai-ugc-realism-skill` (97) | MIT, sin codigo | SKILL.md | Seis reglas de realismo, prompt en diez bloques, final sin terminar, ficha de persona | Pide camara que tiembla: Sanmi la quiere fija (celular apoyado) |
| `masonmosen/muse-realism-studio` (2, nueva) | MIT, sin codigo | SKILL.md (primeros 13.000 caracteres) | Hecha para Muse Video 2; tabla sintoma-causa-arreglo del aspecto de IA; balance de blancos neutro | Centrada en una persona sola y selfies; dice «sin grano» y nosotros «grano leve» |
| `svenkatreddy/universal-video-skills` (36) | MIT, con scripts | `muse-video-2` y `video-qa` | Fallos de Muse, revision de barato a caro, dos fallos = cambiar el plano | Nada importante |
| `Frio99/muse-ugc-skills` (207) | MIT, con scripts | SKILL.md, pasos 3, 5, 6 y 7, plantillas | Proceso guion > foto madre > primer cuadro > video > edicion | Usa Gemini para las fotos y un servidor propio de Muse; centrada en gente hablando |
| `ugc-ad-producer` (Ryze, 10.229 el repo entero) | sin confirmar | SKILL.md | Puntuar la foto de 0 a 8 antes de animar; un movimiento pequeno por clip | Empuja a conectar su servicio de pago |

## Otras revisadas
- `masonmosen/muse-video-prompt-skill` (1130, MIT): seis partes; buena base general, ya usada en la guia del dia 27.
- `dichenxiang/muse-video-prompt` (83, sin licencia visible): resume la guia de Meta. Se lee, no se copia. `170KK/moonfield-muse-studio` lleva una skill con los mismos archivos.
- `Jasper1277/muse-video-replica` (203, MIT): replicar un viral midiendolo. Dice que Muse tiene tope de 10 s; en Video 2 son 30 s.
- `smixs/visual-skills` (1041, CC BY 4.0): direccion y montaje; para Seedance, Kling y Veo, no Muse.
- `Square-Zero-Labs/video-prompting-skill` (209, Apache 2.0): muchos modelos, no trae guia de Muse.
- `jasonlee-breadcrumb/silent-ugc` (143, MIT): videos sin voz, para apps; necesita Arcads.
- `LuoJiangYong/muse-video-skill` (615, MIT): cine y marcas grandes. `jiajinchen211320-alt/muse-hot-dance-director` (158, MIT): bailes.
- `dexhunter/seedance2-skill` (4715, MIT): Seedance. `vargHQ/skills` (134, MIT): 83 skills con mucho codigo.
- `mofa-si/awesome-muse-video-2-videos` (4, MIT) y `xianyu110/awesome-muse-video-2-prompts` (65, MIT): ejemplos de prompts. La primera enlaza a servicios de pago.
- Webs: Vibelets (UGC, gratis), Luma (12 prompts), Agensi (gratis con cuenta), VFX Engine (gratis con registro, no leida entera).

## No usar
- `gencraft-labs/skills` y `genmedia-labs/skills`: el Sommelier avisa de que ejecutan codigo remoto y envian datos.
- De pago: Agensi Prompt Director (4,99 USD), Whop AI Video Playbook (29 USD). No abiertas.

## Lo que se paso a nuestra skill `muse-video-2`
Reescrito con nuestras palabras, sin copiar codigo. Ver «Lo tomado de otras skills» en su SKILL.md.

## Lo que ninguna resuelve
En las que se leyeron no aparece una formula para que Muse haga bien choques, caidas de objetos o a una persona mayor
sentandose. La de svenkatreddy lo pone como punto flojo del modelo. Se mantiene: un plano, una accion, un contacto.

## Limites de esta busqueda
Doce consultas en Sommeliers, trece en GitHub y diez en web. Varias skills se leyeron en parte. Ninguna se probo generando.
GitHub siempre tendra mas skills: se paro porque los consejos ya se repetian.
