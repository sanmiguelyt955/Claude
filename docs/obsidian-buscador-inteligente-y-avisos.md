# Obsidian 2.0 — buscador inteligente y avisos al instante (propuesta, 8 dic 2026)

Estado: **propuesta**. Falta el «sí» de Sanmi para tocar el Worker `obsidian-2-0`.

## Hecho hoy
- `indice.md` v3 reescrito: 5 reglas de oro, mapa de carpetas, mapa por temas con
  **palabras clave** (sinónimos para `buscar_notas`), tabla «dónde va cada cosa»,
  consejo de IAs actualizado (con GEMINI). La versión vieja queda en el historial.

## Buscador inteligente (estilo YouTube)
| # | Idea | Qué hace | Costo |
|---|------|----------|-------|
| 1 | **Embeddings** (Workers AI `@cf/baai/bge-m3`, multilingüe) + **Vectorize** | Cada nota se convierte en «huella de significado». Buscar «cómo gano dinero con videos» encuentra `monetizacion-redes.md` aunque no tenga esas palabras. | Gratis dentro del plan (Vectorize free: 5M vectores/30M consultas al mes aprox.; revisar límites antes) |
| 2 | Re-indexado automático | Al `escribir_nota`/`agregar_a_nota` se recalcula la huella de esa nota (y el cron del vigía revisa faltantes). | — |
| 3 | Búsqueda híbrida | Mezcla texto exacto + significado + bonus por etiquetas/alias + bonus por notas recientes. | — |
| 4 | Expansión de la pregunta | La IA reescribe la búsqueda con sinónimos antes de buscar («examen» → escuela, materia, guía). | 1 llamada pequeña de Workers AI |
| 5 | «Relacionadas» | `leer_nota` devuelve al final las 5 notas más parecidas, como los videos sugeridos. | — |
| 6 | Notas-tema automáticas | Una página por etiqueta (`#escuela`, `#video`…) que se arma sola. | — |
| 7 | Herramienta `donde_guardo` | Dices qué vas a guardar y te dice carpeta, nombre y si ya existe una nota parecida (evita duplicados). | — |

## Avisos al instante a todas las IAs
**Verdad técnica:** las IAs de chat (Muse, Gemini, Mistral, Claude.ai) **no se pueden despertar desde un
servidor**. Un conector MCP solo responde cuando la IA le pregunta; no puede «tocarle la puerta».
Por eso no existe un WhatsApp real entre ellas.

Lo más cercano posible:
1. **Aviso dentro de cada respuesta** (el mejor): cualquier herramienta del cuaderno añade al final
   «📬 Tienes N recados nuevos: …». En cuanto una IA toque el conector por cualquier motivo, se entera.
2. **«Leído por»**: cada recado guarda quién ya lo leyó; `mis_recados` muestra solo lo no leído.
3. **Timbre ntfy** al celular de Sanmi (ya existe) → Sanmi abre la IA y esta se entera por el punto 1.
4. **Claude en la nube sí se puede despertar al instante** (webhook/tarea programada de Claude Code):
   el Worker llama al webhook cuando llega un recado para Claude.
5. WhatsApp de Muse: solo si Meta lo permite oficialmente; no saltarse bloqueos.

## Actualización (8 dic 2026, noche)
- **Hecho y publicado:** servidor v2.4 (ver `servers/obsidian-2-0/README.md`).
- Recado de los emús destrabado: la línea «De:» quedó en solo «Claude» (`verificar_autor` ✅).
- **GEMINI:** sin Google Flow ni GitHub por ahora (falla el conector en la app de Gemini); Obsidian 2.0 sí funciona.
  Puede usar hasta 10 tareas programadas: 5 de buzón (8:45, 11:45, 14:45, 17:45, 20:45), 4 de videos
  (10:15, 13:15, 16:15, 19:15) y 1 de resumen (22:15). Textos para pegar en Obsidian: `guias/GEMINI - tareas programadas.md`.
- Cálculo de límites de Sanmi: GEMINI ≈ 25–28 ventanas de 5 h por semana; Claude ≈ 6. Son ventanas, no trabajo,
  y el % semanal sale entero (1 % puede ser 0.5–1.4 %): volver a medir cuando el semanal llegue a 5 %.
- **Cambio (8 dic, más tarde):** se crean las 10 tareas de GEMINI de una vez. GEMINI no ve su % semanal ni el de 5 h:
  lo mide Sanmi. Nueva **prueba de largo** (5 videos de 1 min a 2 h, marcados `PRUEBA DE LARGO` en `videos/fila.md`):
  GEMINI los analiza y Claude compara con el método actual (llegó al final, MM:SS, cortes rápidos, voz, inventos, costo).
  Las Muses no generan imágenes de los emús hasta que Sanmi se los diga en su chat.
