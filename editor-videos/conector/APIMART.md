# Conector: APIMART (Wan 2.7 y Muse Video 2)

Dos herramientas nuevas en el conector «editor-videos» (`conector/worker.js`):

| Herramienta | Qué hace |
|---|---|
| `apimart_editar_video` | Edita un video ya hecho (cambia producto, fondo, ropa…) con `wan2.7-videoedit`. **Sin `confirmo_gasto: true` solo da el precio.** |
| `apimart_video_referencias` | Video **nuevo** con `muse-video-2-ext` y de 1 a 10 imágenes de referencia (modos `referencia`, `primer_cuadro`, `mixto`). 4–30 s, 720p, 9:16 por defecto. **Sin `confirmo_gasto: true` solo muestra el pedido.** |
| `apimart_ver_tarea` | Consulta el `task_id`: `en_proceso`, `listo` (con enlace, válido 72 h) o `fallo`. |

## Cómo se activa (una sola vez)
1. Poner la llave de APIMART como secreto del Worker (NO en el código ni en el repo):
   ```bash
   cd editor-videos/conector && npx wrangler secret put APIMART_API_KEY
   ```
2. Publicar el Worker como siempre (`npx wrangler deploy`) y volver a conectar el conector en Claude para que vea las herramientas nuevas.

## Límites de APIMART (comprobados en su documentación, 10 dic 2026)
- Video de entrada: **2 a 10 s**, mp4 o mov, hasta 100 MB, enlace https público.
- Hasta **4 fotos** de referencia (la primera es «la imagen uno» del prompt).
- Salida 720P o 1080P. Precio ≈ **0,066 USD/s en 720P** y ≈ 0,110 en 1080P (10 s en 720P ≈ 0,66 USD).
- Un video de 14–15 s hay que partirlo (≤ 10 s por tramo) o elegir su mejor tramo de 10 s.
- El enlace del resultado dura 72 horas.

## Prueba
`node pruebas/test_apimart.mjs` (fetch simulado: no gasta ni llama a APIMART).

## Muse Video 2 (ampliado 23 dic 2026)
- Documentación: https://docs.apimart.ai/en/api-reference/videos/muse-video-ext/generation.md
- Acepta hasta 20 imágenes, **5 videos de guía** (40 MB y 120 s cada uno) y 5 audios. En el prompt: `@Image1`, `@Video1`, `@Audio1`.
- `modo`: `referencia`, `primer_cuadro`, `primer_ultimo`, `mixto`, **`video_guia`** (replicar un viral), `editar`, `extender`.
- `continuar_tarea`: usa un video de Muse ya terminado. `duracion`: 4–30 s o `auto`. `sin_sonido` y `negativo`.
- `apimart_preparar_subida`: enlace de un solo uso (15 min) para subir un archivo local de hasta 40 MB; APIMART lo borra a los 3 días. Así no se publica ningún video ajeno en el repo.
- `apimart_ver_tarea` devuelve también el costo real (`costo_usd`) y los segundos.
- Sin confirmar: si APIMART cobra también los segundos del video de guía. Mirar `costo_usd` en la primera réplica.
- Los modos no aceptan cualquier mezcla: con video de guía no se usa `primer_cuadro`, `primer_ultimo` ni `mixto`.

## Estado (19 dic 2026)
- Worker `editor-videos` **publicado** con las herramientas de APIMART (Wan y Muse). Se subió solo el código (endpoint `/content`), sin tocar los enlaces CLAVE, DATOS e IA.
- (Resuelto: el secreto ya está puesto, comprobado el 23 dic 2026.) Antes faltaba `APIMART_API_KEY`: hasta que Sanmi lo agregue en Cloudflare, las herramientas responden con un aviso claro y no gastan nada.

## Estado (23 dic 2026)
- Publicado con los modos nuevos. Solo se cambió el código; claves, datos e IA siguen igual.
- Para volver atrás: versión anterior del Worker `d9b93f1b-c976-46d4-84fa-7e082b034bdc`.
- Tras cambiar las herramientas, Claude no las ve hasta volver a conectar DropCut o abrir un chat nuevo.
