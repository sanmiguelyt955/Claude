#!/bin/bash
# Lanzador para Mac (doble clic) y Linux (./iniciar.command).
cd "$(dirname "$0")" || exit 1

if ! command -v python3 >/dev/null 2>&1; then
  echo "Falta Python. Instálalo desde https://www.python.org/downloads/"
  read -r -p "Pulsa Enter para cerrar..."; exit 1
fi
if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "Falta ffmpeg. En Mac instálalo con:  brew install ffmpeg"
  echo "En Linux:  sudo apt install ffmpeg"
  read -r -p "Pulsa Enter para cerrar..."; exit 1
fi

if [ ! -d .venv ]; then
  echo "Preparando la app por primera vez, puede tardar unos minutos..."
  python3 -m venv .venv || { read -r -p "Error creando el entorno. Enter para cerrar..."; exit 1; }
fi
# shellcheck disable=SC1091
source .venv/bin/activate
if ! python -m pip install -q --disable-pip-version-check -r requirements.txt; then
  echo "No se pudieron instalar las dependencias. Revisa tu conexión a internet."
  read -r -p "Pulsa Enter para cerrar..."; exit 1
fi
python iniciar_red.py
