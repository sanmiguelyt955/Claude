"""Servidor de canciones del Editor de videos.

Recibe un enlace (TikTok, Instagram, YouTube…) y devuelve solo el audio, para usarlo como canción en la app.
Usa yt-dlp. Solo responde en /{CLAVE}/descargar?url=... y /{CLAVE}/buscar?q=...&fuente=youtube|soundcloud, así nadie más puede usarlo.
/{CLAVE}/estado[?url=...] muestra versiones y el registro de yt-dlp (diagnóstico, no baja nada).
La búsqueda usa SoundCloud (YouTube bloquea los servidores en la nube).

En la app (pestaña Moldes → Conexiones → «Servidor de canciones») se pega:  https://TU-SERVIDOR/{CLAVE}

Variables de entorno:
  CLAVE   (obligatoria) texto largo y secreto.
  PORT    puerto (lo pone el servicio de hosting; por defecto 8080).
  MAX_MB  tamaño máximo del audio (por defecto 40).
  PROXY_URL (opcional) proxy para TODAS las peticiones salientes de yt-dlp (buscar, bajar y diagnóstico).
          Formatos estándar: http://host:puerto, https://host:puerto, socks5://host:puerto (o socks5h://),
          con usuario y contraseña si hace falta: http://usuario:contraseña@host:puerto.
          Úsalo con una conexión tuya (por ejemplo tu internet de casa). Vacío = conexión directa.

Importante: descarga solo audio que tengas derecho a usar. Algunas plataformas no lo permiten en sus términos.
"""
import json
import os
import re
import shutil
import subprocess
import tempfile
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

CLAVE = os.environ.get("CLAVE", "")
# yt-dlp resuelve los retos de JavaScript de YouTube con Node (como Viralipy); sin él, YouTube no da los formatos
JS = ["--js-runtimes", "node"] if shutil.which("node") else []
MAX_MB = int(os.environ.get("MAX_MB", "40"))
PROXY_URL = os.environ.get("PROXY_URL", "").strip()
if PROXY_URL and not re.match(r"^(https?|socks5h?|socks4a?)://[^\s/]+(:\d+)?/?$", PROXY_URL):
    raise SystemExit("PROXY_URL no es válida: usa http://, https://, socks5:// o socks5h:// seguido de host:puerto.")
RED = ["--proxy", PROXY_URL] if PROXY_URL else []


def proxy_sin_contrasena():
    """Para el diagnóstico: muestra el proxy sin usuario ni contraseña."""
    if not PROXY_URL:
        return "no (conexión directa)"
    p = urllib.parse.urlparse(PROXY_URL)
    return f"sí: {p.scheme}://{p.hostname}{':' + str(p.port) if p.port else ''}"
TIPOS = {".mp4": "video/mp4", ".m4a": "audio/mp4", ".mp3": "audio/mpeg", ".webm": "audio/webm", ".opus": "audio/ogg", ".ogg": "audio/ogg", ".wav": "audio/wav", ".aac": "audio/aac"}


class Manejador(BaseHTTPRequestHandler):
    def _cabeceras(self, codigo, tipo="text/plain; charset=utf-8", extra=None):
        self.send_response(codigo)
        self.send_header("Content-Type", tipo)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Expose-Headers", "Content-Disposition")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()

    def _texto(self, codigo, texto):
        self._cabeceras(codigo)
        self.wfile.write(texto.encode())

    def do_OPTIONS(self):
        self._cabeceras(204, extra={"Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Max-Age": "86400"})

    def do_GET(self):
        p = urllib.parse.urlparse(self.path)
        if p.path == "/":
            return self._texto(200, "ok")
        if CLAVE and p.path == f"/{CLAVE}/buscar":
            return self._buscar(p)
        if CLAVE and p.path == f"/{CLAVE}/estado":
            return self._estado(p)
        if not CLAVE or p.path != f"/{CLAVE}/descargar":
            return self._texto(404, "No encontrado")
        qs = urllib.parse.parse_qs(p.query)
        url = (qs.get("url") or [""])[0].strip()
        if not re.match(r"^https?://[^\s]{4,2000}$", url):
            return self._texto(400, "Falta un enlace válido (http/https).")
        # tipo=video (Rayos X): MP4 h264 de hasta 720p, como Viralipy; si no, solo el audio
        video = (qs.get("tipo") or [""])[0] == "video"
        formato = ("bv*[ext=mp4][vcodec^=avc1][height<=1280][width<=720]+ba[ext=m4a]/b[ext=mp4][height<=1280]/bv*[height<=1280]+ba/b"
                   if video else "bestaudio[ext=m4a]/bestaudio/best")
        with tempfile.TemporaryDirectory() as tmp:
            orden = [
                "yt-dlp", *JS, *RED, "--no-playlist", "--no-progress", "-f", formato, *(["--merge-output-format", "mp4"] if video else []),
                "--max-filesize", f"{MAX_MB}M", "--socket-timeout", "20",
                "-o", str(Path(tmp) / "%(title).80B.%(ext)s"), "--", url,
            ]
            try:
                r = subprocess.run(orden, capture_output=True, text=True, timeout=180)
            except subprocess.TimeoutExpired:
                return self._texto(504, "Tardó demasiado.")
            archivos = [f for f in Path(tmp).iterdir() if f.is_file() and not f.name.endswith(".part")]
            if r.returncode != 0 or not archivos:
                motivo = (r.stderr or "").strip().splitlines()[-1:] or ["sin detalle"]
                return self._texto(502, "No se pudo bajar: " + motivo[0][:300])
            f = max(archivos, key=lambda x: x.stat().st_size)
            if f.stat().st_size > MAX_MB * 1024 * 1024:
                return self._texto(413, "El audio es demasiado grande.")
            nombre = urllib.parse.quote(f.name)
            self._cabeceras(200, TIPOS.get(f.suffix.lower(), "application/octet-stream"), {
                "Content-Length": str(f.stat().st_size),
                "Content-Disposition": f"attachment; filename*=UTF-8''{nombre}",
            })
            with f.open("rb") as fh:
                while trozo := fh.read(65536):
                    self.wfile.write(trozo)

    def _buscar(self, p):
        qs = urllib.parse.parse_qs(p.query)
        q = (qs.get("q") or [""])[0].strip()
        if not (1 <= len(q) <= 120):
            return self._texto(400, "Escribe qué buscar (hasta 120 letras).")
        # como Viralipy: ytsearch / scsearch con --flat-playlist (solo la lista; buscar en YouTube no está bloqueado)
        fuente = "youtube" if (qs.get("fuente") or [""])[0] == "youtube" else "soundcloud"
        prefijo, nombre = ("ytsearch10", "YouTube") if fuente == "youtube" else ("scsearch10", "SoundCloud")
        orden = ["yt-dlp", *JS, *RED, "--flat-playlist", "-J", "--no-warnings", "--socket-timeout", "20", "--", f"{prefijo}:{q}"]
        try:
            r = subprocess.run(orden, capture_output=True, text=True, timeout=60)
        except subprocess.TimeoutExpired:
            return self._texto(504, "Tardó demasiado.")
        if r.returncode != 0:
            motivo = (r.stderr or "").strip().splitlines()[-1:] or ["sin detalle"]
            return self._texto(502, "No se pudo buscar: " + motivo[0][:300])
        try:
            datos = json.loads(r.stdout or "{}")
        except ValueError:
            return self._texto(502, "Respuesta rara del buscador.")
        lista = []
        for e in datos.get("entries") or []:
            url = e.get("url") or e.get("webpage_url")
            if not url or not str(url).startswith("http"):
                continue
            autor = (e.get("channel") or e.get("uploader") or "").strip()[:80] or None
            lista.append({"titulo": (e.get("title") or "Sin título")[:120], "url": url, "autor": autor,
                          "dur": e.get("duration"), "fuente": nombre})
        cuerpo = json.dumps(lista, ensure_ascii=False).encode()
        self._cabeceras(200, "application/json; charset=utf-8", {"Content-Length": str(len(cuerpo))})
        self.wfile.write(cuerpo)

    def _estado(self, p):
        """Diagnóstico: versiones y, con ?url=, el final del registro detallado de yt-dlp (sin bajar nada)."""
        def correr(orden, t=60):
            try:
                r = subprocess.run(orden, capture_output=True, text=True, timeout=t)
                return (r.stdout + r.stderr).strip()
            except Exception as e:  # noqa: BLE001
                return f"error: {e}"
        lineas = [f"node: {shutil.which('node')} {correr(['node', '--version'], 10) if shutil.which('node') else ''}",
                  f"yt-dlp: {correr(['yt-dlp', '--version'], 20)}", f"js: {JS}", f"proxy: {proxy_sin_contrasena()}"]
        url = (urllib.parse.parse_qs(p.query).get("url") or [""])[0].strip()
        if re.match(r"^https?://[^\s]{4,2000}$", url):
            lineas.append(correr(["yt-dlp", *JS, *RED, "-v", "--simulate", "--no-playlist", "--", url], 120)[-4000:])
        return self._texto(200, "\n".join(lineas))

    def log_message(self, formato, *args):  # no guardar enlaces en los registros
        pass


if __name__ == "__main__":
    if len(CLAVE) < 16:
        raise SystemExit("Pon una CLAVE secreta de al menos 16 caracteres en las variables de entorno.")
    puerto = int(os.environ.get("PORT", "8080"))
    print(f"Servidor de canciones escuchando en el puerto {puerto}")
    ThreadingHTTPServer(("0.0.0.0", puerto), Manejador).serve_forever()
