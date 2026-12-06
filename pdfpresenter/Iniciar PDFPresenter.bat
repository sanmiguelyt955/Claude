@echo off
rem Abre PDFPresenter en su propia ventana. Necesita Node.js 22 o más nuevo (https://nodejs.org).
cd /d "%~dp0"
where node >nul 2>nul || (echo Falta instalar Node.js: descargalo de https://nodejs.org y vuelve a abrir este archivo. & pause & exit /b 1)
start "" /b node launcher.mjs
