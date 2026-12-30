# reverse-api-engineer (rae): convierte una web en un programa que saca sus datos (30 dic 2026)
Video: https://youtube.com/shorts/877rs8OYNo4 (Soltane Yousfi, 39,7 s). Bajado con Apify; 1.189 cuadros a 30 fps, 8 hojas de 8 vistas, media -16,5 dB, sin silencios.
Repo: https://github.com/kalil0321/reverse-api-engineer · v0.20.0 · MIT · Python 3.11+ y Node 20.19+.

**Que hace:** se le dice que datos quieres y de que pagina; un agente mira como la pagina pide sus datos y escribe un programa que los pide igual.

## Ejecutado (contenedor, carpeta HOME aparte, `--headless --sandbox --max-cost 0.50`, Sonnet 5.6)
| Prueba | Tiempo | Costo que calcula rae | Resultado |
|---|---|---|---|
| quotes.toscrape.com | 54 s | 0,27 USD | 100 citas de 100, comprobado aparte |
| Steam, el ejemplo del video | 75 s | 0,33 USD | 100 juegos; jugadores contrastados con el contador oficial en 9 |

- El video enseña 0,11 USD y 1 min 02 s para Steam, con Sonnet 5.5.
- Una vez creado, el programa se usa sin IA ni costo.
- **El navegador no se probo:** Chrome no arranca como root en este contenedor. En las dos pruebas el agente lo resolvio con peticiones normales.
- Pruebas del repo: 6.422 bien y 6 mal. 4 por no instalar el extra `copilot`; 2 (parar un comando y un codigo de error) sin causa confirmada.

## Cuidado
- Sin `--sandbox`, el agente de Claude corre con `bypassPermissions` (no pide permiso). Usar siempre `--sandbox` (pide `bubblewrap` y `socat`) y `--max-cost`.
- `chrome-mcp` sin `--headless` usa el Chrome propio con las sesiones abiertas.
- No se vio telemetria al buscarla en el codigo; no es una auditoria.
- Si la web cambia, el programa se rompe. Mirar las condiciones de cada web; no usarlo para saltar bloqueos.

## Veredicto
Funciona. No instalarlo fijo: las tiendas Shopify suelen dar `/products.json`, y ya hay conectores para AliExpress, Meta y YouTube. Sirve para una web publica sin API que haya que consultar muchas veces.

    uv tool install reverse-api-engineer
    reverse-api-engineer agent -p "<datos>" -u "<web>" --headless --sandbox --max-cost 0.50
