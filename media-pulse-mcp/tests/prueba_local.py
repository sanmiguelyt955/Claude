"""Prueba de media-pulse-mcp SIN gastar créditos: un ScrapeCreators falso que responde con los ejemplos oficiales
de su OpenAPI y una bóveda de Obsidian temporal. Uso: python tests/prueba_local.py"""
import json, os, sys, tempfile, threading, asyncio
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from urllib.parse import urlparse

AQUI = Path(__file__).resolve().parent
EJ = json.loads((AQUI / "ejemplos_scrapecreators.json").read_text(encoding="utf-8"))
llamadas = []


class Falso(BaseHTTPRequestHandler):
    def do_GET(self):
        ruta = urlparse(self.path).path
        llamadas.append((ruta, self.headers.get("x-api-key")))
        cuerpo = EJ.get(ruta)
        self.send_response(200 if cuerpo is not None else 404)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(cuerpo if cuerpo is not None else {"error": "no hay ejemplo"}).encode())

    def log_message(self, *a):
        pass


srv = HTTPServer(("127.0.0.1", 0), Falso)
threading.Thread(target=srv.serve_forever, daemon=True).start()
boveda = tempfile.mkdtemp(prefix="boveda_")
os.environ.update(SCRAPECREATORS_API_KEY="clave-de-prueba", SCRAPECREATORS_BASE_URL=f"http://127.0.0.1:{srv.server_port}",
                  OBSIDIAN_VAULT_PATH=boveda)
sys.path.insert(0, str(AQUI.parent))
import server as S  # noqa: E402

fallos = 0


def ver(nombre, cond, extra=""):
    global fallos
    fallos += 0 if cond else 1
    print(f"[{'OK' if cond else 'FALLA'}] {nombre} {extra}")


r = S.inspect_profile_metrics("tiktok", "@stoolpresidente", limit=5, topic_hint="prueba tiktok")
ver("TikTok perfil", r["perfil"]["seguidores"] is not None, f"seguidores={r['perfil']['seguidores']} posts={len(r['posts'])}")
ver("TikTok vistas por post", any(p["vistas"] for p in r["posts"]), str([p["vistas"] for p in r["posts"]]))
ver("Nota de perfil guardada", r["obsidian"]["guardado"], r["obsidian"].get("ruta_en_boveda", ""))
r2 = S.inspect_profile_metrics("tiktok", "stoolpresidente", limit=3)
nota = Path(r2["obsidian"]["ruta"]).read_text(encoding="utf-8")
ver("Perfil: la 2.ª consulta va arriba y no borra la 1.ª", nota.count("## Análisis del") == 2 and nota.startswith("# @"))
ver("Cabecera Etiquetas/Alias", "\nEtiquetas: #" in nota and "\nAlias: " in nota)
alias = nota.split("\nAlias: ", 1)[1].split("\n", 1)[0].split(", ")
ver("Entre 5 y 8 alias", 5 <= len(alias) <= 8, str(alias))

for plat, perfil in (("instagram", "natgeo"), ("youtube", "@MrBeast"), ("facebook", "https://www.facebook.com/zuck")):
    r = S.inspect_profile_metrics(plat, perfil, limit=5, save_to_obsidian=True)
    if "error" in r:
        ver(f"{plat} perfil", False, r["error"])
        continue
    ver(f"{plat} perfil", True, f"seguidores={r['perfil']['seguidores']} posts={len(r['posts'])} vistas={[p['vistas'] for p in r['posts']][:5]}")

segs, err = S._transcripcion_sc("tiktok", "https://www.tiktok.com/@x/video/1")
ver("Transcripción TikTok (WEBVTT)", bool(segs) and not err, str(segs[:2]))
c = S.inspect_post_comments("https://www.tiktok.com/@x/video/1", limit=5, topic_hint="comentarios prueba")
ver("Comentarios TikTok", bool(c.get("comentarios")) and c["comentarios"][0]["texto"], str(c.get("comentarios", [])[:1]))
cat = S.external_catalog_lookup("youtube/channel/shorts", {"handle": "MrBeast"}, topic_hint="shorts de prueba")
ver("Consulta libre (v1 por defecto)", llamadas[-1][0] == "/v1/youtube/channel/shorts" and cat.get("resumen_lista"))
ver("La llave va en x-api-key", all(k == "clave-de-prueba" for _, k in llamadas))
ver("Endpoint con trampa rechazado", "error" in S.external_catalog_lookup("../v1/x?y=1", {}))
saldo = S.scrapecreators_credit_balance()
ver("Saldo de créditos", "error" not in saldo, str(saldo))

indice = Path(boveda, "investigacion-redes", "_Indice-Investigacion.md").read_text(encoding="utf-8")
filas = [l for l in indice.splitlines() if l.startswith("| 20")]
ver("Índice con una fila por nota", len(filas) >= 6, f"{len(filas)} filas")
print("Bóveda de prueba:", boveda)
for f in sorted(Path(boveda).rglob("*.md")):
    print("  -", f.relative_to(boveda))

# Sin bóveda (modo nube): devuelve la nota para guardarla con el conector Obsidian 2.0
os.environ["OBSIDIAN_VAULT_PATH"] = ""
r = S.inspect_profile_metrics("tiktok", "stoolpresidente", limit=2)
ver("Modo nube devuelve la nota", not r["obsidian"]["guardado"] and r["obsidian"]["nota_markdown"].startswith("# @"))

# Sin llave: mensaje claro
os.environ["SCRAPECREATORS_API_KEY"] = ""
ver("Sin llave: dice dónde ponerla", ".env" in S.scrapecreators_credit_balance().get("error", ""))


async def lista():
    from fastmcp import Client
    async with Client(S.mcp) as cl:
        return [t.name for t in await cl.list_tools()]

ver("Herramientas MCP", len(asyncio.run(lista())) == 6)
print("\nRESULTADO:", "todo bien" if not fallos else f"{fallos} fallo(s)")
sys.exit(1 if fallos else 0)
