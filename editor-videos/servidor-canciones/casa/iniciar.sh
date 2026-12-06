#!/usr/bin/env bash
# Enciende el servidor de casa a mano (Mac o Linux), en esta ventana. Ciérrala para apagarlo.
# La primera vez en Mac:  brew install python ffmpeg node  (Node 22 o más nuevo)
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"; DIR="$HOME/servidor-canciones"; PUERTO="${PUERTO:-8080}"
mkdir -p "$DIR"; cp "$AQUI/../servidor.py" "$DIR/servidor.py"
[ -d "$DIR/venv" ] || python3 -m venv "$DIR/venv"
"$DIR/venv/bin/pip" install -q -U "yt-dlp[default]"
if [ ! -s "$DIR/clave" ]; then (umask 077; python3 -c 'import secrets;print(secrets.token_urlsafe(24))' > "$DIR/clave"); fi
[ -s "$DIR/entorno" ] && CLAVE="$(sed -n 's/^CLAVE=//p' "$DIR/entorno")" || CLAVE="$(cat "$DIR/clave")"
echo "Servidor en http://localhost:$PUERTO/<tu clave>  · para el iPhone, en otra ventana:  tailscale funnel $PUERTO"
echo "Tu dirección para la app: https://<nombre-de-tu-equipo>.ts.net/$CLAVE   (secreta)"
cd "$DIR" && CLAVE="$CLAVE" PORT="$PUERTO" PATH="$DIR/venv/bin:$PATH" exec python3 servidor.py
