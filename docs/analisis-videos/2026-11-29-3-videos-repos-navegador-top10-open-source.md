# 3 videos de repos (29 nov 2026)

Visto con YTAPI: información gratis, descripción con los enlaces exactos y transcripción (5 créditos de YTAPI). **No se usó vidIQ:** las descripciones (videos 2 y 3) traen los nombres exactos y el Short los dice en voz alta, así que verlo no agregaba nombres. Los repos clave se verificaron en GitHub (estrellas, licencia, actividad).

## 1. «10 projetos do GitHub que navegam na internet por você» (Short, afCodeHub, 1:24, portugués) — _UVyFSiFNPA
Browser Use, Firecrawl, Crawl4AI, Skyvern, Stagehand, Playwright, Puppeteer, Scrapy, changedetection.io y Automa.
- Ya tenemos: Firecrawl (conector), Scrapy (instalado), Playwright + Chromium (en la nube).
- Nuevo útil: **changedetection.io** (vigila cambios en una página o precio y avisa) y **Crawl4AI** (Apache-2.0, 88k★).
- **Browser Use** (MIT, 122k★): un agente que maneja el navegador.
- **Skyvern** es AGPL-3.0: si se ofrece como servicio, hay que publicar el código.

## 2. «Top 10 Fastest Growing Repositories on GitHub Today» (githubrepo_cloud, 4:38) — k96jrKGj9xg
orca, ECC, mattpocock/skills, Strata, freellmapi, deepseek-harness, iFixAi, t3code, ponytail y superpowers.
- **stablyai/orca** (MIT, 144k★): flota de bots con tus propias suscripciones (Claude Code, etc.) en escritorio, celular o remoto.
- **pingdotgg/t3code** (MIT, 83k★): controlar Claude Code o Codex desde cualquier computadora o celular.
- **tashfeenahmed/freellmapi** (MIT, 60k★): junta 87 proveedores de IA gratis detrás de una sola API y cambia de proveedor solo cuando uno falla. ⚠️ Su README dice que es «para experimentar, no para producción» y que siguen aplicando los términos de cada proveedor.
- **Niko1221/Strata** (MIT, 49k★): corre Qwen 3.8 Flash en casa con una API como la de OpenAI. Necesita equipo propio.
- **ifixai-ai/iFixAi** (Apache-2.0, 48k★): audita si un agente hace lo que debe.

## 3. «Open Source: Adobe, browser gets past blocks, Apple's design style, and more» (The Next New Thing, 34:08) — qM7dlXtgZwU
ArtCraft, awesome-design-md, every-app, REA, rea-video, freellmapi, ai-website-cloner-template, open-design, Camoufox y Coolify. Además: correr agentes en otra computadora, probar apps en máquinas virtuales y conectar agentes entre computadoras.
- Ya tenemos: REA y rea-video.
- **coollabsio/coolify** (Apache-2.0, 67k★): un Heroku/Vercel propio en tu VPS, gratis y con avisos por Telegram. Ideal para el VPS de n8n.
- **daijro/camoufox** (MPL-2.0): navegador «sigiloso» para pasar bloqueos. ⛔ No lo usamos: nuestra regla es nunca saltarse los bloqueos de las plataformas.
- **ai-website-cloner-template**: clona sitios web. Ojo con copiar diseños o marcas de otros.

## Qué ataca cada uno de tus cuellos de botella
| Cuello | Del video | Nota |
|---|---|---|
| Cuota de Gemini (429) | freellmapi (v2) | Solo para experimentar; respeta los términos de cada proveedor |
| No está 24/7 | Coolify (v3) en un VPS | El que más encaja con el plan de n8n |
| Coordinación (Muses y agentes) | orca, t3code (v2); «conectar agentes entre computadoras» (v3) | Orca y T3 Code son para Claude Code y Codex, no para Muse |
| Bajar videos a mano / bloqueo de YouTube | — | Camoufox sería saltarse el bloqueo: descartado. Se sigue con YTAPI + vidIQ + el atajo |
| Resultados malos | iFixAi (v2) | Auditar agentes |
