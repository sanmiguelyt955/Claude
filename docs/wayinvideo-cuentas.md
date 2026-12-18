# WayinVideo: varias cuentas, un conector por cuenta (18 dic 2026)

Mismo método que `vidiq-cuentas`: un Worker de Cloudflare con una ruta distinta por cuenta.

- Worker: `wayinvideo-cuentas` (código en `workers/wayinvideo-cuentas/index.js`).
- Base: https://wayinvideo-cuentas.sanmiguelyt955.workers.dev
- Ruta de cada conector: `/<cuenta>/mcp/<LLAVE>`. La LLAVE es el secreto `LLAVE` del Worker (NO está en el repo ni en Obsidian; Sanmi la tiene en el chat de esta sesión).
- No guarda claves de WayinVideo. Cada cuenta inicia sesión (OAuth) en su navegador al conectar el conector; el Worker solo reenvía el registro, la autorización, el token y las llamadas a https://wayinvideo-api.wayin.ai/open/mcp.
- Al conectar cada cuenta: usar ventana de incógnito o cerrar sesión de WayinVideo antes, para que no reutilice la cuenta anterior.
- Conector ya existente (OAuth directo, sin Worker): «WayinVideo - Sanmiguelyt955» = cuenta sanmiguelyt955@gmail.com.
- Verificado 18 dic: el Worker responde, rechaza llaves malas (404), pide sesión (401 con metadatos) y el registro OAuth pasa a WayinVideo. Falta probar el inicio de sesión completo con una segunda cuenta.
