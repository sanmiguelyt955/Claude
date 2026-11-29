# Prueba de IA de respaldo con NVIDIA

Fecha: 2026-11-29
Endpoint: `https://integrate.api.nvidia.com/v1/chat/completions` (compatible con OpenAI)
Script: `ia_respaldo/prueba_nvidia.py`
Clave: guardada en el entorno de la sesión (no está en el repo).

## Resultados

| Modelo | Resultado | Tiempo | Notas |
|---|---|---|---|
| `nvidia/nemotron-3.5-bolt-e4b` | OK | ~0,2–3,8 s | Rápido; respuesta limpia en español. |
| `stepfun-ai/step-5-preview` | OK | ~0,4–9,7 s | Respuesta limpia en español. |
| `mistralai/mistral-large-4-1t-a52b` | Intermitente | ~4,8 s con 200 / 502 después | Modelo de razonamiento: con pocos tokens devuelve `content` vacío (`finish_reason=length`). Con 300+ tokens respondió. En la última prueba dio 502 "Upstream request failed". |
| `nvidia/nemotron-3-ultra-550b-a55b` | OK (200) | ~2,3 s | Respondió 200; no se extrajo contenido en esta prueba. |
| `nvidia/nemotron-3.5-super-vl-120b-a12b` | OK (200) | ~0,4 s | Respondió 200; no se extrajo contenido. |
| `nvidia/ising-calibration-1.5-31b` | OK (200) | ~1,8 s | Respondió 200; no se extrajo contenido. |
| `nvidia/riva-translate-4b-instruct-v2` | OK (200) | ~25 s | Respondió 200; modelo de traducción, no de chat. |
| `google/gemma-3-4b-it`, `google/gemma-3-12b-it` | 404 | — | "Function not found for account": no habilitados para esta cuenta. |
| `nvidia/cosmos-reason2-8b`, `nvidia/nvclip` | 404 | — | No disponibles para esta cuenta. |
| `nvidia/ai-synthetic-video-detector` | 500 | — | Error del servidor. |
| `minimaxai/minimax-m3.1-flash`, `moonshotai/kimi-k3.1-pro`, `nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`, `nvidia/nemotron-3.5-lightning-30b-a3b`, `poolside/laguna-xs-2.1`, `z-ai/glm-5.3-flash` | Sin respuesta | >45 s | Agotaron el tiempo de espera (45 s). Pueden funcionar con más tiempo; no se probó con más margen. |
| `google/gemma-3-4b-it` sin clave | 401 | — | Antes de guardar la clave. |

Un modelo listado en `/v1/models` como `meta/llama-3.1-8b-instruct` devuelve 410: su vida útil terminó el 2026-08-26.

## Conclusión

- NVIDIA responde desde esta sesión con la clave guardada, y los modelos `nemotron-3.5-bolt-e4b` y `step-5-preview` dan una respuesta correcta en español.
- La disponibilidad cambia mucho según el modelo y el momento. Un respaldo en producción necesitaría una lista ordenada de modelos y reintentos, como la cadena que ya usa `perception` (Gemini → Claude).
- El repositorio no tiene ningún componente llamado `ia_respaldo`; la cadena de respaldo actual de `video-analyzer` (`packages/perception`, `GEMINI_VISION_MODELS` → Claude) no usa NVIDIA. Esta carpeta es nueva.
