#!/usr/bin/env bash
# rea-video (Apache 2.0) en un entorno aislado. Version revisada el 1 ene 2027. Uso: bash instalar.sh <carpeta>
set -e; D=${1:?carpeta}; mkdir -p "$D"; cd "$D"
git clone -q https://github.com/JuneYaooo/rea-video src && git -C src checkout -q 52d2e0a2007272dc565961aba6fd198feba99139
python3 -m venv venv && venv/bin/pip install -q "./src[ocr]" && venv/bin/pip uninstall -qy opencv-python || true
venv/bin/pip install -q --force-reinstall --no-deps "opencv-python-headless>=4.8,<5"; venv/bin/rea-video --help >/dev/null && echo listo
