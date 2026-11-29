#!/usr/bin/env python3
"""Respaldo de IA (versión propia de freellmapi): Gemini → si da 429 o falla → Workers AI de Cloudflare (gratis).

    python3 herramientas/ia_respaldo.py "resume esto en 3 puntos: ..."
    python3 herramientas/ia_respaldo.py --json "..."          # {"texto", "proveedor", "intentos"}

    from ia_respaldo import preguntar
    r = preguntar("...")      # r["texto"], r["proveedor"]

Llaves (nunca se escriben aquí):
  - Gemini: GEMINI_API_KEY en el entorno o en ~/.config/watch/.env (si no hay, se salta).
  - Workers AI: CLOUDFLARE_API_TOKEN (en la nube de Claude lo pone el proxy: «proxy-injected»).
Si un modelo de Workers AI se retira, pasa solo al siguiente de la lista.
"""
import json, os, sys, urllib.error, urllib.request
from pathlib import Path

CUENTA_CF = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "73e77f7d8385b30a95f3ca5f7c00f86a")
MODELOS_CF = ["@cf/meta/llama-4-scout-17b-16e-instruct", "@cf/mistralai/mistral-small-3.1-24b-instruct",
              "@cf/google/gemma-4-26b-a4b-it"]
MODELO_GEMINI = os.environ.get("GEMINI_VIDEO_MODEL", "gemini-3.8-flash")


def _llave_gemini():
    if os.environ.get("GEMINI_API_KEY"):
        return os.environ["GEMINI_API_KEY"]
    f = Path.home() / ".config" / "watch" / ".env"
    if f.exists():
        for ln in f.read_text().splitlines():
            if ln.startswith("GEMINI_API_KEY="):
                return ln.split("=", 1)[1].strip().strip('"\'')
    return None


def _post(url, datos, headers, timeout=60):
    req = urllib.request.Request(url, data=json.dumps(datos).encode(), headers={"Content-Type": "application/json", **headers})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        return e.code, None
    except Exception as e:
        return None, str(e)


def preguntar(pregunta, max_tokens=800):
    intentos = []
    k = _llave_gemini()
    if k:
        st, d = _post(f"https://generativelanguage.googleapis.com/v1beta/models/{MODELO_GEMINI}:generateContent?key={k}",
                      {"contents": [{"parts": [{"text": pregunta}]}], "generationConfig": {"maxOutputTokens": max_tokens}}, {})
        if st == 200 and isinstance(d, dict):
            t = "".join(p.get("text", "") for p in (d.get("candidates") or [{}])[0].get("content", {}).get("parts", [])).strip()
            if t:
                return {"texto": t, "proveedor": f"Gemini ({MODELO_GEMINI})", "intentos": intentos + ["gemini: ok"]}
        intentos.append(f"gemini: {st}{' (sin cuota)' if st == 429 else ''}")
    else:
        intentos.append("gemini: sin llave")
    tok = os.environ.get("CLOUDFLARE_API_TOKEN", "proxy-injected")
    for m in MODELOS_CF:
        st, d = _post(f"https://api.cloudflare.com/client/v4/accounts/{CUENTA_CF}/ai/run/{m}",
                      {"messages": [{"role": "user", "content": pregunta}], "max_tokens": max_tokens},
                      {"Authorization": f"Bearer {tok}"}, timeout=90)
        r = (d or {}).get("result") if isinstance(d, dict) else None
        if st == 200 and r:
            crudo = r.get("response") or ((r.get("choices") or [{}])[0].get("message") or {}).get("content") or ""
            t = (crudo if isinstance(crudo, str) else json.dumps(crudo, ensure_ascii=False)).strip()
            if t:
                return {"texto": t, "proveedor": f"Workers AI ({m.split('/')[-1]}, gratis)", "intentos": intentos + [f"{m}: ok"]}
        intentos.append(f"{m.split('/')[-1]}: {st}")
    return {"texto": None, "proveedor": None, "intentos": intentos}


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if x != "--json"]
    if not a:
        sys.exit(__doc__)
    r = preguntar(" ".join(a))
    if "--json" in sys.argv:
        print(json.dumps(r, ensure_ascii=False, indent=1))
    else:
        print(r["texto"] or "No contestó ninguna IA.")
        print(f"\n— contestó: {r['proveedor']} · intentos: {' · '.join(r['intentos'])}", file=sys.stderr)
