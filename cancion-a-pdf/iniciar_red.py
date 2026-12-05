"""Arranca la app para usarla desde el celular en la misma red Wi-Fi.

Muestra la dirección y un código QR: escanéalo con la cámara del celular.
Lo ejecutan los lanzadores `iniciar.bat` (Windows) e `iniciar.command` (Mac).
"""
from __future__ import annotations

import os
import socket
import sys


def ip_local() -> str | None:
    """IP del computador en la red local (la que usa para salir a internet)."""
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("10.255.255.255", 1))  # no envía nada: solo elige la interfaz
            ip = s.getsockname()[0]
    except OSError:
        return None
    return None if ip.startswith("127.") else ip


def mostrar_qr(url: str) -> None:
    try:
        import qrcode
    except ImportError:
        return
    qr = qrcode.QRCode(border=2)
    qr.add_data(url)
    qr.make(fit=True)
    qr.print_ascii(invert=True)


def main() -> None:
    puerto = int(os.environ.get("CANCION_PORT", "5057"))
    ip = ip_local()

    print("\n=== Canción → MP3 → PDF ===\n")
    print(f"En este computador:  http://127.0.0.1:{puerto}")
    if ip:
        url = f"http://{ip}:{puerto}"
        print(f"En el celular:       {url}\n")
        print("Escanea este código con la cámara del celular (misma red Wi-Fi):\n")
        mostrar_qr(url)
    else:
        print("\nNo encontré la red Wi-Fi de este computador. ¿Está conectado?")
    print("\nDeja esta ventana abierta mientras uses la app. Para cerrarla: Ctrl+C.\n")
    sys.stdout.flush()

    from waitress import serve

    from app_web import app

    # 0.0.0.0 = acepta conexiones de otros equipos de la red (el celular).
    serve(app, host="0.0.0.0", port=puerto, threads=6)


if __name__ == "__main__":
    main()
