# Servidor de casa (YouTube directo)

YouTube bloquea las descargas que vienen de servidores en la nube (Render responde *429 Too Many Requests / 403*).
Desde el internet de una casa no pasa eso. Viralipy funciona por lo mismo: corre en la computadora del usuario.
Esto **no salta ningún bloqueo**: es usar yt-dlp en tu propio equipo, como cualquier persona. No usa cookies, cuentas ni proxys.

Cómo queda:

```
iPhone (app) ──https──▶ Tailscale Funnel ──▶ tu laptop o Raspberry Pi (servidor.py + yt-dlp + Node) ──▶ YouTube
```

La app prueba primero el **servidor de casa** para los enlaces de YouTube.
Si está apagado, usa el de Render y, si YouTube no deja, la misma canción de SoundCloud o Audius.

## ¿Qué equipo sirve?

| Equipo | ¿Sirve? | Notas |
|---|---|---|
| Raspberry Pi 5 (4 GB) o Pi 4 (2 GB o más), 64 bits | ✅ Lo ideal | Gasta ~5 W y puede estar encendida siempre. Cuesta unos 60–90 USD con fuente y tarjeta microSD de 32 GB. |
| Laptop con Windows | ✅ | Solo funciona mientras la laptop esté encendida y con la ventana abierta. |
| Mac o laptop con Linux | ✅ | Igual que la de Windows. |
| Raspberry Pi 3 o Zero | 🟡 | Funciona, pero lenta (Node + yt-dlp tardan). |

Requisitos: Node **22 o más nuevo** (yt-dlp lo exige para YouTube), Python 3, ffmpeg, y una cuenta gratis de Tailscale.

## Raspberry Pi (encendida siempre)

1. Graba **Raspberry Pi OS (64-bit) Lite** en la tarjeta con *Raspberry Pi Imager*. Ahí mismo activa SSH y pon tu wifi.
2. Copia a la Raspberry la carpeta `editor-videos/servidor-canciones` del repositorio (con `scp` o una USB).
3. En la Raspberry:
   ```bash
   cd servidor-canciones/casa
   bash instalar-linux.sh
   ```
   Instala todo, lo deja como servicio que arranca solo, actualiza yt-dlp cada lunes y abre la dirección pública con Tailscale.
   La primera vez te muestra un enlace para entrar a Tailscale y activar **Funnel**.
4. Al final imprime una dirección `https://….ts.net/TU-CLAVE`. Pégala en la app: **Ajustes → Servidor de casa → Guardar y probar**.
   Debe decir «✓ Funciona (Node v22…)».

## Laptop

- **Windows:** clic derecho en `iniciar-windows.ps1` → «Ejecutar con PowerShell». La primera vez instala Python, Node, ffmpeg y Tailscale con `winget`, y te pide volver a abrirlo.
- **Mac:** `brew install python ffmpeg node tailscale`. Luego `bash iniciar.sh` y, en otra ventana, `tailscale funnel --bg 8080`.
- **Linux:** `bash instalar-linux.sh` (igual que la Raspberry).

## Seguridad

- La dirección lleva una **clave secreta** que se crea en tu equipo (en `~/servidor-canciones/entorno`, o `clave.txt` en Windows). Sin ella, el servidor responde «No encontrado».
- No la pegues en chats ni la subas a GitHub.
- Tailscale Funnel solo expone el puerto 8080 de este servidor, no el resto del equipo.
- Para apagar la dirección pública: `tailscale funnel reset`.
- Baja solo audio que tengas derecho a usar. Úsalo para ti, a ritmo normal: si se abusa, YouTube también limita a las IP de casa.

## Diagnóstico

`https://….ts.net/TU-CLAVE/estado` muestra las versiones de Node y yt-dlp.
`…/estado?url=ENLACE` muestra el registro de yt-dlp sin bajar nada.

## REA en la laptop (pendiente)

Para hacer ingeniería inversa con la herramienta **REA** (morluto/rea) en la laptop:

```bash
npx rea-agents setup
```

Necesita Node 22+ (el mismo que usa este servidor).
