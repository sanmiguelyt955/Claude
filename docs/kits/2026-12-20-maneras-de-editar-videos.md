# Maneras de editar videos con IA: lo que encontraron los Sommeliers (20 dic 2026)

Se corrieron RepoSommelier (337 candidatos), MCPSommelier `--fair` (518) y SkillSommelier (103), todos **sin Gemini**.
Las tablas completas están en los archivos `2026-12-20-editar-videos-*.md`. Se leyeron los README de unos 24 de los mejores. **No se probaron.**

## Las 9 maneras de editar
| # | Manera | Cómo funciona | Ejemplos (licencia) |
|---|---|---|---|
| 1 | **El proyecto es un JSON** | La IA escribe un archivo con clips, pistas, textos y efectos; el editor lo recarga al instante y la persona sigue a mano en el mismo timeline | FableCut (MIT, navegador, `project.json`), AIEV v2 (`meta.json`), OpenChatCut (AGPL) |
| 2 | **Editor real controlado por MCP** | La IA usa las mismas herramientas que tú (recortar, keyframes, subtítulos, mezcla, exportar) y cada cambio se ve en el timeline | WeftCut (MIT), ChatCut (Apache), Levea (en la nube, OAuth), beutl (MIT), **Instagram Edits para Mac** (MCP oficial de Meta, 280 herramientas) |
| 3 | **FFmpeg con barandales** | Herramientas tipadas en vez de comandos sueltos: revisa antes de ejecutar, nunca pisa el original y revisa el resultado (cuadros negros, silencio, volumen) | kinocut (Apache, «Video Receipt»), ffmpeg-skill (41 herramientas, página de revisión), MakeMyClip (MIT, editar por transcripción, quitar tomas repetidas, exportar a Premiere/Resolve) |
| 4 | **Video hecho con código** | Cada cuadro se dibuja con HTML/CSS/JS o React y se renderiza a MP4: nítido y editable al detalle | HyperFrames (Apache), skills de Remotion (MIT), video-shotcraft (124 «recetas» de tomas, sincronía con el ritmo) |
| 5 | **Recrear desde un video de referencia** | Descompone la referencia toma por toma (ritmo, cortes, transiciones) y la rehace con tu marca | openmotion (Apache, `Motion.md`), rea-video (`VIDEO.md`), OpenMontage (AGPL), reverse-any-video de HyperFrames |
| 6 | **Largo → shorts (clipping)** | Busca los mejores momentos, sigue la cara, reencuadra a 9:16 y quema subtítulos | autoclip, openshorts (MIT; si hay 2 personas las apila y pone el subtítulo en la unión), Clips Kitty (Gemma local) |
| 7 | **Producción completa desde una frase** | Guion → voz → imágenes/clips → música → render | OpenMontage, Orkas VideoStudio (MIT), agent-video-toolkit (MIT), lumreels |
| 8 | **Estilos fijos para «talking head»** | Una toma tuya hablando → reel terminado en uno de N estilos | ghost-editor (21 estilos, Mac) |
| 9 | **Índice y búsqueda en video** | Indexa lo que se dice y lo que se ve; encuentra momentos y crea clips | skill videodb (API de VideoDB) |

## Ideas útiles para nuestro editor y Firmo
- **Cortar en el beat:** insta-edits midió la canción (122 BPM) y cortó cada clip en un golpe. Nosotros ya lo hacemos con librosa.
- **Revisión automática antes de entregar** (kinocut): cuadros negros, silencio y volumen. Sería fácil agregarla a `editar_con_editor.js`.
- **Recibo de la edición** (kinocut «Video Receipt»): qué se pidió, qué se ejecutó y qué cambió. Sirve para tu bitácora de métricas.
- **Formato tipo `Motion.md` / `VIDEO.md`** para describir un video de referencia toma por toma. Encaja con el flujo «replicar con Wan».
- **Instagram Edits para Mac** tiene MCP oficial. Solo corre en Mac.

## Avisos
- AGPL (OpenChatCut, OpenMontage): si se modifica y se ofrece como servicio, hay que publicar el código.
- Muchos son apps de escritorio Mac/Windows: no corren en la nube de Claude.
- lumreels creció de estrellas sospechosamente rápido: revisarlo con cuidado.
- Las skills «ai-video-generation» de 101-skills/qu-skills tienen instalaciones infladas y copias en varias cuentas: no usar.
- Ya tenemos conectados para editar: HyperFrames by HeyGen, Picsart, Higgsfield (editing room), vidIQ (`edit_media`) y Canva.
