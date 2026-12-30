# treg y Scrapling frente a Firecrawl y Apify, para bajar videos de YouTube (30 dic 2026)

**Conclusion:** ninguno de los dos mejora lo que hay. Orden: Firecrawl -> Apify -> atajo de iPhone. No se integraron.

| | Que es | ¿Baja YouTube? | Costo |
|---|---|---|---|
| Firecrawl | Servicio: lee webs y entrega el video hecho | Si, probado (1 video) | 5 creditos por video, 1.000 al mes gratis |
| Apify | Tienda de robots de scraping | Si, segun la prueba de Claude Cowork | ~0,0017 USD por video, 5 USD al mes gratis |
| treg (superdesigndev) | Mostrador unico: una cuenta y saldo para miles de herramientas de otros | Solo enlaces, no el archivo; pueden dar 403 desde otra red | Cuenta obligatoria; 1 USD al empezar; 0,001-0,004 USD por llamada |
| Scrapling (D4Vinci) | Libreria de Python para leer webs desde nuestra maquina | No tiene descargador; YouTube la bloqueo | Gratis, BSD-3 |

## Que se ejecuto
- **treg** (commit 545e9aa): CLI compilado y ejecutado sin telemetria. `catalog search` y `catalog get` funcionan sin cuenta; `call`, incluso con `:free`, da 401. Pruebas del CLI: todos los paquetes bien menos `internal/api` (`TestEnvironmentWinsAndLoopbackIsDirect`, sobre proxies; aqui hay uno, causa no comprobada). El servidor no se levanto.
- **Scrapling 0.5.4** (commit 5ada7ab): peticion normal, 10 citas en quotes.toscrape.com; con navegador, 10 en la version JS. Pruebas de parser, core y spiders: 788 bien y 2 mal, porque falta el navegador de patchright.
- **YouTube con Scrapling:** peticion normal, sin disfraz -> 429 y pagina `google.com/sorry` («no soy un robot»). Una sola prueba. No se usaron las funciones para saltar controles: es norma nuestra.

## Por que treg no sirve de respaldo
Sus herramientas de YouTube son de TikHub (`youtube-web-v2-get-video-streams`, `-v2`, `get-signed-stream-url`). TikHub avisa: «a different downloader exit may receive 403». Recomienda su V3, que exige un proxy residencial propio (se paga aparte) y no esta en el catalogo de treg de ese commit. Ademas suele entregar imagen y sonido por separado. No probado con una llamada real: hace falta cuenta.

## Para que si valdrian
- Scrapling: leer gratis webs que lo permitan. Trae `ShopifySpider` para productos de tiendas Shopify publicas (documentado, no probado).
- treg: probar por centavos una API sin suscribirse. Su CLI manda estadisticas de uso (se apaga con `TREG_TELEMETRY=0`). `treg upload` sube claves `.env`: no usarlo. Licencia Apache 2.0 con limite: no se puede revender como servicio.
- Cuidado: `pip install treg` instala OTRO proyecto.

Fuentes: https://github.com/superdesigndev/treg · https://github.com/D4Vinci/Scrapling · https://docs.tikhub.io/419083092e0 · https://docs.tikhub.io/517800935e0
