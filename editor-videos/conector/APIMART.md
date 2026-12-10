# Conector: editar video con APIMART (Wan 2.7)

Dos herramientas nuevas en el conector «editor-videos» (`conector/worker.js`):

| Herramienta | Qué hace |
|---|---|
| `apimart_editar_video` | Edita un video ya hecho (cambia producto, fondo, ropa…) con `wan2.7-videoedit`. **Sin `confirmo_gasto: true` solo da el precio.** |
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
