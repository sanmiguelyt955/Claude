#!/usr/bin/env bash
# Arranque de una sesión nueva de Claude en la nube (la máquina se borra al terminar: esto la deja lista de nuevo).
#   bash herramientas/arranque.sh             # ligero: lo de todos los días (segundos)
#   bash herramientas/arranque.sh --completo  # + lo pesado de la skill video-claude (torch, earshot, HeadTTS: varios minutos, >1 GB)
# No instala nada con llaves ni toca secretos: las llaves las pone el proxy del entorno.
set -uo pipefail
cd "$(dirname "$0")/.."
ok() { printf '  ✔ %s\n' "$1"; }
no() { printf '  ✘ %s\n' "$1"; }

echo "== Ligero"
pip install -q scrapy google-genai >/dev/null 2>&1 && ok "Scrapy + google-genai" || no "Scrapy / google-genai"
[ -d ../reposommelier ] || git clone -q https://github.com/sanmiguelyt955/reposommelier ../reposommelier 2>/dev/null
[ -d ../mcpsommelier ] || git clone -q https://github.com/sanmiguelyt955/mcpsommelier ../mcpsommelier 2>/dev/null
[ -d ../skillsommelier ] || git clone -q https://github.com/sanmiguelyt955/skillsommelier ../skillsommelier 2>/dev/null
for r in reposommelier mcpsommelier skillsommelier; do [ -f ../$r/kit.py ] && ok "$r (kit.py, bottleneck.py, solutions.py)" || no "$r"; done
python3 herramientas/ia_respaldo.py --json "di ok" 2>/dev/null | grep -q '"proveedor": "' && ok "respaldo de IA (Gemini → Workers AI)" || no "respaldo de IA"
[ -d obsidian-2-0/node_modules ] || (cd obsidian-2-0 && npm install --silent --no-audit --no-fund >/dev/null 2>&1)
[ -x obsidian-2-0/node_modules/.bin/wrangler ] && ok "wrangler (publicar Workers: CLOUDFLARE_API_TOKEN=proxy-injected NODE_USE_ENV_PROXY=1)" || no "wrangler"

if [ "${1:-}" = "--completo" ]; then
  echo "== Completo (skill video-claude)"
  bash .claude/skills/video-claude/scripts/instalar_repos.sh && ok "earshot, pixelfx, HeadTTS, scenedetect, auto-editor" || no "instalar_repos.sh"
  python3 -m venv /tmp/claude-0/kk >/dev/null 2>&1 && /tmp/claude-0/kk/bin/pip install -q kokoro-onnx soundfile >/dev/null 2>&1 \
    && ok "Kokoro (voz ES/PT): modelos en herramientas/kokoro-prueba/LEEME.md" || no "Kokoro"
  bash herramientas/blender_mcp.sh instalar >/dev/null 2>&1 && ok "Blender 5.1.2 + MCP oficial (conector «blender», reinicia la sesión)" || no "Blender MCP"
fi
echo "== 💡 Recomendaciones de hoy (sin que las pidas)"
(cd ../skillsommelier && python3 improve.py --top 3 --no-check 2>/dev/null | grep "^- " | cut -c1-300)
df -h / | awk 'NR==2{print "== Disco libre: "$4}'
