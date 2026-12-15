#!/usr/bin/env bash
# MCP OFICIAL de Blender (blender.org/lab/mcp-server, código: projects.blender.org/lab/blender_mcp, GPL-3.0)
# en la nube de Claude Code, sin pantalla. Versión fija: Blender 5.1.2 + blender_mcp v1.0.3.
#
#   bash herramientas/blender_mcp.sh instalar   # 1 vez por contenedor (~2-4 min, ~400 MB en ~/blender-5.1)
#   bash herramientas/blender_mcp.sh blender    # deja Blender corriendo en segundo plano con el add-on (puerto 9876)
#   bash herramientas/blender_mcp.sh servidor   # lo arranca Claude Code solo (está en .mcp.json como «blender»)
#   bash herramientas/blender_mcp.sh prueba     # comprueba todo sin IA
#
# OJO (aviso de Blender): el MCP ejecuta código que escribe la IA dentro de Blender SIN protección.
# Por eso va en el contenedor de la nube (se borra solo), no en la laptop de Sanmi con sus archivos.
set -euo pipefail
VER_BLENDER=5.1.2
VER_MCP=v1.0.3
DIR="$HOME/blender-5.1"
VENV="$HOME/.venv-blender-mcp"
export BLENDER_PATH="$DIR/blender"
URL_BLENDER="https://download.blender.org/release/Blender5.1/blender-${VER_BLENDER}-linux-x64.tar.xz"
URL_ADDON="https://projects.blender.org/lab/blender_mcp/releases/download/${VER_MCP}/mcp-1.0.3.zip"

instalar() {
  if [ ! -x "$BLENDER_PATH" ]; then
    echo "Bajando Blender $VER_BLENDER…"
    mkdir -p "$DIR"
    curl -fsSL "$URL_BLENDER" | tar -xJ --strip-components=1 -C "$DIR"
  fi
  # librerías que Blender pide en Linux sin pantalla (si ya están, no hace nada)
  if ! "$BLENDER_PATH" --version >/dev/null 2>&1; then
    (apt-get install -y -qq libxi6 libxxf86vm1 libxfixes3 libxrender1 libgl1 libxkbcommon0 libsm6 >/dev/null 2>&1) || true
  fi
  if [ ! -x "$VENV/bin/blender-mcp" ]; then
    echo "Instalando el servidor MCP $VER_MCP…"
    python3 -m venv "$VENV"
    "$VENV/bin/pip" install -q "git+https://projects.blender.org/lab/blender_mcp.git@${VER_MCP}#subdirectory=mcp"
  fi
  if ! "$BLENDER_PATH" -b --python-expr "import addon_utils,sys;sys.exit(0 if any('blender_mcp' in m.__name__ for m in addon_utils.modules()) else 3)" >/dev/null 2>&1; then
    echo "Instalando el add-on…"
    tmp=$(mktemp -d); curl -fsSL "$URL_ADDON" -o "$tmp/mcp.zip"
    "$BLENDER_PATH" -b --command extension install-file -r user_default -e "$tmp/mcp.zip" >/dev/null
    rm -rf "$tmp"
  fi
  "$BLENDER_PATH" --version | head -1
  echo "Listo. Reinicia la sesión (o /mcp) para que aparezca el conector «blender»."
}

blender_fondo() {
  if (exec 3<>/dev/tcp/127.0.0.1/9876) 2>/dev/null; then echo "Blender ya está escuchando en 9876"; return; fi
  nohup "$BLENDER_PATH" --background --online-mode --command blender_mcp >"$HOME/blender-mcp.log" 2>&1 &
  for _ in $(seq 30); do (exec 3<>/dev/tcp/127.0.0.1/9876) 2>/dev/null && { echo "Blender listo en 127.0.0.1:9876"; return; }; sleep 1; done
  echo "Blender no abrió el puerto; mira $HOME/blender-mcp.log"; return 1
}

case "${1:-}" in
  instalar) instalar ;;
  blender)  blender_fondo ;;
  servidor)
    if [ ! -x "$VENV/bin/blender-mcp" ]; then
      echo "Falta instalar: bash herramientas/blender_mcp.sh instalar" >&2; exit 1
    fi
    blender_fondo >&2 || true          # stdout es del protocolo MCP: los mensajes van a stderr
    exec "$VENV/bin/blender-mcp" ;;
  prueba)
    "$BLENDER_PATH" -b --factory-startup --python-expr "import bpy;print('OK escena:', [o.name for o in bpy.data.objects])" 2>/dev/null | grep "OK escena"
    blender_fondo
    "$VENV/bin/python" - <<'PY'
from blmcp.tools_helpers.connection import send_code
r = send_code("import bpy\nresult = {'version': bpy.app.version_string, 'objetos': len(bpy.data.objects)}\n", strict_json=True)
print("OK MCP→Blender:", r)
PY
    ;;
  *) sed -n 2,12p "$0" ;;
esac
