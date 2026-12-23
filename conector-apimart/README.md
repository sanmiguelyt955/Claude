# Conector APIMART (Worker `apimart-mcp`)
Genera imágenes y videos. DropCut (`editor-videos`) es el editor: ahí no se genera.

- `crear_video`: por defecto Muse Video 2. `modo`: `referencia`, `primer_cuadro`, `primer_ultimo`, `mixto`, `video_guia` (conserva casi todo el video de entrada, también el audio: no sirve para replicar un viral con gente nueva), `editar`, `extender`. Acepta `image_urls` (20), `video_urls` (5, de 40 MB y 120 s), `audio_urls` (5), `extend_from_task_id`, `duration` 4–30 o `auto`, `size`, `sin_sonido`, `negativo`. Con Muse, sin `confirmo_gasto: true` no gasta. Los demás modelos funcionan como antes.
- `preparar_subida`: enlace de 15 minutos para subir un archivo local (40 MB); APIMART lo borra a los 3 días.
- `consultar_generacion`: estado y costo real (`cost`, `credits_cost`).
- Pruebas sin red ni gasto: `node conector-apimart/test.mjs`.
- Publicar solo el código: `PUT /accounts/{id}/workers/scripts/apimart-mcp/content`. No toca claves ni archivos.
- Volver atrás: versión `2b3c825e-b9c9-4940-bef7-e9a08ae73bb2` (5 dic 2026).
- **Pendiente de seguridad:** el conector no pide clave. Quien tenga su dirección puede generar con el saldo de APIMART.
- Tras cambiar herramientas, hay que volver a conectar APIMART en Claude o abrir un chat nuevo.
