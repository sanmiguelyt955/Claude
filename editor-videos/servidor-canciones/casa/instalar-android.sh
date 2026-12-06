#!/data/data/com.termux/files/usr/bin/bash
# Servidor de casa en un celular Android viejo (costo: 0 USD), con la app Termux.
# Instala Termux desde F-Droid o GitHub (la de Google Play está desactualizada).
# Copia esta carpeta y servidor.py al celular, y en Termux:
#   termux-setup-storage            (una vez, para ver tus archivos)
#   bash instalar-android.sh
# Deja el celular enchufado y con wifi. NO PROBADO todavía en un celular real.
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"; DIR="$HOME/servidor-canciones"; PUERTO="${PUERTO:-8080}"

echo "==> 1/4 Programas (Python, Node, ffmpeg, cloudflared)"
pkg update -y
pkg install -y python nodejs-lts ffmpeg cloudflared
v="$(node -v | sed 's/^v//; s/\..*//')"
if [ "$v" -lt 22 ]; then pkg install -y nodejs; fi   # YouTube exige Node 22 o más nuevo
echo "Node $(node -v)"

echo "==> 2/4 yt-dlp con su motor de JavaScript"
pip install -q -U yt-dlp yt-dlp-ejs mutagen
echo "yt-dlp $(yt-dlp --version)"

echo "==> 3/4 Clave secreta (se crea una vez y queda solo en este celular)"
mkdir -p "$DIR"; cp "$AQUI/../servidor.py" "$DIR/servidor.py"
if [ ! -s "$DIR/clave" ]; then (umask 077; python -c 'import secrets;print(secrets.token_urlsafe(24))' > "$DIR/clave"); fi
CLAVE="$(cat "$DIR/clave")"

echo "==> 4/4 Encender (servidor + dirección pública de Cloudflare)"
termux-wake-lock 2>/dev/null || true   # que Android no lo duerma
cd "$DIR"
CLAVE="$CLAVE" PORT="$PUERTO" nohup python servidor.py > servidor.log 2>&1 &
sleep 2
cloudflared tunnel --no-autoupdate --url "http://localhost:$PUERTO" > tunel.log 2>&1 &
for _ in $(seq 1 30); do
  URL="$(grep -o 'https://[a-z0-9-]*\.trycloudflare\.com' tunel.log | head -1 || true)"; [ -n "$URL" ] && break; sleep 1
done
echo
echo "En la app: Ajustes → «Servidor de casa», pega esta dirección (es secreta) y toca «Guardar y probar»:"
echo "    $URL/$CLAVE"
echo
echo "Ojo: esta dirección cambia cada vez que vuelves a correr el script (por ejemplo, si el celular se reinicia)."
