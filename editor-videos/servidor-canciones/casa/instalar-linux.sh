#!/usr/bin/env bash
# Servidor de canciones «de casa» para el Editor de videos.
# Para Raspberry Pi OS (64 bits), Ubuntu o Debian. Queda encendido solo, también después de reiniciar.
# YouTube no bloquea el internet de casa como bloquea a los servidores de la nube.
#
# Uso (en la Raspberry o en la laptop con Linux), desde esta carpeta:
#   bash instalar-linux.sh
# Opciones: SIN_TAILSCALE=1 (no abre la dirección pública)  SIN_SERVICIO=1 (no lo deja como servicio)
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
DIR="$HOME/servidor-canciones"
PUERTO="${PUERTO:-8080}"
SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO="sudo"
paso() { printf '\n\033[1m==> %s\033[0m\n' "$*"; }

paso "1/5 Programas base (Python, ffmpeg)"
$SUDO apt-get update -qq
$SUDO apt-get install -y -qq python3 python3-venv ffmpeg curl ca-certificates >/dev/null

paso "2/5 Node 22 o más nuevo (el motor de JavaScript que YouTube exige)"
ver() { node -v 2>/dev/null | sed 's/^v//; s/\..*//'; }
if [ "$(ver || echo 0)" -lt 22 ] 2>/dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | $SUDO -E bash - >/dev/null
  $SUDO apt-get install -y -qq nodejs >/dev/null
fi
echo "Node $(node -v)"

paso "3/5 yt-dlp (se actualiza solo cada lunes)"
mkdir -p "$DIR"
cp "$AQUI/../servidor.py" "$DIR/servidor.py"
[ -d "$DIR/venv" ] || python3 -m venv "$DIR/venv"
"$DIR/venv/bin/pip" install -q -U pip "yt-dlp[default]"
echo "yt-dlp $("$DIR/venv/bin/yt-dlp" --version)"
LINEA="17 4 * * 1 $DIR/venv/bin/pip install -q -U 'yt-dlp[default]'"
( crontab -l 2>/dev/null | grep -vF "$DIR/venv/bin/pip" ; echo "$LINEA" ) | crontab - 2>/dev/null || echo "(sin cron: actualiza a mano con: $DIR/venv/bin/pip install -U 'yt-dlp[default]')"

paso "4/5 Clave y servicio"
if [ ! -s "$DIR/entorno" ]; then
  umask 077
  printf 'CLAVE=%s\nPORT=%s\nPATH=%s/venv/bin:/usr/local/bin:/usr/bin:/bin\n' "$(python3 -c 'import secrets;print(secrets.token_urlsafe(24))')" "$PUERTO" "$DIR" > "$DIR/entorno"
fi
chmod 600 "$DIR/entorno"
CLAVE="$(sed -n 's/^CLAVE=//p' "$DIR/entorno")"
if [ -z "${SIN_SERVICIO:-}" ] && command -v systemctl >/dev/null && [ -d /run/systemd/system ]; then
  $SUDO tee /etc/systemd/system/servidor-canciones.service >/dev/null <<UNIT
[Unit]
Description=Servidor de canciones del Editor de videos
After=network-online.target
Wants=network-online.target

[Service]
User=$(id -un)
WorkingDirectory=$DIR
EnvironmentFile=$DIR/entorno
ExecStart=$DIR/venv/bin/python $DIR/servidor.py
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
UNIT
  $SUDO systemctl daemon-reload
  $SUDO systemctl enable --now servidor-canciones >/dev/null
  $SUDO systemctl restart servidor-canciones
  echo "Servicio activo (se enciende solo al reiniciar)."
else
  echo "Sin servicio. Para encenderlo a mano:  bash $AQUI/iniciar.sh"
fi

paso "5/5 Dirección pública con Tailscale Funnel (gratis, https, siempre la misma)"
if [ -n "${SIN_TAILSCALE:-}" ]; then
  echo "Omitido. Dirección local: http://$(hostname -I 2>/dev/null | awk '{print $1}'):$PUERTO/$CLAVE"
  exit 0
fi
command -v tailscale >/dev/null || curl -fsSL https://tailscale.com/install.sh | $SUDO sh
$SUDO tailscale status >/dev/null 2>&1 || $SUDO tailscale up   # abre un enlace para entrar con tu cuenta
$SUDO tailscale funnel --bg "$PUERTO" || { echo "Activa Funnel en tu cuenta de Tailscale (te lo pide el enlace de arriba) y vuelve a correr este paso."; exit 1; }
NOMBRE="$(tailscale status --json | python3 -c 'import json,sys;print(json.load(sys.stdin)["Self"]["DNSName"].rstrip("."))')"
echo
echo "Listo. En la app: Ajustes → «Servidor de casa», pega esta dirección y toca «Guardar y probar»:"
echo
echo "    https://$NOMBRE/$CLAVE"
echo
echo "(Es secreta: tiene tu clave. No la compartas ni la subas a ningún lado.)"
