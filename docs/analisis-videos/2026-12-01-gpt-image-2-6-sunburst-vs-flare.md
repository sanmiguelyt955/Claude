# GPT Image 2.6 «Sunburst» vs «Flare» (isTmUfUKnac, 5:38, canal Lifey Guy)
Visto con: YTAPI (SRT, 1 crédito) + Gemini Video (conector). vidIQ no hizo falta: es corto y el SRT trae todo lo hablado.

**Resultado de las 10 rondas: empate 2-2 (6 empates).**
- **Flare** = rápido (~9 s por imagen en OpenRouter, 2,5× más que Sunburst, ~22 s). Para borradores y probar muchas ideas.
- **Sunburst** = más calidad y ediciones más consistentes (mismo producto tras varios cambios). Para trabajo final.
- El **precio por token es igual** en los dos ($30 por millón de tokens de imagen): Flare ahorra tiempo, no dinero.
- Los dos: 5 niveles de calidad (low→max), hasta 4K, fondo transparente, GIFs animados (hasta 64 cuadros), «markup» (dibujas un círculo para decir dónde editar) y control de complejidad sin costo extra.

## Lo que encontramos en APIMart (precios del 1 dic 2026, créditos por imagen, nivel Default)
| Modelo | 1K | 2K | 4K |
|---|---|---|---|
| gpt-image-2-ext | 0.085 | **0.15** | **0.22** |
| gpt-image-2.5-ext (flare = sunburst) | 0.085 | 0.30 | 0.40 |
| gpt-image-2.6-ext (flare = sunburst) | 0.085 | 0.30 | 0.40 |

- A **1K cuestan igual** los tres → conviene el 2.6 (mejor y más reciente).
- A **2K y 4K el 2.0 ext es casi la mitad de barato**. El 2.5 y el 2.6 cuestan lo mismo entre sí.
- En APIMart «flare» y «sunburst» cuestan igual dentro del mismo modelo ext.

## Vigía de APIMart (nuevo)
El vigía de Obsidian ahora tiene dos modos nuevos (línea de `vigia/urls.md`): `enlaces=/model/` avisa por NOMBRE de modelos nuevos o quitados, y `precios` avisa cuando cambia el precio de un modelo. Vigila: `apimart.ai/model` (129 modelos), el mapa de «próximamente» y `apimart.ai/pricing` (59 modelos con precio). Revisa cada 30 min y manda aviso al celular.
