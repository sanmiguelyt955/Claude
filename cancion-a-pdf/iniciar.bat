@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Cancion a MP3 y PDF

where python >nul 2>nul
if errorlevel 1 (
  echo Falta Python. Instalalo desde https://www.python.org/downloads/
  echo y marca la casilla "Add python.exe to PATH" durante la instalacion.
  pause
  exit /b 1
)
where ffmpeg >nul 2>nul
if errorlevel 1 (
  echo Falta ffmpeg. Abre "Simbolo del sistema" y ejecuta:  winget install ffmpeg
  echo Luego cierra esta ventana y vuelve a abrir iniciar.bat
  pause
  exit /b 1
)

if not exist .venv (
  echo Preparando la app por primera vez, puede tardar unos minutos...
  python -m venv .venv
)
call .venv\Scripts\activate.bat
python -m pip install -q --disable-pip-version-check -r requirements.txt
if errorlevel 1 (
  echo No se pudieron instalar las dependencias. Revisa tu conexion a internet.
  pause
  exit /b 1
)
python iniciar_red.py
pause
