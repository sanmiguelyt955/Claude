# Dónde generar: parámetros, costos y límites

Datos del 21-22 dic 2026. Los precios cambian: cotiza o verifica antes de cada tanda.

## El modelo
720p únicamente, 24 fps, MP4 con sonido, de 4 a 30 s (por defecto 10). Formatos: 16:9 (por defecto), 9:16, 4:3, 3:4, 1:1, 21:9. Prompt de hasta 10.000 caracteres. No hay seed ni negative prompt: dos tomas del mismo prompt salen distintas.

## Cuál usar
| Vía | Cuándo | Costo |
|---|---|---|
| **Conector APIMART** (por defecto) | Casi todo: producto con fotos, foto animada, 9:16 | 0,18 USD por 15 s en nuestra prueba (≈ 0,012 USD/s) |
| **Higgsfield** | Fichas de personaje, varias escenas, cine | ≈ 30 créditos por 30 s según una guía externa, sin verificar |
| **vidIQ** (`muse-video-2`) | Si hay créditos de sobra | 130 créditos por 10 s |
| **Meta directo** | Solo si hace falta algo que las otras no dan | 0,08 USD/s, más el video de entrada |

## Conector APIMART (`mcp__APIMART__crear_video`): la vía por defecto desde el 23 dic 2026
- Sanmi: **APIMART genera, DropCut edita.** Donde esta guía diga DropCut para generar, usa APIMART.
- Muse Video 2 con fotos, **video de guía** (`modo: video_guia`), `editar`, `extender`, `primer_ultimo` y audios. Detalle: `conector-apimart/README.md`.
- **Probado el 23 dic 2026: `video_guia` devolvió casi el mismo video** (mismas personas, lugares y audio, pese a pedir otros). No sirve para replicar un viral ajeno con gente nueva. Para eso: foto propia de la escena y clip desde esa foto, copiando solo la idea y los tiempos.
- Sin `confirmo_gasto: true` solo muestra el pedido.

## DropCut (`mcp__DropCut__apimart_video_referencias`): ya no se usa para generar
- `prompt` (obligatorio), `imagenes` (1 a 10; enlaces https públicos o data URI; **11 MB entre todas**), `duracion` (4–30), `formato` (por defecto 9:16), `modo`, `confirmo_gasto`.
- `modo`:
  - `referencia`: las imágenes guían y el modelo arma la escena. **Lo mejor para que un producto salga igual.**
  - `primer_cuadro`: una imagen abre el video. Para animar una foto ya aprobada.
  - `mixto`: la primera abre y las demás guían.
- Sin `confirmo_gasto: true` solo devuelve el pedido y no cobra. Úsalo así para mostrar la cotización. Ponlo en `true` solo con el sí de Sanmi.
- Devuelve un `task_id`. Consulta con `apimart_ver_tarea`, como mucho cada 30 s. Suele tardar de 2 a 5 minutos.
- **El enlace dura 72 horas:** baja el video enseguida.
- Si una llamada da error o se corta, **consulta la tarea antes de repetir**, para no pagar dos veces.
- Las imágenes locales necesitan un enlace público. El repo es público: lo que subas ahí lo ve cualquiera. No subas fotos privadas; usa data URI si caben.

## Cambiar algo en un video hecho (`apimart_editar_video`)
Usa **Wan 2.7**, no Muse. Video público de 2 a 10 s, hasta 4 fotos, ≈ 0,07 USD/s en 720P. Sirve para cambiar producto, fondo o ropa.

## vidIQ (`vidiq_generate_video`)
`model: muse-video-2`, `aspectRatio`, `duration`, `ingredients` (hasta 9) y `startFrameUrl`. Primero `quoteOnly: true`; tras el sí, manda `expectedCredits` con el precio exacto. Una frase a cámara va en `spokenLine` + `spokenLanguage`, no en el prompt. No edita ni extiende con Muse. Revisa antes el saldo.

## Higgsfield
Modelo `muse_video_2_0`, referencias con rol `image_references`. Cotiza con `estimate_video_cost`, genera con `generate_video`, espera con `jobs_wait`. Confirma el nombre y los roles con `models_explore`.

## Referencias
- Etiquetas `@Image1`, `@Image2`… en el **orden de subida**; distinguen mayúsculas.
- Da el papel de cada una la primera vez: `Ana from @Image1`, `the whole scene takes place in @Image2`.
- Una hoja con varias vistas cuenta como una imagen. Quita ángulos repetidos: demasiadas referencias confunden.
- **Personaje:** frente, tres cuartos, perfil y espalda, fondo gris claro, luz pareja, sin texto.
- **Producto:** frente, lado, atrás, arriba y detalles, fondo blanco, misma escala, sin letras. Di cuántos aparecen.
- **Lugar:** foto vacía, sin personas, con objetos cotidianos y luz real.
- Si vienen de sitios distintos: `match her lighting to the room and cast her shadow on the floor`.
- En `primer_cuadro`, el prompt solo dice qué cambia, qué se mueve, qué suena y qué queda igual.

## Problemas propios del servicio
- El filtro revisa prompt, imágenes y video final: el mismo prompt puede pasar una vez y fallar otra. Si el error es genérico, reintenta una vez igual. Si es por contenido, cambia la escena; no busques trucos para saltarte el filtro.
- La voz cambia entre clips: deja una conversación en un solo clip, o pon la voz en la edición.
- 720p: si hace falta más, escala al final.
