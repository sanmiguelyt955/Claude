# Sistema de mejora continua (29 nov 2026)

La idea de Sanmi: si siempre haces lo mismo, siempre tienes los mismos resultados. Por eso el sistema aprende de sus errores y prueba cosas nuevas cada semana. Todo está hecho con herramientas gratis.

## El ciclo (cada sesión y cada semana)
```
 1. ARRANCAR   arranque.sh → deja todo listo y muestra 3 recomendaciones (improve.py)
 2. HACER      cada tarea con las skills de método: brainstorming (antes de crear),
               systematic-debugging (ante un error), test-driven-development, executing-plans
 3. FALLAR BIEN cada error → bitacora.py error … (y, cuando se arregla, --arreglo …)
 4. APRENDER   improve.py: errores que se repiten → arreglar de raíz (solutions.py / kit.py)
 5. MIRAR AFUERA cada semana: «ideas de la nada» (repos nuevos sobre tus temas) + star-history
 6. COPIAR BIEN reverse.py sobre lo mejor que vimos → ficha → construir NUESTRA versión
 7. VERIFICAR  probar contra el original; si sirve, entra al kit; si no, a la bitácora
 8. GUARDAR    GitHub + Obsidian 2.0 (memoria fuera de la máquina) → vuelve al paso 1
```

## Piezas (qué hace cada una)
| Pieza | Papel en el ciclo |
|---|---|
| RepoSommelier, MCPSommelier, SkillSommelier, `apis.py` | Encontrar repos, conectores, skills y APIs gratis (4 fuentes) |
| `kit.py` | Juntar lo necesario para una meta, verificado |
| `bottleneck.py` | Encontrar qué te frena |
| `solutions.py` | Varias soluciones al mismo nivel, nunca «no hay más ideas» |
| `improve.py` | Recomendar sin que preguntes: errores repetidos, pendientes, ideas nuevas |
| `reverse.py` + REA + build-your-own-x | Ingeniería inversa limpia: entender y hacer lo nuestro |
| `bitacora.py` | Memoria de errores, arreglos y aprendizajes |
| Skills de superpowers y ECC | Cómo trabajo yo: planear, depurar, probar, seguridad, costos, contenido |
| Guardián, vigía y recordatorio (Obsidian 2.0) | Lo que pasa solo, 24/7, sin que nadie lo pida |
| `ia_respaldo.py` / `preguntar_ia` | Que la IA nunca se quede sin respuesta (Gemini → Workers AI) |

## Combinaciones (repo × repo × skill × conector × API)
| Combinación | Qué fabrica |
|---|---|
| REA + `reverse.py` + build-your-own-x | Fichas para construir nuestra versión de cualquier herramienta |
| star-history + `improve.py` + `reverse.py` | Cada semana, una herramienta en tendencia convertida en idea propia |
| public-apis + `kit.py` + `solutions.py` | Soluciones que usan una API gratis en vez de instalar algo |
| superpowers (brainstorming) + `solutions.py` | Más ideas y mejor pensadas antes de construir |
| ECC `security-scan` / `agent-security-hardening` + REA | Auditoría de seguridad de nuestros Workers y de `.claude/` |
| ECC `short-video-distribution` + `content-engine` + Kubo + vidIQ | De guion a video publicado en Shorts, Reels y TikTok, con datos de vidIQ |
| ECC `cost-tracking` / `token-budget-advisor` + `vidiq_presupuesto.py` | Control de lo que se gasta (créditos y tokens) |
| ECC `market-research` + `seo` + Shopify + Firecrawl | Investigación de productos y tiendas para dropshipping |
| `bitacora.py` + `improve.py` + `solutions.py` | Errores que se convierten en mejoras de raíz |
| Guardián + `preguntar_ia` + vigía | Un buzón que se atiende solo y avisa de cambios |
| ECC `skill-scout` + SkillSommelier | Antes de crear una skill, buscar si ya existe y es segura |

## Lo que NO se hace
- Copiar código cerrado, imágenes o marcas.
- Saltarse logins, pagos o bloqueos.
- Instalar cosas sin leerlas: SkillSommelier y REA las revisan primero.
- Gastar dinero o créditos sin preguntar.

## Segunda ronda «nunca te limites» (29 nov 2026)

**Instaladas (17 más; 37 skills en total), todas revisadas por el filtro de seguridad:**
- **mattpocock/skills (MIT):** grill-me, writing-for-agents, handoff, teach, wait-what, research, retro, triage, diagnosing-bugs, improve-codebase-architecture, to-spec, prototype, chief-of-staff.
- **diagram-design (MIT):** 52 tipos de diagrama para notas y documentos.
- **ponytail (MIT):** ponytail, ponytail-review y ponytail-audit. Es «el cambio más pequeño que resuelve todo» y una auditoría de repos.

**No instaladas (y por qué):**
- **last30days-skill:** 207 archivos y 20 MB que no se pudieron leer completos; el filtro marcó envío de llaves a APIs. Se hará nuestra versión con YTAPI + Firecrawl + Hacker News.
- **Claude-BugHunter:** es para ataques de «red team»; no nos sirve y es riesgoso.
- **El modo stealth de browser-use:** sirve para pasar bloqueos, lo cual va contra la regla.
- **ECC continuous-learning-v2:** deja un observador en segundo plano que gasta tokens.

**Para tu laptop o el VPS (no corren en la nube de Claude):**
| Herramienta | Para qué | Dónde |
|---|---|---|
| t3code (MIT) | Controlar Claude Code desde el celular | Laptop |
| orca (MIT) | Flota de agentes con tus suscripciones | Laptop o VPS |
| Craft Anything (Apache-2.0) | Ver cómo funciona cualquier web, app o juego y hacer tu versión «en limpio» | Laptop |
| CLI-Anything (Apache-2.0) | Volver cualquier programa (Blender, por ejemplo) un comando para agentes | Laptop o VPS |
| Coolify (Apache-2.0) | Publicar servicios con un clic | VPS |
| freellmapi (MIT) | Respaldo de IA con 87 proveedores gratis (solo para experimentar) | Laptop o VPS |
| changedetection.io (Apache-2.0) | Vigía completo con navegador | VPS |
| crawl4ai (Apache-2.0) | Respaldo de Firecrawl para leer páginas | Nube de Claude (pip) |
| iFixAi (Apache-2.0) | Auditar si un agente hace lo que debe | Laptop |

**Lección de Craft Anything para nuestro `reverse.py`:** el ciclo completo es estudiar → construir → **comparar con el original → refinar**. Lo siguiente es agregar a `reverse.py` un paso de comparación, con capturas de REA y de Playwright del original contra las de lo nuestro.

**Nuevas combinaciones:**
- **ponytail-audit + security-scan + REA:** auditoría completa de código, configuración y paquetes publicados.
- **research / deep-research + last30days (versión propia) + improve.py:** tendencias de los últimos 30 días sobre tus temas, cada semana.
- **diagram-design + Obsidian 2.0:** cada sistema documentado con su diagrama.
- **to-spec + reverse.py + prototype + test-driven-development:** de la ficha a la especificación, luego a un prototipo y luego a la versión probada.
- **chief-of-staff + improve.py + bitácora:** un resumen diario de prioridades.
- **handoff + Obsidian 2.0:** traspaso entre sesiones y entre IAs sin perder contexto.
