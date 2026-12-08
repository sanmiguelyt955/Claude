# Obsidian 2.0 — servidor v2.4 (8 dic 2026)

Worker de Cloudflare `obsidian-2-0` (cuaderno en R2 + conector MCP). El código original (TypeScript) vive en la laptop
(`C:\Users\Sanmi\OneDrive\cuaderno-notas\`). Aquí está **lo que se le agregó en v2.4** y el paquete publicado.

## Qué hay nuevo en v2.4
- **📬 Aviso del buzón en cada respuesta.** Cualquier herramienta del conector añade al final los recados que esa IA
  no ha leído (para ella, para «Todas», o respuestas a sus propios recados; últimos 14 días; no cerrados).
  Leer el recado con `leer_nota` lo marca como leído. Estado en R2: `_buzon/estado.json`.
- **`mis_recados`** (todos=true para ver todos; marcar_leidos=true para limpiar).
- **Buscador inteligente:** `buscar_notas` mezcla búsqueda por **significado** (Workers AI `@cf/baai/bge-m3`,
  1024 dimensiones, int8) y por palabra exacta. Índice en R2: `_busqueda/meta.json` + `_busqueda/vectores.bin`.
  Se actualiza solo al guardar o borrar y con el cron de cada 30 min.
- **Notas relacionadas** al final de `leer_nota` (como los videos sugeridos de YouTube).
- **`donde_guardo`**: dice carpeta, nombre y si ya existe una nota parecida.
- Las carpetas `_buzon/` y `_busqueda/` están ocultas y no se pueden escribir desde el conector.
- Ruta `POST /indexar?trozos=60` (con `X-API-Key` de cualquier IA) para indexar pendientes a mano.

## Archivos
- `v2.4-buzon-y-buscador.js` — el código nuevo (JS).
- `parche.py` — aplica el código nuevo sobre el paquete descargado de Cloudflare (`index.js`).
- `index.v2.4.js.gz` — paquete publicado (sin secretos; los secretos son variables del Worker).
- `meta.json` — metadatos de subida (`keep_bindings` conserva llaves, R2 y AI).
- `prueba_local.mjs` — prueba con R2 falso en memoria y embeddings reales.

## Publicar de nuevo
```bash
gunzip -k index.v2.4.js.gz && mv index.v2.4.js index.js
```
Subir con `PUT /accounts/<cuenta>/workers/scripts/obsidian-2-0` (multipart: `metadata`, `index.js`
como `application/javascript+module` y el módulo `./29a9de…-app.html` como `text/plain`, que se descarga del script actual).

## Costo
- Embeddings bge-m3: ~1 000 neuronas por millón de tokens; indexar las 251 notas costó unas cientos de neuronas
  (de 10 000 gratis al día). Cada búsqueda gasta casi nada.
- Límite real: las IAs de chat no se pueden despertar desde el servidor; el aviso llega la próxima vez que usen el conector.
