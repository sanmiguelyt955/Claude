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
