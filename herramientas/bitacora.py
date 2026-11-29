#!/usr/bin/env python3
"""Bitácora de errores y aprendizajes: la memoria de la mejora continua.

Cada vez que algo falla (y cuando se arregla), se anota aquí. improve.py la lee y avisa de los errores que SE REPITEN
y de los que siguen sin arreglo, con la idea de cómo resolverlos (bottleneck.py / solutions.py / kit.py).

    python3 herramientas/bitacora.py error "wrangler" "modelo @cf/meta/llama-3.1-8b-instruct retirado" --arreglo "lista de modelos"
    python3 herramientas/bitacora.py aprendizaje "vidIQ" "en videos de 2 h pone mal los minutos: corregir con SRT de YTAPI"
    python3 herramientas/bitacora.py resuelto "Kubo" "Faltan: partículas"   # un pendiente viejo ya hecho: no se recomienda más
    python3 herramientas/bitacora.py ver               # lo último
    python3 herramientas/bitacora.py repetidos         # errores que salieron 2+ veces (lo que hay que arreglar de raíz)

Guarda en registros/errores.jsonl (una línea JSON por evento). Nunca guarda claves: si el texto parece una llave, se tapa.
"""
import json, re, sys, datetime as dt
from collections import Counter
from pathlib import Path

ARCH = Path(__file__).resolve().parent.parent / "registros" / "errores.jsonl"
LLAVE = re.compile(r"(AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|[A-Fa-f0-9]{40,}|Bearer\s+\S{16,})")


def limpia(t):
    return LLAVE.sub("[llave tapada]", t or "")[:400]


def firma(e):
    """Lo esencial del error, para agrupar los que son el mismo aunque cambien detalles: la herramienta y las 2
    primeras palabras con sentido del texto (los números se vuelven N)."""
    pal = [w for w in re.findall(r"[a-záéíóúñ0-9]+", re.sub(r"\d+", "n", e.get("texto", "").lower()))
           if w not in ("el", "la", "de", "en", "con", "y", "a", "un", "una", "del", "los", "las")][:2]
    return e.get("herramienta", "").lower() + " · " + " ".join(pal)


def leer():
    if not ARCH.exists():
        return []
    return [json.loads(l) for l in ARCH.read_text().splitlines() if l.strip()]


def main():
    a = sys.argv[1:]
    if not a or a[0] in ("-h", "--help"):
        sys.exit(__doc__)
    arreglo = ""
    if "--arreglo" in a:                      # se saca primero, vaya donde vaya
        i = a.index("--arreglo")
        arreglo = a[i + 1] if i + 1 < len(a) else ""
        a = a[:i] + a[i + 2:]
    if a[0] in ("error", "aprendizaje", "resuelto") and len(a) >= 3:
        e = {"t": dt.datetime.now().isoformat(timespec="minutes"), "tipo": a[0], "herramienta": limpia(a[1]),
             "texto": limpia(a[2]), "arreglo": limpia(arreglo)}
        ARCH.parent.mkdir(parents=True, exist_ok=True)
        with ARCH.open("a", encoding="utf-8") as f:
            f.write(json.dumps(e, ensure_ascii=False) + "\n")
        print("Anotado:", e["tipo"], "·", e["herramienta"])
    elif a[0] == "ver":
        for e in leer()[-15:]:
            print(f"{e['t']} {e['tipo']:<11} {e['herramienta']:<14} {e['texto'][:80]}{' → ' + e['arreglo'][:50] if e.get('arreglo') else ''}")
    elif a[0] == "repetidos":
        es = [e for e in leer() if e["tipo"] == "error"]
        c = Counter(firma(e) for e in es)
        for f, n in c.most_common():
            if n < 2: break
            ult = [e for e in es if firma(e) == f][-1]
            print(f"{n}× {ult['herramienta']}: {ult['texto'][:90]}{'  (arreglo: ' + ult['arreglo'][:60] + ')' if ult.get('arreglo') else '  ⚠️ sin arreglo'}")
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
