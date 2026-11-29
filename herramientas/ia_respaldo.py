#!/usr/bin/env python3
"""IA con respaldo, versión propia (inspirada en awesome-free-llm-apis): prueba las IAs GRATIS de la MEJOR a la PEOR y
contesta la primera que responda. Nunca usa planes de pago ni proveedores que revenden modelos cerrados.

    python3 herramientas/ia_respaldo.py "resume esto en 3 puntos: ..."
    python3 herramientas/ia_respaldo.py --json "..."       # {"texto", "proveedor", "intentos"}
    python3 herramientas/ia_respaldo.py --lista            # el orden y qué llave usa cada una

    from ia_respaldo import preguntar
    r = preguntar("...")      # r["texto"], r["proveedor"]

Orden (de mejor a peor, 29 nov 2026; se revisa con el vigía):
  1 Gemini · 2 NVIDIA NIM · 3 OpenRouter (:free) · 4 GitHub Models · 5 Groq · 6 Mistral · 7 Cohere (no comercial)
  8 OVHcloud (sin llave, 2 por minuto) · 9 Workers AI (Cloudflare) · 10 Kilo (sin llave, enrutador gratis)
Llaves: nunca se escriben aquí. En la nube de Claude las pone el proxy (formulario seguro); fuera, variables de entorno.
Si falta la llave, el proveedor contesta 401 y se salta en menos de un segundo. Cada proveedor escoge solo su mejor
modelo de los que ofrezca ese día (lista /models, guardada 1 día en ~/.cache/ia_respaldo.json).
"""
import json, os, sys, time, urllib.error, urllib.request
from pathlib import Path

CUENTA_CF = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "73e77f7d8385b30a95f3ca5f7c00f86a")
MODELO_GEMINI = os.environ.get("GEMINI_VIDEO_MODEL", "gemini-3.8-flash")
CACHE = Path.home() / ".cache" / "ia_respaldo.json"

# (nombre, base OpenAI-compatible, variable de la llave o None si no pide, modelos preferidos en orden: trozos del id)
PROVEEDORES = [
    ("NVIDIA NIM", "https://integrate.api.nvidia.com/v1", "NVIDIA_API_KEY",
     ["kimi-k3", "mistral-large-4", "nemotron-3-ultra", "glm-5", "deepseek", "qwen3"]),
    ("OpenRouter", "https://openrouter.ai/api/v1", "OPENROUTER_API_KEY",
     ["deepseek-v4:free", "qwen3.5:free", "deepseek", ":free"]),
    ("GitHub Models", "https://models.github.ai/inference", "GITHUB_MODELS_TOKEN",
     ["gpt-5", "gpt-4.1", "deepseek", "llama"]),
    ("Groq", "https://api.groq.com/openai/v1", "GROQ_API_KEY",
     ["gpt-oss-120b", "kimi", "llama-3.3-70b", "llama"]),
    ("Mistral", "https://api.mistral.ai/v1", "MISTRAL_API_KEY",
     ["mistral-large", "mistral-medium", "mistral-small"]),
    ("Cohere", "https://api.cohere.ai/compatibility/v1", "COHERE_API_KEY",
     ["command-a-03", "command-a", "command-r-plus"]),
    ("OVHcloud", "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1", None,
     ["Qwen3.5-397B", "DeepSeek-V4", "gpt-oss-120b", "Llama-3_3-70B"]),
    ("Workers AI", f"https://api.cloudflare.com/client/v4/accounts/{CUENTA_CF}/ai/v1", "CLOUDFLARE_API_TOKEN",
     ["@cf/meta/llama-4-scout", "@cf/mistralai/mistral-small-3.1", "@cf/google/gemma-4"]),
    ("Kilo", "https://api.kilo.ai/api/gateway", None, ["kilo-auto/free"]),
]
# Workers AI no lista sus modelos por /v1/models: van fijos.
FIJOS = {"Workers AI": ["@cf/meta/llama-4-scout-17b-16e-instruct", "@cf/mistralai/mistral-small-3.1-24b-instruct",
                        "@cf/google/gemma-4-26b-a4b-it"], "Kilo": ["kilo-auto/free"]}


def _llave(var):
    if var is None:
        return None
    if os.environ.get(var):
        return os.environ[var]
    f = Path.home() / ".config" / "watch" / ".env"           # llaves locales opcionales
    if f.exists():
        for ln in f.read_text().splitlines():
            if ln.startswith(var + "="):
                return ln.split("=", 1)[1].strip().strip('"\'')
    return "proxy-injected"                                     # en la nube de Claude, el proxy pone la de verdad


def _http(url, datos=None, llave=None, timeout=60):
    h = {"Content-Type": "application/json", "User-Agent": "ia_respaldo/2"}
    if llave:
        h["Authorization"] = f"Bearer {llave}"
    req = urllib.request.Request(url, data=json.dumps(datos).encode() if datos is not None else None, headers=h)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        return e.code, None
    except Exception as e:
        return None, str(e)[:80]


def _modelos(nombre, base, llave, prefs):
    if nombre in FIJOS:
        return FIJOS[nombre], 200
    cache = {}
    try:
        cache = json.loads(CACHE.read_text())
    except Exception:
        pass
    c = cache.get(nombre)
    if c and time.time() - c["t"] < 86400:
        ids = c["ids"]
    else:
        st, d = _http(base + "/models", llave=llave, timeout=20)
        if st != 200 or not isinstance(d, dict):
            return [], st
        ids = [m.get("id", "") for m in d.get("data", [])]
        cache[nombre] = {"t": time.time(), "ids": ids}
        CACHE.parent.mkdir(parents=True, exist_ok=True)
        CACHE.write_text(json.dumps(cache))
    elegidos = []
    for p in prefs:                                             # el primer id que contenga cada preferencia
        for i in ids:
            if p.lower() in i.lower() and i not in elegidos:
                elegidos.append(i)
                break
    return elegidos[:2], 200


def _gemini(pregunta, max_tokens):
    k = _llave("GEMINI_API_KEY")
    st, d = _http(f"https://generativelanguage.googleapis.com/v1beta/models/{MODELO_GEMINI}:generateContent?key={k}",
                  {"contents": [{"parts": [{"text": pregunta}]}], "generationConfig": {"maxOutputTokens": max_tokens}})
    if st == 200 and isinstance(d, dict):
        t = "".join(p.get("text", "") for p in (d.get("candidates") or [{}])[0].get("content", {}).get("parts", [])).strip()
        if t:
            return t, "ok"
    return None, f"{st}{' (sin cuota)' if st == 429 else ''}"


def preguntar(pregunta, max_tokens=800):
    intentos = []
    t, st = _gemini(pregunta, max_tokens)
    if t:
        return {"texto": t, "proveedor": f"Gemini ({MODELO_GEMINI})", "intentos": ["Gemini: ok"]}
    intentos.append(f"Gemini: {st}")
    for nombre, base, var, prefs in PROVEEDORES:
        llave = _llave(var)
        mods, st = _modelos(nombre, base, llave, prefs)
        if not mods:
            intentos.append(f"{nombre}: {'sin llave' if st in (401, 403) else ('sin modelo preferido' if st == 200 else st)}")
            continue
        for m in mods:
            st, d = _http(base + "/chat/completions", {"model": m, "messages": [{"role": "user", "content": pregunta}],
                                                       "max_tokens": max_tokens}, llave=llave, timeout=90)
            msg = ((d or {}).get("choices") or [{}])[0].get("message") or {} if isinstance(d, dict) else {}
            texto = msg.get("content") or ""
            texto = (texto if isinstance(texto, str) else json.dumps(texto, ensure_ascii=False)).strip()
            if st == 200 and texto:
                return {"texto": texto, "proveedor": f"{nombre} ({m.split('/')[-1]}, gratis)",
                        "intentos": intentos + [f"{nombre}/{m}: ok"]}
            intentos.append(f"{nombre}/{m.split('/')[-1]}: {'sin llave' if st in (401, 403) else ('sin cuota' if st == 429 else st)}")
            if st in (401, 403):
                break
    return {"texto": None, "proveedor": None, "intentos": intentos}


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    if "--lista" in sys.argv:
        print("1. Gemini · llave GEMINI_API_KEY")
        for n, (nombre, base, var, _) in enumerate(PROVEEDORES, 2):
            print(f"{n}. {nombre} · {('llave ' + var) if var else 'sin llave'} · {base.split('/')[2]}")
        sys.exit()
    if not a:
        sys.exit(__doc__)
    r = preguntar(" ".join(a))
    if "--json" in sys.argv:
        print(json.dumps(r, ensure_ascii=False, indent=1))
    else:
        print(r["texto"] or "No contestó ninguna IA.")
        print(f"\n— contestó: {r['proveedor']} · intentos: {' · '.join(r['intentos'])}", file=sys.stderr)
