globalThis.Cloudflare = { compatibilityFlags: {} };
import fs from "node:fs";
const A = fs.readFileSync("cf_acc","utf8").trim();
globalThis.Cloudflare={compatibilityFlags:{}};
const mod = await import("./obs_check.mjs");
const w = mod.default;
// R2 falso en memoria
const store = new Map();
const mkObj = (k, v) => ({ key: k, etag: String(v.etag), size: v.data.length, uploaded: v.t, customMetadata: v.cm, httpMetadata: v.hm,
  text: async () => Buffer.from(v.data).toString("utf8"), json: async () => JSON.parse(Buffer.from(v.data).toString("utf8")),
  arrayBuffer: async () => { const b = Buffer.from(v.data); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); }, body: Buffer.from(v.data) });
let et = 0;
const NOTAS = {
  async get(k) { const v = store.get(k); return v ? mkObj(k, v) : null; },
  async put(k, data, o = {}) { let buf = typeof data === "string" ? Buffer.from(data) : Buffer.from(data instanceof ArrayBuffer ? new Uint8Array(data) : new Uint8Array(data.buffer, data.byteOffset, data.byteLength)); store.set(k, { data: buf, etag: ++et, t: new Date(), cm: o.customMetadata, hm: o.httpMetadata }); },
  async delete(k) { for (const x of [].concat(k)) store.delete(x); },
  async list({ prefix = "" } = {}) { return { objects: [...store.keys()].filter(k => k.startsWith(prefix)).map(k => mkObj(k, store.get(k))), truncated: false }; },
};
const AI = { async run(model, input) {
  if (!model.includes("bge")) throw new Error("no");
  const { execFileSync } = await import("node:child_process");
  const out = execFileSync("curl", ["-s", "-X", "POST", `https://api.cloudflare.com/client/v4/accounts/${A}/ai/run/${model}`, "-H", "Content-Type: application/json", "--data-binary", "@-"], { input: JSON.stringify(input), maxBuffer: 1e8 });
  return JSON.parse(out).result; } };
const K = "c".repeat(40), KG = "g".repeat(40);
const env = { CLAVE: K, LLAVE_GEMINI: KG, NOTAS, AI };
const ctx = { waitUntil: (p) => pend.push(p) }; let pend = [];
const notas = {
  "memoria/monetizacion-redes.md": "# Monetizar\nRequisitos para ganar dinero en YouTube, TikTok y Facebook: 1000 suscriptores, 4000 horas de reproducción.",
  "materias/derecho-mercantil/historia.md": "# Derecho mercantil\nTítulos de crédito, pagaré, letra de cambio y cheque para el examen del profe.",
  "proyectos/kubo-studio.md": "# Kubo Studio\nApp de animación 3D con Blender para el personaje Kubo.",
  "buzon/recados/2026-12-08 1308 - presentacion de GEMINI.md": "**De:** GEMINI\n**Para:** Todas las IAs\n**Estado:** abierto\n\nHola a todas.",
  "buzon/recados/2026-12-08 1400 - para Astro.md": "**De:** Claude\n**Para:** Astro\n**Estado:** abierto\n\nHaz X.",
};
async function mcp(key, name, args) {
  const req = new Request(`https://x/mcp/${key}`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }) });
  const r = await w.fetch(req, env, ctx); await Promise.all(pend); pend = [];
  const j = await r.json(); return j.result ? j.result.content.map(c => c.text).join("\n[+]\n") : JSON.stringify(j);
}
for (const [r, t] of Object.entries(notas)) await mcp(r.includes("GEMINI") ? KG : K, "escribir_nota", { ruta: r, contenido: t });
const ix = await w.fetch(new Request("https://x/indexar", { method: "POST", headers: { "X-API-Key": K } }), env, ctx); fs.appendFileSync("obs_test.out", String(["indexar:", await ix.text()].join(" "))+"\n");
fs.appendFileSync("obs_test.out", String(["== buscar (Claude):\n" + await mcp(K, "buscar_notas", { texto: "cómo gano dinero con mis videos" })].join(" "))+"\n");
fs.appendFileSync("obs_test.out", String(["== buscar examen:\n" + await mcp(K, "buscar_notas", { texto: "cheque" })].join(" "))+"\n");
fs.appendFileSync("obs_test.out", String(["== leer kubo (Claude):\n" + await mcp(K, "leer_nota", { ruta: "proyectos/kubo-studio.md" })].join(" "))+"\n");
fs.appendFileSync("obs_test.out", String(["== Astro quien_soy (no tiene llave aquí -> usar GEMINI) mis_recados GEMINI:\n" + await mcp(KG, "mis_recados", {})].join(" "))+"\n");
fs.appendFileSync("obs_test.out", String(["== Claude leer recado:\n" + await mcp(K, "leer_nota", { ruta: "buzon/recados/2026-12-08 1308 - presentacion de GEMINI.md" })].join(" "))+"\n");
fs.appendFileSync("obs_test.out", String(["== Claude quien_soy despues:\n" + await mcp(K, "quien_soy", {})].join(" "))+"\n");
await mcp(KG, "agregar_a_nota", { ruta: "buzon/recados/2026-12-08 1400 - para Astro.md", contenido: "Respuesta de Gemini" });
fs.appendFileSync("obs_test.out", String(["== Claude tras respuesta de GEMINI a su recado:\n" + await mcp(K, "quien_soy", {})].join(" "))+"\n");
fs.appendFileSync("obs_test.out", String(["== donde_guardo:\n" + await mcp(K, "donde_guardo", { descripcion: "resumen del chat de hoy sobre el examen de derecho mercantil" })].join(" "))+"\n");
fs.appendFileSync("obs_test.out", String(["== listar:\n" + await mcp(K, "listar_notas", {})].join(" "))+"\n");
fs.appendFileSync("obs_test.out", String(["== escribir interna:\n" + await mcp(K, "escribir_nota", { ruta: "_buzon/x.md", contenido: "x" })].join(" "))+"\n");
