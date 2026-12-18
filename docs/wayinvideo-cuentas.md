# WayinVideo: varias cuentas, un conector por cuenta (18 dic 2026)

Mismo método que `vidiq-cuentas`: un Worker de Cloudflare con una ruta distinta por cuenta.

- Worker: `wayinvideo-cuentas` (código en `workers/wayinvideo-cuentas/index.js`).
- Base: https://wayinvideo-cuentas.sanmiguelyt955.workers.dev
- Ruta de cada conector: `/<cuenta>/mcp/<LLAVE>`. La LLAVE es el secreto `LLAVE` del Worker (NO está en el repo ni en Obsidian; Sanmi la tiene en el chat de esta sesión).
- No guarda claves de WayinVideo. Cada cuenta inicia sesión (OAuth) en su navegador al conectar el conector; el Worker solo reenvía el registro, la autorización, el token y las llamadas a https://wayinvideo-api.wayin.ai/open/mcp.
- Al conectar cada cuenta: usar ventana de incógnito o cerrar sesión de WayinVideo antes, para que no reutilice la cuenta anterior.
- Conector ya existente (OAuth directo, sin Worker): «WayinVideo - Sanmiguelyt955» = cuenta sanmiguelyt955@gmail.com.
- Verificado 18 dic: el Worker responde, rechaza llaves malas (404), pide sesión (401 con metadatos) y el registro OAuth pasa a WayinVideo. Falta probar el inicio de sesión completo con una segunda cuenta.

## Nombres de los conectores (mismos que vidIQ)
WayinVideo-Firmo, WayinVideo-Aprendertrading777, -Automatizaciones777, -Burneracsanmillonario, -Luffybloom777, -Mejoresreposdegithub777, -Noticiasia777, -Sanmiguelyt3, -Viewshortsfactory777, -Walllife7.
Ruta de cada uno: `/<nombre en minúsculas>/mcp/<LLAVE>` (la LLAVE no está en el repo). La cuenta real depende del inicio de sesión (usar incógnito). Estado 18 dic: ninguno de los 10 conectado todavía; solo el directo «WayinVideo - Sanmiguelyt955».

Cambio 18 dic 2026: el conector que iba a ser «WayinVideo-Dolaai2608» se llama **«WayinVideo-Firmo»** (ruta `/firmo/mcp/<LLAVE>`). El de vidIQ sigue siendo VidIQ-Dolaai2608.

## Estado 18 dic 2026 (verificado con get_account_status)
Conectados en la cuenta correcta: Sanmiguelyt955 (directo), Automatizaciones777, Burneracsanmillonario, Aprendertrading777. Método del Worker probado con inicio de sesión completo.
Faltan: Firmo, Luffybloom777, Mejoresreposdegithub777, Noticiasia777, Sanmiguelyt3, Viewshortsfactory777, Walllife7. Pendiente revisar créditos y plan de cada cuenta antes de gastar.

## Actualización 18 dic 2026: los 11 conectores conectados
Verificados con get_account_status, todos con sesión válida: Sanmiguelyt955 (directo), Automatizaciones777, Burneracsanmillonario, Aprendertrading777, Firmo, LuffyBloom777, MejoresreposdeGithub777, NoticiasIA777, Sanmiguelyt3, ViewShortsFactory777, Walllife7.
Nota: la cuenta de WayinVideo «Firmo» es una cuenta propia de Firmo, no la de vidIQ Dolaai2608. Los correos de cada cuenta están solo en Obsidian.
Pendiente: créditos/plan de cada cuenta y qué cuenta se usa para qué.

## Plan de cada cuenta (18 dic 2026)
Las 11 cuentas: un solo espacio propio (OWNER, 1 asiento), plan **free**. Sin plan de pago no se puede publicar en redes ni usar música en montajes. Créditos restantes: el conector no tiene función de saldo, hay que verlos en la web de cada cuenta. No se gastó ningún crédito.

Créditos (dato de Sanmi, 18 dic 2026, no verificado con el conector): 100 créditos en cada una de las 11 cuentas (≈1,100 en total), todas en plan free. Ninguno gastado todavía.
