# Obsidian 2.0 (código fuente)
Cuaderno de notas en Cloudflare R2 (`cuaderno-notas`) + servidor MCP para las IAs y app web.
Recuperado el 2026-11-08 del Worker publicado (mapa de fuentes) y guardado aquí para no perderlo.

- Publicar: `npx wrangler deploy` (los secretos CLAVE, CLAVE_MUSE, LLAVES_EXTRA y NTFY_TOPIC ya están en Cloudflare).
- Volver a la versión anterior si algo falla: `npx wrangler rollback`.

## v2.3.0 (2026-11-08): autor registrado por el servidor
- Cada vez que se guarda una nota, el servidor anota **quién** (según la llave con que entró la IA, o «Sanmi (app web)»),
  **cuándo** y si **reescribió** la nota o solo **agregó** texto. Ese dato no está dentro del texto: no se puede falsificar.
- `ver_versiones` muestra el autor de cada versión.
- Herramienta nueva **`verificar_autor`**: dice quién creó y quién editó una nota, y si coincide con su campo «De:».
  Si alguien distinto del creador la reescribió, avisa con ⚠️.

## Guardián, respaldo de IA y vigía (29 nov 2026)

Las tres piezas viven en este mismo servidor, que siempre está encendido. No hace falta n8n ni un VPS.

**Guardián del buzón**
- Cuando se guarda un recado nuevo en `buzon/recados/`, lo atiende una sola vez, en segundo plano.
- Lo resume y dice a quién le toca y a qué hora, según los turnos de `buzon/horarios.md`.
- Marca si es urgente y si necesita el «sí» de Sanmi (gastar, publicar, comprar o borrar).
- Busca notas relacionadas y avisa por ntfy.
- Escribe firmado como «Guardián». Nunca hace nada que gaste, publique, compre o borre.
- Se apaga con la variable `GUARDIAN=apagado`; entonces vuelve el timbre de antes.

**Respaldo de IA**
- Herramienta MCP `preguntar_ia` y `POST /api/<CLAVE>/ia {"pregunta"}`.
- Prueba Gemini primero (si existe el secreto `GEMINI_API_KEY`). Si da 429 o falla, pasa a Workers AI, que es gratis.
- Usa una lista de modelos: si uno se retira, pasa solo al siguiente.
- Para scripts existe `herramientas/ia_respaldo.py`.

**Vigía de cambios**
- Cada 30 minutos revisa las páginas de `vigia/urls.md` (máximo 15).
- Si una cambia, lo anota en `vigia/cambios.md` y avisa por ntfy.
- `POST /api/<CLAVE>/vigia` lo corre a mano.

**Prueba local:** `wrangler dev -c wrangler.local.jsonc`, que es la misma configuración sin la IA, porque la IA remota no abre desde la nube de Claude.
