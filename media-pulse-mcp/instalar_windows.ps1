# Instalador de media-pulse-mcp para Windows (PowerShell 5.1 o 7).
# Uso:  powershell -ExecutionPolicy Bypass -File instalar_windows.ps1
# Hace: Python + entorno .venv + dependencias, ffmpeg, .env (sin pisar tus llaves), detecta tu boveda de Obsidian,
#       registra el conector en Claude Desktop y en Claude Code, y corre la prueba real.
# 'Continue': en PowerShell 5.1, 'Stop' convierte cualquier aviso de un programa externo en error fatal.
$ErrorActionPreference = 'Continue'
$Aqui = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Aqui

function Paso($t) { Write-Host "`n== $t" -ForegroundColor Cyan }
function Ok($t)   { Write-Host "   [OK] $t" -ForegroundColor Green }
function Aviso($t){ Write-Host "   [AVISO] $t" -ForegroundColor Yellow }
function Refrescar-Path {
    $env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')
}
function Tiene-Winget { return [bool](Get-Command winget -ErrorAction SilentlyContinue) }

# ---------------------------------------------------------------- 1. Python
Paso 'Python'
function Buscar-Python {
    foreach ($c in @('py -3.12', 'py -3', 'python')) {
        $partes = $c.Split(' ')
        $cmd = $partes[0]
        $exe = Get-Command $cmd -ErrorAction SilentlyContinue
        if (-not $exe) { continue }
        if ($exe.Source -like '*WindowsApps*') { continue }   # el atajo falso de la Microsoft Store
        try {
            $args2 = @(); if ($partes.Length -gt 1) { $args2 = $partes[1..($partes.Length-1)] }
            $v = & $cmd @args2 -c "import sys;print('%d.%d' % sys.version_info[:2]);print(sys.executable)" 2>$null
            if ($LASTEXITCODE -eq 0 -and $v) {
                $lineas = @($v)
                $ver = [version]$lineas[0]
                if ($ver -ge [version]'3.10') { return $lineas[1] }
            }
        } catch {}
    }
    return $null
}
$Py = Buscar-Python
if (-not $Py) {
    if (-not (Tiene-Winget)) { throw 'No encontre Python 3.10+ ni winget. Instala Python desde https://www.python.org/downloads/ (marca "Add to PATH") y vuelve a correr este script.' }
    Aviso 'No hay Python 3.10+; lo instalo con winget...'
    winget install -e --id Python.Python.3.12 --scope user --accept-package-agreements --accept-source-agreements | Out-Host
    Refrescar-Path
    $Py = Buscar-Python
    if (-not $Py) {
        $cand = Join-Path $env:LOCALAPPDATA 'Programs\Python\Python312\python.exe'
        if (Test-Path $cand) { $Py = $cand } else { throw 'Python se instalo pero no lo encuentro. Cierra esta ventana, abre otra y corre el script de nuevo.' }
    }
}
Ok "Python: $Py"

# ---------------------------------------------------------------- 2. Entorno y dependencias
Paso 'Entorno .venv y dependencias (fastmcp, httpx, python-dotenv, yt-dlp)'
$Venv = Join-Path $Aqui '.venv'
$VPy = Join-Path $Venv 'Scripts\python.exe'
if (-not (Test-Path $VPy)) { & $Py -m venv $Venv; if ($LASTEXITCODE -ne 0) { throw 'No se pudo crear .venv' } }
& $VPy -m pip install --upgrade pip --quiet --disable-pip-version-check
& $VPy -m pip install -r (Join-Path $Aqui 'requirements.txt') --upgrade --quiet --disable-pip-version-check
if ($LASTEXITCODE -ne 0) { throw 'Fallo pip install' }
Ok "Dependencias listas en $Venv"

# ---------------------------------------------------------------- 3. ffmpeg
Paso 'ffmpeg'
if (Get-Command ffmpeg -ErrorAction SilentlyContinue) {
    Ok 'ffmpeg ya estaba instalado'
} elseif (Tiene-Winget) {
    winget install -e --id Gyan.FFmpeg --accept-package-agreements --accept-source-agreements | Out-Host
    Refrescar-Path
    if (Get-Command ffmpeg -ErrorAction SilentlyContinue) { Ok 'ffmpeg instalado' } else { Aviso 'ffmpeg instalado; si no aparece, abre una ventana nueva. (Este servidor no lo necesita; ver_video.py si.)' }
} else {
    Aviso 'Sin winget: ffmpeg no se instalo. Este servidor no lo necesita; ver_video.py si.'
}

# ---------------------------------------------------------------- 4. .env y boveda de Obsidian
Paso '.env y boveda de Obsidian'
$EnvFile = Join-Path $Aqui '.env'
if (-not (Test-Path $EnvFile)) { Copy-Item (Join-Path $Aqui '.env.example') $EnvFile; Ok '.env creado desde .env.example' } else { Ok '.env ya existia (no toque tus llaves)' }

function Detectar-Boveda {
    $cfg = Join-Path $env:APPDATA 'obsidian\obsidian.json'
    if (-not (Test-Path $cfg)) { return $null }
    try {
        $j = Get-Content $cfg -Raw -Encoding UTF8 | ConvertFrom-Json
        $lista = @()
        foreach ($p in $j.vaults.PSObject.Properties) {
            $v = $p.Value
            if ($v.path -and (Test-Path $v.path)) {
                $ts = 0; if ($v.ts) { $ts = [double]$v.ts }
                $abierta = 0; if ($v.open) { $abierta = 1 }
                $lista += [pscustomobject]@{ Path = $v.path; Open = $abierta; Ts = $ts }
            }
        }
        if ($lista.Count -eq 0) { return $null }
        return ($lista | Sort-Object -Property @{Expression='Open';Descending=$true}, @{Expression='Ts';Descending=$true} | Select-Object -First 1).Path
    } catch { return $null }
}
$lineas = Get-Content $EnvFile -Encoding UTF8
$actual = ($lineas | Where-Object { $_ -match '^OBSIDIAN_VAULT_PATH=' } | Select-Object -First 1)
$valor = ''; if ($actual) { $valor = $actual.Substring('OBSIDIAN_VAULT_PATH='.Length).Trim() }
if ($valor) {
    Ok "OBSIDIAN_VAULT_PATH ya tenia valor: $valor"
} else {
    $b = Detectar-Boveda
    if ($b) {
        $lineas = $lineas | ForEach-Object { if ($_ -match '^OBSIDIAN_VAULT_PATH=') { "OBSIDIAN_VAULT_PATH=$b" } else { $_ } }
        [IO.File]::WriteAllLines($EnvFile, [string[]]$lineas, (New-Object System.Text.UTF8Encoding($false)))
        Ok "Boveda detectada y puesta en el .env: $b"
    } else {
        Aviso 'No encontre una boveda de Obsidian en este equipo (Obsidian guarda la lista en %APPDATA%\obsidian\obsidian.json). Si tu boveda solo vive en la nube, dejalo vacio: el servidor te devolvera la nota para guardarla con el conector Obsidian 2.0.'
    }
}

# ---------------------------------------------------------------- 5. Registrar en Claude Desktop
Paso 'Registrar en Claude Desktop'
$Server = Join-Path $Aqui 'server.py'
function Registrar-Desktop($ruta) {
    $dir = Split-Path -Parent $ruta
    if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
    $obj = New-Object PSObject
    if (Test-Path $ruta) {
        Copy-Item $ruta "$ruta.respaldo-$(Get-Date -Format yyyyMMdd-HHmmss)"
        $txt = Get-Content $ruta -Raw -Encoding UTF8
        if ($txt -and $txt.Trim()) { $obj = $txt | ConvertFrom-Json }
    }
    if (-not ($obj.PSObject.Properties.Name -contains 'mcpServers')) {
        $obj | Add-Member -NotePropertyName mcpServers -NotePropertyValue (New-Object PSObject)
    }
    $entrada = [pscustomobject]@{ command = $VPy; args = @($Server) }
    if ($obj.mcpServers.PSObject.Properties.Name -contains 'media-pulse') {
        $obj.mcpServers.'media-pulse' = $entrada
    } else {
        $obj.mcpServers | Add-Member -NotePropertyName 'media-pulse' -NotePropertyValue $entrada
    }
    $json = $obj | ConvertTo-Json -Depth 30
    [IO.File]::WriteAllText($ruta, $json, (New-Object System.Text.UTF8Encoding($false)))
    Ok "Registrado en $ruta (con respaldo del archivo anterior)"
}
$rutas = @(Join-Path $env:APPDATA 'Claude\claude_desktop_config.json')
$msix = Get-ChildItem (Join-Path $env:LOCALAPPDATA 'Packages') -Directory -Filter 'Claude_*' -ErrorAction SilentlyContinue
foreach ($m in $msix) { $rutas += (Join-Path $m.FullName 'LocalCache\Roaming\Claude\claude_desktop_config.json') }
foreach ($r in $rutas) { try { Registrar-Desktop $r } catch { Aviso "No pude escribir $r : $($_.Exception.Message)" } }

# ---------------------------------------------------------------- 6. Registrar en Claude Code
Paso 'Registrar en Claude Code'
if (Get-Command claude -ErrorAction SilentlyContinue) {
    try { claude mcp remove media-pulse -s user 2>$null | Out-Null } catch {}
    claude mcp add media-pulse -s user -- "$VPy" "$Server"
    if ($LASTEXITCODE -eq 0) { Ok 'Registrado en Claude Code (alcance: usuario)' } else { Aviso 'claude mcp add fallo; corre el comando del README a mano.' }
} else {
    Aviso "No encontre el comando 'claude'. Cuando instales Claude Code, corre:  claude mcp add media-pulse -s user -- `"$VPy`" `"$Server`""
}

# ---------------------------------------------------------------- 7. Prueba real
Paso 'Prueba real (servidor, yt-dlp, ffmpeg, .env)'
& $VPy $Server --selftest
$fallo = $LASTEXITCODE

Write-Host ''
Write-Host '============================================================' -ForegroundColor Cyan
Write-Host " Tu archivo .env esta en:  $EnvFile" -ForegroundColor White
Write-Host ' Pega ahi SCRAPECREATORS_API_KEY= (y revisa OBSIDIAN_VAULT_PATH). No lo compartas ni lo subas a GitHub.'
Write-Host ' Despues CIERRA Claude Desktop por completo (icono junto al reloj > Quit/Salir) y vuelvelo a abrir.'
Write-Host ' En Claude Code, abre una sesion nueva y escribe /mcp para ver "media-pulse".'
Write-Host '============================================================' -ForegroundColor Cyan
if ($fallo -ne 0) { Aviso 'La prueba marco alguna FALLA: lee las lineas de arriba.' }
