# Servidor de canciones «de casa» en una laptop con Windows (PowerShell).
# Uso: clic derecho en este archivo → «Ejecutar con PowerShell».
# Si Windows no deja correr scripts, abre PowerShell y escribe:
#   powershell -ExecutionPolicy Bypass -File .\iniciar-windows.ps1
# La ventana debe quedar abierta mientras uses el servidor.

$ErrorActionPreference = 'Stop'
$Aqui = Split-Path -Parent $MyInvocation.MyCommand.Path
$Dir = Join-Path $env:USERPROFILE 'servidor-canciones'
$Puerto = 8080

function Tiene($c) { [bool](Get-Command $c -ErrorAction SilentlyContinue) }

# 1. Programas (una sola vez). winget viene con Windows 10/11.
$falta = @()
if (-not (Tiene 'python')) { $falta += 'Python.Python.3.12' }
if (-not (Tiene 'node')) { $falta += 'OpenJS.NodeJS.LTS' }
if (-not (Tiene 'ffmpeg')) { $falta += 'Gyan.FFmpeg' }
if (-not (Tiene 'tailscale')) { $falta += 'Tailscale.Tailscale' }
if ($falta.Count) {
  foreach ($p in $falta) { winget install -e --id $p --accept-source-agreements --accept-package-agreements }
  Write-Host "`nProgramas instalados. Cierra esta ventana y vuelve a abrir el script (Windows necesita recargar las rutas)." -ForegroundColor Yellow
  Read-Host 'Enter para cerrar'; exit
}
$nodeMayor = [int]((node -v).TrimStart('v').Split('.')[0])
if ($nodeMayor -lt 22) { winget upgrade -e --id OpenJS.NodeJS.LTS; Write-Host 'Node actualizado: vuelve a abrir el script.'; exit }

# 2. yt-dlp en su propia carpeta (se actualiza cada vez que enciendes el servidor)
New-Item -ItemType Directory -Force -Path $Dir | Out-Null
Copy-Item (Join-Path $Aqui '..\servidor.py') (Join-Path $Dir 'servidor.py') -Force
$Venv = Join-Path $Dir 'venv'
if (-not (Test-Path $Venv)) { python -m venv $Venv }
& (Join-Path $Venv 'Scripts\python.exe') -m pip install -q -U pip 'yt-dlp[default]'

# 3. Clave secreta (se crea una vez y queda guardada solo en esta laptop)
$ArchClave = Join-Path $Dir 'clave.txt'
if (-not (Test-Path $ArchClave)) { & (Join-Path $Venv 'Scripts\python.exe') -c 'import secrets;print(secrets.token_urlsafe(24))' | Set-Content $ArchClave }
$Clave = (Get-Content $ArchClave -Raw).Trim()

# 4. Dirección pública fija con Tailscale Funnel (la primera vez pide entrar con tu cuenta)
tailscale up | Out-Null
tailscale funnel --bg $Puerto
$Nombre = ((tailscale status --json | ConvertFrom-Json).Self.DNSName).TrimEnd('.')
Write-Host "`nEn la app: Ajustes → «Servidor de casa», pega esta dirección (es secreta):" -ForegroundColor Green
Write-Host "    https://$Nombre/$Clave`n"

# 5. Encender el servidor
$env:CLAVE = $Clave; $env:PORT = "$Puerto"; $env:PATH = (Join-Path $Venv 'Scripts') + ';' + $env:PATH
Set-Location $Dir
& (Join-Path $Venv 'Scripts\python.exe') servidor.py
