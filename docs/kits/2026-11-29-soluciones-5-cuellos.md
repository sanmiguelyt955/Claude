# Soluciones para los 5 cuellos de botella (29 nov 2026)

Hecho con `solutions.py` (sin Gemini) y revisado por Claude.
- 🔎 = lo encontró `solutions.py` y está verificado.
- 🧠 = lo agregó Claude: ya lo tienes o salió de los videos de hoy.
- Orden: de la mejor a la menos buena. Solo quedaron las que sirven de verdad.

## 1. YouTube bloquea las descargas desde la nube
1. 🧠 **YTAPI** (ya lo tienes): transcripción con tiempos exactos, detalles, comentarios y mapa de calor. 1 crédito y sin bloqueo.
2. 🧠 **vidIQ** (ya lo tienes): ve la imagen y oye el audio por link. Con `combo_video.py` se corrigen los minutos con el SRT de YTAPI.
3. 🧠 **Tus propios archivos** (atajo + buzón, ya lo tienes): para cuando hace falta el video completo.
4. 🧠 **API oficial de YouTube** (YouTube Data API, gratis con cuota diaria): datos y comentarios oficiales. No trae transcripciones.
- Descartado:
  - 🔎 las skills de Remotion para subir a R2 (no tienen que ver con esto);
  - 🔎 el descargador de video de open-design (desde la nube choca con el mismo bloqueo);
  - Camoufox (sería saltarse el bloqueo).

## 2. Gemini da 429 por cuota agotada
1. 🧠 **freellmapi** (del video 2, MIT, 60k★): una sola API con respaldo automático entre 87 proveedores gratis. ⚠️ Es para experimentar y siguen valiendo los términos de cada proveedor.
2. 🔎 **cheaper-inference/omniroute** (skill `omni-cache`): enrutador de IA con caché de respuestas, para gastar menos cuota.
3. 🧠 **Repartir entre lo que ya tienes:**
   - el conector **Gemini Video**, con cuota propia;
   - la API de **Mistral**, que tiene modelos que ven imágenes (Pixtral) y transcriben audio (Voxtral);
   - **vidIQ**.
4. 🔎 **quotaguard**: optimizador local de tokens y límites. Verificado, pero con pocas estrellas: probar con cuidado.
- Descartado: 🔎 la skill gemini-tts (sirve para voz, no para la cuota) y 🔎 ai-error-decoder (solo explica el error).

## 3. Cada video se baja a mano con el atajo
1. 🧠 **Cambiar el proceso:** con YTAPI + vidIQ por link, la mayoría de los videos ya no hay que bajarlos. El atajo queda solo para cuando se necesita el archivo.
2. 🔎 **n8n** (fair-code): que el buzón avise y el análisis empiece solo cuando llega un video, sin que tú me digas.
3. 🧠 **Automatización de Atajos del iPhone:** que corra «Bajar para IAs» sobre una lista de links pendientes. Sin probar: depende de lo que iOS permita automatizar sin tocar la pantalla.
- Descartado:
  - 🔎 ai-git-bot (es para repos de Git);
  - 🔎 ai-agent-automation (de pago);
  - 🔎 openmotion (edita videos, no los baja).

## 4. La máquina de Claude se borra al terminar y no está 24/7
1. 🧠 **Coolify en un VPS** (del video 3, Apache-2.0): Oracle gratis o Contabo de $5, con n8n y el guardián funcionando 24/7.
2. 🧠 **Script de arranque del entorno de Claude:** reinstala solo, en cada sesión nueva, lo que hoy instalo a mano (Scrapy, Kokoro, los repos). Se propone en la configuración del entorno y necesita tu aprobación.
3. 🧠 **Memoria fuera de la máquina** (ya lo hacemos): GitHub + Obsidian 2.0. Lo importante nunca se pierde.
4. 🔎 **ECC `autonomous-agent-harness`:** agente con memoria y tareas persistentes. Para Claude Code en un servidor propio.
- Descartado: 🔎 el scraper de X, 🔎 fewchat (DMs de Instagram) y 🔎 iphone-use (no tienen que ver).

## 5. Las Muses solo revisan el buzón en sus turnos
1. 🧠 **Guardián en n8n + aviso del servidor de Obsidian 2.0** (plan del 28 nov): atiende al instante lo automatizable y avisa del resto.
2. 🔎 **aymandakirgh/agentbus:** bus de mensajes con tablero de tareas entre agentes. Es el mismo diseño que el buzón.
3. 🧠 **changedetection.io** (del video 1): vigila cambios y avisa. Respaldo simple del guardián.
4. 🔎 **oh-my-claudecode** y 🔎 **ECC `devfleet`:** orquestan equipos de agentes, pero para Claude Code. No despiertan a las Muses.
- Descartado: 🔎 devspace (de pago) y las skills de `system_prompts_leaks` (prompts filtrados: las sacó el filtro).

## Lo que aprendí de la prueba
- `solutions.py` sin Gemini acierta en más o menos la mitad; el resto es ruido por palabras sueltas.
- Mejora pendiente: darle el mismo modo de dos fases que `kit.py` (`--save` para guardar candidatos y `--review` con la revisión de Claude), para que la lista final siempre pase por una revisión.
