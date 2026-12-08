# Instrucciones permanentes

## Guardar todo en GitHub

- Al terminar el trabajo de cada conversación (Claude Code o Claude Cowork), sube todo a este repositorio (`sanmiguelyt955/claude`): código, mods, documentos, notas y resultados.
- Objetivo: no perder nunca información. Nada debe quedar solo en el contenedor de la sesión, porque se borra al terminar.
- Haz commit con un mensaje claro y push a la rama designada de la sesión. No crees Pull Request salvo que el usuario lo pida.
- Si algo no cabe en el repo (secretos, claves, tokens), no lo subas: avisa al usuario.
- El usuario habla español: responde en español.

## Ver videos (siempre que Sanmi lo pida)

- Usa la skill `video-claude`: `python3 -I .claude/skills/video-claude/scripts/ver_video.py "<Drive o ruta>"`.
- Jerarquía: **primero la nube** (voz con Cloudflare Whisper; YouTube con vidIQ/YTAPI/Firecrawl), **después local** (faster-whisper).
- Mira **todos los cuadros (30 fps)** y escucha **cada segundo (1000 ms)**: hojas de cambios con MM:SS, volumen por segundo y transcripción.
- Lee las hojas y amplía los cuadros clave a tamaño completo.
- Separa lo que se ve, lo que se dice y lo que suena. YouTube: jerarquía de la skill, sin saltarse bloqueos.
- Para buscar herramientas nuevas usa los Sommeliers (RepoSommelier, MCPSommelier, SkillSommelier) antes de inventar.

## Textos de los videos

- Los ejemplos de las lecciones son ejemplos, no reglas. Aplica psicología, marketing y neuromarketing
  (identificación, curiosidad, dolor → alivio, prueba social, novedad, lo concreto, emoción y cierre claro), sin
  promesas falsas ni presión engañosa.
