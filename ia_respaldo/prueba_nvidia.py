#!/usr/bin/env python3
"""Prueba una IA de respaldo servida por NVIDIA (API compatible con OpenAI).

No lleva clave: el proxy de la sesión añade la cabecera Authorization al llamar
a integrate.api.nvidia.com. Si lo ejecutas fuera de ese proxy, define la variable
NVIDIA_API_KEY y se usará como Bearer.

Uso:
    python3 prueba_nvidia.py                      # prueba los modelos por defecto
    python3 prueba_nvidia.py modelo1 modelo2      # prueba modelos concretos
"""
import json
import os
import ssl
import sys
import time
import urllib.error
import urllib.request

URL = "https://integrate.api.nvidia.com/v1/chat/completions"
MODELOS_POR_DEFECTO = [
    "nvidia/nemotron-3.5-bolt-e4b",
    "stepfun-ai/step-5-preview",
    "mistralai/mistral-large-4-1t-a52b",
]
PROMPT = "En una frase, ¿qué es una IA de respaldo?"


def llamar(modelo: str, timeout: int = 90) -> dict:
    cuerpo = json.dumps({
        "model": modelo,
        "messages": [{"role": "user", "content": PROMPT}],
        # Los modelos de razonamiento gastan tokens pensando: 600 deja margen.
        "max_tokens": 600,
        "temperature": 0.2,
    }).encode("utf-8")
    cabeceras = {"Content-Type": "application/json"}
    clave = os.environ.get("NVIDIA_API_KEY")
    if clave:
        cabeceras["Authorization"] = f"Bearer {clave}"

    peticion = urllib.request.Request(URL, data=cuerpo, headers=cabeceras, method="POST")
    inicio = time.time()
    try:
        with urllib.request.urlopen(peticion, timeout=timeout, context=ssl.create_default_context()) as r:
            datos = json.loads(r.read().decode("utf-8"))
            estado = r.status
    except urllib.error.HTTPError as e:
        return {"modelo": modelo, "estado": e.code, "segundos": round(time.time() - inicio, 1),
                "error": e.read().decode("utf-8", "replace")[:300]}
    except Exception as e:  # timeout, red, TLS...
        return {"modelo": modelo, "estado": "sin respuesta", "segundos": round(time.time() - inicio, 1),
                "error": repr(e)[:300]}

    eleccion = datos["choices"][0]
    mensaje = eleccion.get("message") or {}
    return {
        "modelo": modelo,
        "estado": estado,
        "segundos": round(time.time() - inicio, 1),
        "respuesta": (mensaje.get("content") or "").strip(),
        "razonamiento": bool(mensaje.get("reasoning_content") or mensaje.get("reasoning")),
        "fin": eleccion.get("finish_reason"),
        "tokens": (datos.get("usage") or {}).get("total_tokens"),
    }


def main() -> int:
    modelos = sys.argv[1:] or MODELOS_POR_DEFECTO
    correctos = 0
    for modelo in modelos:
        r = llamar(modelo)
        if "respuesta" in r and r["respuesta"]:
            correctos += 1
            print(f"[OK]    {modelo} ({r['segundos']}s, fin={r['fin']}, tokens={r['tokens']})")
            print(f"        {r['respuesta'][:300]}")
        else:
            print(f"[FALLO] {modelo} ({r['segundos']}s) estado={r['estado']} {r.get('error', 'sin contenido')}")
    print(f"\n{correctos}/{len(modelos)} modelos respondieron con contenido.")
    return 0 if correctos else 1


if __name__ == "__main__":
    sys.exit(main())
