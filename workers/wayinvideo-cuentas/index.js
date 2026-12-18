// wayinvideo-cuentas: una ruta distinta por cuenta; el inicio de sesión (OAuth) lo hace cada cuenta en WayinVideo.
// Uso: /<cuenta>/mcp/<llave>   (la llave es el secreto LLAVE del Worker; no hay claves de WayinVideo guardadas aquí)
const WAYIN = "https://wayinvideo-api.wayin.ai/open/mcp";
const AUTH = "https://wayinvideo-api.wayin.ai/mcp/oauth/authorize";
const TOKEN = "https://wayinvideo-api.wayin.ai/mcp/oauth/token";
const REGISTRO = "https://wayinvideo-api.wayin.ai/mcp/oauth/register";
const IDA = ["content-type", "accept", "mcp-session-id", "mcp-protocol-version", "last-event-id"];
const VUELTA = ["content-type", "mcp-session-id", "mcp-protocol-version", "cache-control"];
function iguales(a, b) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
function json(status, data) { return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8" } }); }
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const base = url.origin;
    if (url.pathname.startsWith("/.well-known/oauth-protected-resource")) {
      const resto = url.pathname.slice("/.well-known/oauth-protected-resource".length);
      return json(200, { resource: base + resto, authorization_servers: [base], scopes_supported: ["mcp"], bearer_methods_supported: ["header"] });
    }
    if (url.pathname.startsWith("/.well-known/oauth-authorization-server") || url.pathname.startsWith("/.well-known/openid-configuration")) {
      return json(200, {
        issuer: base, authorization_endpoint: base + "/oauth/authorize", token_endpoint: base + "/oauth/token",
        registration_endpoint: base + "/oauth/register", response_types_supported: ["code"],
        grant_types_supported: ["authorization_code"], token_endpoint_auth_methods_supported: ["none"],
        code_challenge_methods_supported: ["S256"], scopes_supported: ["mcp"]
      });
    }
    if (url.pathname === "/oauth/register" && request.method === "POST") {
      const r = await fetch(REGISTRO, { method: "POST", headers: { "content-type": "application/json" }, body: await request.text() });
      return new Response(r.body, { status: r.status, headers: { "content-type": r.headers.get("content-type") || "application/json" } });
    }
    if (url.pathname === "/oauth/authorize") {
      const destino = new URL(AUTH);
      url.searchParams.forEach((v, k) => destino.searchParams.set(k, k === "resource" ? WAYIN : v));
      return Response.redirect(destino.toString(), 302);
    }
    if (url.pathname === "/oauth/token" && request.method === "POST") {
      const form = new URLSearchParams(await request.text());
      if (form.has("resource")) form.set("resource", WAYIN);
      const r = await fetch(TOKEN, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" }, body: form.toString() });
      return new Response(r.body, { status: r.status, headers: { "content-type": r.headers.get("content-type") || "application/json", "cache-control": "no-store" } });
    }
    const partes = url.pathname.split("/").filter(Boolean);
    if (partes.length === 0) return new Response("WayinVideo Cuentas: ok. Usa /<cuenta>/mcp/<llave>.\n");
    if (partes.length !== 3 || partes[1] !== "mcp") return json(404, { error: "No encontrado." });
    const acceso = env.LLAVE || "";
    if (!acceso || !iguales(partes[2], acceso)) return json(404, { error: "No encontrado." });
    const token = request.headers.get("authorization");
    const pedirSesion = () => new Response(JSON.stringify({ error: "Inicia sesión con WayinVideo." }), { status: 401, headers: {
      "content-type": "application/json",
      "www-authenticate": `Bearer resource_metadata="${base}/.well-known/oauth-protected-resource${url.pathname}"`
    } });
    if (!token) return pedirSesion();
    const cab = new Headers();
    for (const h of IDA) { const v = request.headers.get(h); if (v) cab.set(h, v); }
    cab.set("authorization", token);
    const hayCuerpo = !["GET", "HEAD"].includes(request.method);
    const r = await fetch(WAYIN, { method: request.method, headers: cab, body: hayCuerpo ? request.body : undefined });
    if (r.status === 401) return pedirSesion();
    const v = new Headers();
    for (const h of VUELTA) { const x = r.headers.get(h); if (x) v.set(h, x); }
    return new Response(r.body, { status: r.status, headers: v });
  }
};
