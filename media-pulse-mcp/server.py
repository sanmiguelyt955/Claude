#!/usr/bin/env python3
"""media-pulse-mcp: datos rápidos de redes sociales para Sanmi (dic 2026).

Qué hace (y qué NO):
  - Metadatos y subtítulos de un video de TikTok, Instagram, Facebook o YouTube con yt-dlp, SIN cookies por defecto
    (para no arriesgar las cuentas de Firmo). Si un video no trae subtítulos, la transcripción sale de ScrapeCreators.
  - Perfiles, métricas de los últimos posts y comentarios con la API de ScrapeCreators (SCRAPECREATORS_API_KEY).
  - Guardado ordenado en Obsidian (investigacion-redes/), con Etiquetas, Alias, ficha rápida y bloques cortos.
  - NO analiza lo visual (ni fotogramas ni Whisper local): para ver un video a fondo se usa ver_video.py
    (todos los cuadros a 30 fps y el audio cada 1000 ms), regla de Sanmi.
  - NO usa Apify (Sanmi ya lo tiene conectado) ni nada de Gemini.

Arranque:
  python server.py               -> stdio (Claude Desktop / Claude Code en Windows)
  python server.py --http        -> streamable-http en /<MCP_HTTP_TOKEN>/mcp (Render, Railway o un VPS)
  python server.py --selftest    -> comprueba Python, yt-dlp, ffmpeg, .env, Obsidian y las herramientas
"""
from __future__ import annotations

import argparse
import asyncio
import datetime as dt
import json
import os
import re
import shutil
import statistics
import subprocess
import sys
import tempfile
import time
import unicodedata
from pathlib import Path
from urllib.parse import urlparse

AQUI = Path(__file__).resolve().parent
try:
    from dotenv import load_dotenv

    load_dotenv(AQUI / ".env")
except ImportError:  # el .env es opcional en la nube (allí las variables las pone Render/Railway)
    pass

import httpx
from fastmcp import FastMCP

PLATAFORMAS = ("tiktok", "instagram", "facebook", "youtube")
NOMBRE_RED = {"tiktok": "TikTok", "instagram": "Instagram", "facebook": "Facebook", "youtube": "YouTube"}
VER_VIDEO = 'python3 -I .claude/skills/video-claude/scripts/ver_video.py "<enlace>" --salida <carpeta>'
MAX_JSON = 60_000  # caracteres de JSON crudo que se devuelven como mucho (el resto se resume)

mcp = FastMCP(
    "media-pulse-mcp",
    instructions=(
        "Datos rápidos de TikTok, Instagram, Facebook y YouTube: metadatos, subtítulos y transcripciones disponibles, "
        "perfiles, métricas y comentarios (yt-dlp sin cookies + ScrapeCreators). Guarda notas ordenadas en Obsidian. "
        "No analiza lo visual: para ver un video a fondo (todos los cuadros a 30 fps y audio cada segundo) usa "
        "deep_visual_analysis, que indica el método ver_video.py. Prioridad de redes de Sanmi: Instagram, Facebook, "
        "TikTok y YouTube."
    ),
)


# ----------------------------------------------------------------------------------------- utilidades generales

def _env(nombre: str) -> str:
    return os.environ.get(nombre, "").strip().strip('"').strip("'")


def plataforma_de(url: str) -> str | None:
    h = (urlparse(url).netloc or url).lower()
    if "tiktok" in h:
        return "tiktok"
    if "instagram" in h or "instagr.am" in h:
        return "instagram"
    if "facebook" in h or "fb.watch" in h or "fb.com" in h:
        return "facebook"
    if "youtube" in h or "youtu.be" in h:
        return "youtube"
    return None


def _num(v):
    """Convierte 1234, '1,234', '1.2K' o '2.75M' en entero; None si no se puede."""
    if isinstance(v, bool) or v is None:
        return None
    if isinstance(v, (int, float)):
        return int(v)
    s = str(v).strip().lower().replace(",", "").replace(" ", "")
    m = re.match(r"^(\d+(?:\.\d+)?)([km]?)", s)
    if not m:
        return None
    n = float(m.group(1)) * {"": 1, "k": 1_000, "m": 1_000_000}[m.group(2)]
    return int(n)


def _fmt(n) -> str:
    return "—" if n is None else f"{n:,}".replace(",", ".")


def _mmss(t: float | None) -> str:
    if t is None:
        return "--:--"
    t = int(t)
    return f"{t // 3600}:{t % 3600 // 60:02d}:{t % 60:02d}" if t >= 3600 else f"{t // 60:02d}:{t % 60:02d}"


def _buscar(obj, claves, prof=0):
    """Primer valor (no vacío) de cualquiera de las claves, buscando en profundidad. Soporta rutas 'a.b'."""
    if prof > 5 or obj is None:
        return None
    for c in claves:
        if "." in c:
            cur = obj
            for parte in c.split("."):
                cur = cur.get(parte) if isinstance(cur, dict) else None
            if cur not in (None, "", [], {}):
                return cur
        elif isinstance(obj, dict) and obj.get(c) not in (None, "", [], {}):
            return obj[c]
    hijos = obj.values() if isinstance(obj, dict) else obj if isinstance(obj, list) else []
    for h in hijos:
        if isinstance(h, (dict, list)):
            r = _buscar(h, claves, prof + 1)
            if r not in (None, "", [], {}):
                return r
    return None


def _texto(v) -> str:
    if isinstance(v, dict):
        v = v.get("text") or v.get("raw_text") or ""
    return re.sub(r"\s+", " ", str(v or "")).strip()


def _corto(s: str, n: int) -> str:
    s = _texto(s)
    return s if len(s) <= n else s[: n - 1].rstrip() + "…"


def _primera_frase(s: str, n=140) -> str:
    s = _texto(s)
    m = re.split(r"(?<=[.!?¡¿])\s+|\n", s, maxsplit=1)
    return _corto(m[0] if m else s, n)


def _hashtags(s: str, n=8) -> list[str]:
    vistos, out = set(), []
    for h in re.findall(r"#([\wáéíóúñü]+)", s or "", flags=re.I):
        k = h.lower()
        if k not in vistos:
            vistos.add(k)
            out.append(h)
    return out[:n]


def _json_corto(obj, limite=MAX_JSON) -> str:
    s = json.dumps(obj, ensure_ascii=False, indent=1)
    return s if len(s) <= limite else s[:limite] + f"\n… (recortado: {len(s):,} caracteres en total)"


# ----------------------------------------------------------------------------------------- ScrapeCreators

def _sc_get(ruta: str, params: dict | None = None) -> tuple[dict | None, str | None]:
    """GET a la API de ScrapeCreators. Devuelve (datos, error). Las respuestas 4xx/5xx no gastan créditos."""
    clave = _env("SCRAPECREATORS_API_KEY")
    if not clave:
        return None, ("Falta SCRAPECREATORS_API_KEY. Pégala en el archivo .env de media-pulse-mcp "
                      f"({AQUI / '.env'}) o en las variables de entorno de Render/Railway, y reinicia el conector.")
    ruta = ruta.strip("/")
    if not re.fullmatch(r"(v\d+/)?[A-Za-z0-9_\-/]+", ruta):
        return None, f"Endpoint no válido: {ruta!r}"
    if not re.match(r"v\d+/", ruta):
        ruta = "v1/" + ruta
    base = (_env("SCRAPECREATORS_BASE_URL") or "https://api.scrapecreators.com").rstrip("/")
    limpio = {}
    for k, v in (params or {}).items():
        if v is None or v == "":
            continue
        limpio[k] = ("true" if v else "false") if isinstance(v, bool) else v
    for intento in range(2):
        try:
            r = httpx.get(f"{base}/{ruta}", params=limpio, headers={"x-api-key": clave}, timeout=90)
        except httpx.HTTPError as e:
            if intento:
                return None, f"No se pudo conectar con ScrapeCreators: {type(e).__name__}: {e}"
            time.sleep(2)
            continue
        if r.status_code in (500, 502, 503) and not intento:
            time.sleep(2)
            continue
        if r.status_code >= 400:
            motivo = {401: "clave no válida", 402: "sin créditos o límite de la clave", 404: "no encontrado",
                      429: "demasiadas peticiones"}.get(r.status_code, "error")
            return None, f"ScrapeCreators respondió {r.status_code} ({motivo}): {r.text[:300]}"
        try:
            return r.json(), None
        except ValueError:
            return None, f"Respuesta no JSON de ScrapeCreators: {r.text[:300]}"
    return None, "ScrapeCreators no respondió."


def _lista_posts(datos) -> list[dict]:
    """La lista de posts/videos de una respuesta (claves conocidas o la lista de dicts más grande)."""
    for k in ("aweme_list", "items", "reels", "shorts", "videos", "posts", "comments", "data"):
        v = datos.get(k) if isinstance(datos, dict) else None
        if isinstance(v, list) and v and isinstance(v[0], dict):
            return v
    mejor: list = []

    def rec(o, prof=0):
        nonlocal mejor
        if prof > 4:
            return
        if isinstance(o, list):
            if o and isinstance(o[0], dict) and len(o) > len(mejor):
                mejor = o
            for x in o[:3]:
                rec(x, prof + 1)
        elif isinstance(o, dict):
            for x in o.values():
                rec(x, prof + 1)

    rec(datos)
    return mejor


CLAVES_VISTAS = ["play_count", "playCount", "view_count", "viewCount", "viewCountInt", "video_view_count",
                 "video_play_count", "ig_play_count", "fb_play_count", "views"]
CLAVES_LIKES = ["digg_count", "diggCount", "like_count", "likeCount", "likeCountInt", "likes", "reaction_count",
                "reactionCount"]
CLAVES_COMENT = ["comment_count", "commentCount", "commentCountInt", "comments_count", "commentsCount"]
CLAVES_COMPART = ["share_count", "shareCount", "reshare_count", "shares"]


def _fecha(v) -> str:
    if v in (None, ""):
        return ""
    if isinstance(v, str) and re.fullmatch(r"(19|20)\d{6}", v):  # 20050423 (upload_date de yt-dlp)
        return f"{v[:4]}-{v[4:6]}-{v[6:]}"
    if isinstance(v, (int, float)) or (isinstance(v, str) and v.isdigit()):
        n = int(v)
        n = n / 1000 if n > 10**11 else n
        return dt.datetime.fromtimestamp(n, dt.timezone.utc).strftime("%Y-%m-%d")
    s = str(v)
    m = re.match(r"(\d{4})-?(\d{2})-?(\d{2})", s)
    return f"{m.group(1)}-{m.group(2)}-{m.group(3)}" if m else s[:20]


def _post(item: dict, plataforma: str) -> dict:
    texto = _buscar(item, ["desc", "caption.text", "caption", "description", "title", "text", "message"])
    url = _buscar(item, ["url", "share_url", "permalink", "link", "webpage_url"])
    if not url and plataforma == "tiktok" and item.get("aweme_id"):
        autor = _buscar(item, ["author.unique_id", "author.uniqueId"]) or "_"
        url = f"https://www.tiktok.com/@{autor}/video/{item['aweme_id']}"
    if not url and plataforma == "instagram" and item.get("code"):
        url = f"https://www.instagram.com/reel/{item['code']}/"
    return {
        "fecha": _fecha(_buscar(item, ["create_time", "createTime", "taken_at", "creation_time", "publishDate",
                                       "publishedTime", "upload_date", "timestamp", "created_at"])),
        "vistas": _num(_buscar(item, CLAVES_VISTAS)),
        "me_gusta": _num(_buscar(item, CLAVES_LIKES)),
        "comentarios": _num(_buscar(item, CLAVES_COMENT)),
        "compartidos": _num(_buscar(item, CLAVES_COMPART)),
        "texto": _corto(texto or "", 300),
        "url": url or "",
    }


def _perfil(datos: dict) -> dict:
    seguidores = _num(_buscar(datos, ["followerCount", "follower_count", "edge_followed_by.count", "subscriberCount",
                                      "followersCount", "followers", "follower_count_text"]))
    if seguidores is None:
        seguidores = _num(_buscar(datos, ["subscriberCountText", "followersText"]))
    enlaces = _buscar(datos, ["bioLink.link", "bio_links", "external_url", "links", "website"])
    if isinstance(enlaces, list):
        enlaces = ", ".join(_texto(e.get("url") if isinstance(e, dict) else e) for e in enlaces[:5])
    return {
        "nombre": _texto(_buscar(datos, ["nickname", "full_name", "name", "title", "pageName"]) or ""),
        "usuario": _texto(_buscar(datos, ["uniqueId", "unique_id", "username", "handle", "channel"]) or ""),
        "bio": _corto(_buscar(datos, ["signature", "biography", "description", "intro", "about"]) or "", 400),
        "seguidores": seguidores,
        "siguiendo": _num(_buscar(datos, ["followingCount", "following_count", "edge_follow.count"])),
        "me_gusta_totales": _num(_buscar(datos, ["heartCount", "heart", "total_favorited", "likeCount"])),
        "posts_totales": _num(_buscar(datos, ["videoCount", "media_count", "edge_owner_to_timeline_media.count",
                                              "videoCountText"])),
        "enlaces": _texto(enlaces or ""),
    }


def _handle(perfil: str) -> str:
    """'@fiirmmoo', 'fiirmmoo' o una URL de perfil -> 'fiirmmoo'."""
    p = perfil.strip()
    if p.startswith("http"):
        partes = [x for x in urlparse(p).path.split("/") if x]
        p = next((x for x in partes if x.startswith("@")), partes[0] if partes else "")
    return p.lstrip("@").strip()


# ----------------------------------------------------------------------------------------- transcripciones

def _vtt_a_segmentos(vtt: str) -> list[tuple[float | None, str]]:
    """Convierte WEBVTT (también los subtítulos automáticos 'rodantes' de YouTube) en [(segundo, texto)] sin repetir."""
    segs: list[tuple[float | None, str]] = []
    recientes: list[str] = []
    t_actual = None
    for linea in vtt.splitlines():
        linea = linea.strip("﻿").strip()
        m = re.match(r"(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})\s*-->", linea)
        if m:
            h, mi, s = int(m.group(1) or 0), int(m.group(2)), int(m.group(3))
            t_actual = h * 3600 + mi * 60 + s
            continue
        if not linea or linea.startswith(("WEBVTT", "Kind:", "Language:", "NOTE", "STYLE")) or linea.isdigit():
            continue
        limpio = re.sub(r"<[^>]+>", "", linea).replace("&nbsp;", " ").replace("&amp;", "&").strip()
        limpio = re.sub(r"\\n$", "", limpio).strip()
        if not limpio or limpio in recientes:
            continue
        recientes = (recientes + [limpio])[-4:]
        segs.append((t_actual, limpio))
    return segs


def _transcripcion_sc(plataforma: str, url: str) -> tuple[list, str | None]:
    """Transcripción desde ScrapeCreators. Devuelve (segmentos, error)."""
    ruta = {"tiktok": "v1/tiktok/video/transcript", "instagram": "v2/instagram/media/transcript",
            "facebook": "v1/facebook/post/transcript", "youtube": "v1/youtube/video/transcript"}[plataforma]
    datos, err = _sc_get(ruta, {"url": url})
    if err:
        return [], err
    t = datos.get("transcript")
    if isinstance(t, list):  # YouTube: [{text, startMs}]
        return [(_num(x.get("startMs", 0)) / 1000 if x.get("startMs") is not None else None, _texto(x.get("text")))
                for x in t if _texto(x.get("text"))], None
    if isinstance(t, str) and "-->" in t:  # TikTok: WEBVTT
        return _vtt_a_segmentos(t), None
    if isinstance(t, str) and t.strip():  # Facebook: texto por líneas
        return [(None, x.strip()) for x in t.splitlines() if x.strip()], None
    trs = datos.get("transcripts")  # Instagram
    if isinstance(trs, list) and trs:
        return [(None, _texto(x.get("text"))) for x in trs if _texto(x.get("text"))], None
    return [], "ScrapeCreators no devolvió transcripción para este video."


def _bloques(segs: list, cada=30) -> list[str]:
    """Agrupa segmentos en bloques cortos de ~30 s con marca de tiempo (o de ~400 caracteres si no hay tiempos)."""
    if not segs:
        return []
    if all(t is None for t, _ in segs):
        bloques, actual = [], ""
        for _, tx in segs:
            actual = (actual + " " + tx).strip()
            if len(actual) > 400:
                bloques.append(actual)
                actual = ""
        return bloques + ([actual] if actual else [])
    bloques, inicio, actual = [], None, []
    for t, tx in segs:
        t = t if t is not None else (inicio or 0)
        if inicio is None:
            inicio = t
        if t - inicio >= cada and actual:
            bloques.append(f"**[{_mmss(inicio)}–{_mmss(t)}]** " + " ".join(actual))
            inicio, actual = t, []
        actual.append(tx)
    if actual:
        bloques.append(f"**[{_mmss(inicio)}–…]** " + " ".join(actual))
    return bloques


# ----------------------------------------------------------------------------------------- yt-dlp (sin cookies)

def _ytdlp(args: list[str], cookies: str = "", timeout=180) -> subprocess.CompletedProcess:
    cmd = [sys.executable, "-m", "yt_dlp", "--ignore-config", "--no-warnings", "--no-playlist"]
    if cookies:
        cmd += ["--cookies-from-browser", cookies]
    return subprocess.run(cmd + args, capture_output=True, text=True, encoding="utf-8", errors="replace",
                          timeout=timeout)


def _info_ytdlp(url: str, cookies_param: str) -> tuple[dict | None, str, str]:
    """Metadatos con yt-dlp. Primero SIN cookies; solo si falla y hay un perfil configurado, con ese perfil.
    Devuelve (info, modo_cookies, error)."""
    intentos = [""]
    perfil = cookies_param or _env("YTDLP_COOKIES_FROM_BROWSER")
    if perfil:
        intentos.append(perfil)
    err = ""
    for ck in intentos:
        try:
            r = _ytdlp(["-J", "--skip-download", url], ck)
        except subprocess.TimeoutExpired:
            err = "yt-dlp tardó demasiado"
            continue
        if r.returncode == 0 and r.stdout.strip():
            try:
                return json.loads(r.stdout), (f"perfil {ck}" if ck else "sin cookies"), ""
            except ValueError:
                err = "yt-dlp devolvió algo que no es JSON"
                continue
        err = (r.stderr or r.stdout).strip().splitlines()[-1:] or ["error desconocido"]
        err = err[0][:300]
    return None, "", err


def _elegir_subs(info: dict, idiomas: list[str]) -> tuple[str, str] | None:
    """(clave de idioma, 'manual'|'auto') del mejor subtítulo: manual > automático original (-orig) > automático."""
    manual = {k: v for k, v in (info.get("subtitles") or {}).items() if not k.startswith("live_chat")}
    auto = info.get("automatic_captions") or {}
    for pref in idiomas:
        for k in manual:
            if k.lower().split("-")[0] == pref:
                return k, "manual"
    for k in auto:
        if k.endswith("-orig"):
            return k, "auto"
    for pref in idiomas:
        for k in auto:
            if k.lower() == pref:
                return k, "auto"
    if manual:
        return next(iter(manual)), "manual"
    return None


def _subs_ytdlp(url: str, clave: str, tipo: str, cookies: str) -> list:
    with tempfile.TemporaryDirectory(prefix="mediapulse_") as tmp:
        args = ["--skip-download", "--write-subs" if tipo == "manual" else "--write-auto-subs", "--sub-langs", clave,
                "--sub-format", "vtt/best", "-o", str(Path(tmp) / "s.%(ext)s"), url]
        try:
            _ytdlp(args, cookies, timeout=120)
        except subprocess.TimeoutExpired:
            return []
        for f in sorted(Path(tmp).glob("*")):
            if f.suffix.lower() in (".vtt", ".srt"):
                return _vtt_a_segmentos(f.read_text(encoding="utf-8", errors="replace"))
    return []


# ----------------------------------------------------------------------------------------- Obsidian

def _boveda() -> Path | None:
    p = _env("OBSIDIAN_VAULT_PATH")
    return Path(p) if p and Path(p).is_dir() else None


def _nombre_archivo(s: str, n=60) -> str:
    s = re.sub(r'[<>:"/\\|?*\x00-\x1f#\[\]^]', " ", s or "")
    s = re.sub(r"\s+", " ", s).strip(" .")
    return (s[:n].rstrip(" .") or "sin-nombre")


def _etiqueta(s: str) -> str:
    s = unicodedata.normalize("NFKD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


SINONIMOS = {
    "video": {"tiktok": ["video de TikTok", "TikTok video", "clip"], "instagram": ["reel de Instagram", "Instagram reel", "clip"],
              "facebook": ["reel de Facebook", "Facebook reel", "clip"], "youtube": ["short de YouTube", "YouTube Short", "video"]},
    "perfil": {"tiktok": ["perfil de TikTok", "TikTok profile", "cuenta", "account"],
               "instagram": ["perfil de Instagram", "Instagram profile", "cuenta", "account"],
               "facebook": ["página de Facebook", "Facebook page", "perfil", "account"],
               "youtube": ["canal de YouTube", "YouTube channel", "perfil", "account"]},
}


def _cabecera(titulo: str, plataforma: str, tipo: str, autor: str, tema: str, texto_base: str) -> tuple[str, list, list]:
    tags = [plataforma, tipo, "investigacion-redes"]
    for w in re.findall(r"[\wáéíóúñü]{4,}", tema or "", flags=re.I)[:4]:
        tags.append(_etiqueta(w))
    tags += [_etiqueta(h) for h in _hashtags(texto_base, 5)]
    tags = list(dict.fromkeys(t for t in tags if t))[:10]
    alias = [tema, autor, f"@{autor.lstrip('@')}" if autor else "",
             _corto(re.sub(r"\s*\((TikTok|Instagram|Facebook|YouTube)\)$", "", titulo), 50)]
    alias += [f"#{h}" for h in _hashtags(texto_base, 2)]
    alias += SINONIMOS[tipo][plataforma]
    out, vistos = [], set()
    for a in alias:
        a = _texto(a)
        if a and a.lower() not in vistos:
            vistos.add(a.lower())
            out.append(a)
    extra = ["investigación de redes", "social media research", "dropshipping", "competencia", "competitor"]
    for e in extra:
        if len(out) >= 5:
            break
        if e.lower() not in vistos:
            out.append(e)
            vistos.add(e.lower())
    out = out[:8]
    cab = f"# {titulo}\nEtiquetas: " + " ".join("#" + t for t in tags) + "\nAlias: " + ", ".join(out) + "\n"
    return cab, tags, out


INDICE_CAB = ("# Índice de investigación de redes\n"
              "Etiquetas: #investigacion-redes #indice\n"
              "Alias: índice de investigación, research index, notas de redes, social media notes, investigación\n\n"
              "| Fecha | Plataforma | Autor | Tema | Palabras clave / Alias | Ruta de la nota |\n"
              "|---|---|---|---|---|---|\n")


def _celda(s: str) -> str:
    return _texto(s).replace("|", "/")


def _guardar(rel: str, md_cabecera: str, md_cuerpo: str, es_perfil: bool, fila: dict) -> dict:
    """Escribe la nota (y la fila del índice) en la bóveda local. Sin bóveda (modo nube) devuelve la nota para que
    Claude la guarde con el conector Obsidian 2.0."""
    fila_md = "| " + " | ".join(_celda(fila[k]) for k in ("fecha", "plataforma", "autor", "tema", "claves")) + \
              f" | [[{rel[:-3]}]] |"
    boveda = _boveda()
    if not boveda:
        return {"guardado": False, "motivo": "OBSIDIAN_VAULT_PATH no está configurado o la carpeta no existe (modo nube).",
                "ruta_sugerida": rel, "fila_indice": fila_md,
                "como_guardar": "Guarda 'nota_markdown' con el conector Obsidian 2.0 en esa ruta y agrega la fila a "
                                "investigacion-redes/_Indice-Investigacion.md.",
                "nota_markdown": md_cabecera + "\n" + md_cuerpo}
    destino = boveda / rel
    destino.parent.mkdir(parents=True, exist_ok=True)
    marca = "<!-- media-pulse: las secciones nuevas van arriba -->"
    if es_perfil and destino.exists():
        viejo = destino.read_text(encoding="utf-8")
        if marca in viejo:
            _, resto = viejo.split(marca, 1)
        else:  # nota escrita a mano: se conserva entera debajo
            resto = "\n" + viejo
        destino.write_text(md_cabecera + "\n" + marca + "\n" + md_cuerpo + "\n" + resto.lstrip("\n"), encoding="utf-8")
    else:
        destino.write_text(md_cabecera + "\n" + (marca + "\n" if es_perfil else "") + md_cuerpo, encoding="utf-8")
    indice = boveda / "investigacion-redes" / "_Indice-Investigacion.md"
    if not indice.exists():
        indice.write_text(INDICE_CAB, encoding="utf-8")
    with indice.open("a", encoding="utf-8") as f:
        f.write(fila_md + "\n")
    return {"guardado": True, "ruta": str(destino), "ruta_en_boveda": rel, "indice": str(indice)}


def _ratio(a, b) -> str:
    return f"{a / b * 100:.1f} %" if a is not None and b else "—"


# ----------------------------------------------------------------------------------------- herramientas MCP

@mcp.tool
def inspect_media_url(url: str, languages: str = "es,en", transcript_fallback: bool = True,
                      cookies_from_browser: str = "", save_to_obsidian: bool = True, topic_hint: str = "") -> dict:
    """Datos rápidos de UN video de TikTok, Instagram, Facebook o YouTube: título, descripción, autor, duración,
    métricas, música y la transcripción disponible (subtítulos con yt-dlp; si no hay, ScrapeCreators).
    yt-dlp corre SIN cookies. Solo si falla y se pasa cookies_from_browser (o YTDLP_COOKIES_FROM_BROWSER en el .env)
    usa ese perfil, que debe ser un perfil VACÍO de Chrome (p. ej. 'chrome:Perfil-vacio'), nunca el de Firmo.
    No analiza lo visual: para eso usa deep_visual_analysis (método ver_video.py).
    topic_hint: tema o producto (p. ej. 'asiento de baño bebé') para Etiquetas, Alias y el nombre de la nota."""
    plataforma = plataforma_de(url)
    if not plataforma:
        return {"error": "No reconozco la red de ese enlace (TikTok, Instagram, Facebook o YouTube)."}
    idiomas = [x.strip().lower() for x in languages.split(",") if x.strip()] or ["es", "en"]
    avisos: list[str] = []
    info, modo_ck, err = _info_ytdlp(url, cookies_from_browser)
    datos: dict = {"plataforma": plataforma, "url": url}
    if info:
        datos.update({
            "titulo": info.get("title") or "", "descripcion": info.get("description") or "",
            "autor": info.get("uploader") or info.get("channel") or info.get("creator") or "",
            "usuario": info.get("uploader_id") or info.get("channel_id") or "",
            "duracion_s": info.get("duration"),
            "fecha_publicacion": _fecha(info.get("timestamp") or info.get("upload_date")),
            "vistas": info.get("view_count"), "me_gusta": info.get("like_count"),
            "comentarios": info.get("comment_count"), "compartidos": info.get("repost_count"),
            "musica": " — ".join(x for x in (info.get("track"), info.get("artist")) if x),
            "etiquetas_del_video": (info.get("tags") or [])[:15], "url": info.get("webpage_url") or url,
            "fuente_metadatos": f"yt-dlp ({modo_ck})",
        })
    else:
        avisos.append(f"yt-dlp no pudo leerlo ({err}).")
        ruta = {"tiktok": "v2/tiktok/video", "instagram": "v1/instagram/post", "facebook": "v1/facebook/post",
                "youtube": "v1/youtube/video"}[plataforma]
        sc, sc_err = _sc_get(ruta, {"url": url})
        if sc:
            p = _post(sc, plataforma)
            datos.update({"titulo": _corto(p["texto"], 90), "descripcion": p["texto"],
                          "autor": _texto(_buscar(sc, ["author.nickname", "author.unique_id", "owner.username",
                                                       "author.name", "channel.title", "channel"]) or ""),
                          "fecha_publicacion": p["fecha"], "vistas": p["vistas"], "me_gusta": p["me_gusta"],
                          "comentarios": p["comentarios"], "compartidos": p["compartidos"],
                          "duracion_s": _num(_buscar(sc, ["duration", "lengthSeconds", "video_duration"])),
                          "fuente_metadatos": "ScrapeCreators"})
        else:
            avisos.append(sc_err or "")
            return {"error": "No pude leer el video ni con yt-dlp ni con ScrapeCreators.", "avisos": avisos}
    # Transcripción: subtítulos de yt-dlp -> ScrapeCreators
    segs, fuente_tr = [], "no hay"
    if info:
        eleccion = _elegir_subs(info, idiomas)
        if eleccion:
            segs = _subs_ytdlp(datos["url"], eleccion[0], eleccion[1], cookies_from_browser if modo_ck != "sin cookies" else "")
            if segs:
                fuente_tr = f"subtítulos {eleccion[1]} de la red ({eleccion[0]}, yt-dlp)"
    if not segs and transcript_fallback:
        segs, e2 = _transcripcion_sc(plataforma, datos["url"])
        if segs:
            fuente_tr = "ScrapeCreators (gasta créditos)"
        elif e2:
            avisos.append("Sin transcripción: " + e2)
    datos["transcripcion_fuente"] = fuente_tr
    datos["transcripcion"] = [{"t": _mmss(t) if t is not None else None, "texto": tx} for t, tx in segs]
    datos["analisis_visual"] = ("Este servidor no mira los cuadros. Para ver el video a fondo (30 fps y audio cada "
                                f"1000 ms) usa: {VER_VIDEO}")
    if avisos:
        datos["avisos"] = [a for a in avisos if a]
    if save_to_obsidian:
        datos["obsidian"] = _nota_video(datos, segs, topic_hint)
    return datos


def _nota_video(d: dict, segs: list, tema: str) -> dict:
    plat, autor = d["plataforma"], d.get("autor") or d.get("usuario") or "desconocido"
    tema_c = tema or " ".join(re.findall(r"[\wáéíóúñü]+", d.get("titulo") or "", flags=re.I)[:6]) or "video"
    hoy = dt.date.today().isoformat()
    rel = f"investigacion-redes/videos/{plat}/{hoy} - {_nombre_archivo(autor, 40)} - {_nombre_archivo(tema_c, 50)}.md"
    base = (d.get("descripcion") or "") + " " + (d.get("titulo") or "")
    cab, tags, alias = _cabecera(f"{_corto(d.get('titulo') or tema_c, 90)} ({NOMBRE_RED[plat]})", plat, "video", autor,
                                 tema, base)
    gancho = segs[0][1] if segs else _primera_frase(d.get("descripcion") or d.get("titulo") or "", 120)
    v, l, c = d.get("vistas"), d.get("me_gusta"), d.get("comentarios")
    destaca = f"{_fmt(v)} vistas, {_fmt(l)} me gusta ({_ratio(l, v)} de las vistas), {_fmt(c)} comentarios"
    if d.get("duracion_s"):
        destaca += f"; dura {int(d['duracion_s'])} s"
    cuerpo = [
        "## 1. Ficha rápida",
        f"- **Plataforma:** {NOMBRE_RED[plat]} · **Autor:** {autor}" + (f" (@{d['usuario'].lstrip('@')})" if d.get("usuario") else ""),
        f"- **Link original:** {d.get('url')}",
        f"- **Fecha de publicación:** {d.get('fecha_publicacion') or '—'} · **Analizado:** {hoy}",
        f"- **Métricas:** {_fmt(v)} vistas · {_fmt(l)} me gusta · {_fmt(c)} comentarios · {_fmt(d.get('compartidos'))} compartidos",
        "- **Resumen ejecutivo** (automático, revísalo):",
        f"  1. De qué trata: {_primera_frase(d.get('titulo') or d.get('descripcion') or '—')}",
        f"  2. Gancho principal: «{_corto(gancho, 140)}»",
        f"  3. Por qué destaca: {destaca}.",
        "",
        "## 2. Puntos clave / estructura",
    ]
    if d.get("duracion_s"):
        cuerpo.append(f"- Duración: {int(d['duracion_s'])} s")
    if d.get("musica"):
        cuerpo.append(f"- Música: {d['musica']}")
    hs = _hashtags(base)
    if hs:
        cuerpo.append("- Hashtags: " + " ".join("#" + h for h in hs))
    cuerpo.append(f"- Transcripción: {d.get('transcripcion_fuente')}")
    cuerpo.append(f"- Fuente de los metadatos: {d.get('fuente_metadatos')}")
    cuerpo.append(f"- Para el análisis visual a fondo (30 fps, audio cada 1000 ms): `{VER_VIDEO}`")
    cuerpo += ["", "## 3. Transcripción y datos completos", "### Transcripción"]
    bl = _bloques(segs)
    cuerpo += [f"{b}\n" for b in bl] if bl else ["_No hay transcripción disponible._", ""]
    desc = d.get("descripcion") or ""
    if desc:
        cuerpo.append("### Descripción")
        cuerpo += [p.strip() + "\n" for p in re.split(r"\n\s*\n|\n", desc) if p.strip()][:20]
    fila = {"fecha": hoy, "plataforma": NOMBRE_RED[plat], "autor": autor, "tema": tema_c, "claves": ", ".join(alias[:6])}
    return _guardar(rel, cab, "\n".join(cuerpo) + "\n", False, fila)


@mcp.tool
def inspect_profile_metrics(platform: str, profile: str, limit: int = 10, youtube_content: str = "shorts",
                            save_to_obsidian: bool = True, topic_hint: str = "") -> dict:
    """Perfil y métricas de los últimos posts (vistas, me gusta, comentarios, compartidos, textos y enlaces) de una
    cuenta pública de tiktok, instagram, facebook o youtube, con ScrapeCreators (gasta créditos: ~2 por consulta).
    profile: @usuario, usuario o URL del perfil (Facebook necesita la URL de la página o su nombre).
    youtube_content: 'shorts' o 'videos'. Guarda o actualiza la nota del perfil en Obsidian (lo nuevo arriba)."""
    plat = platform.lower().strip()
    if plat not in PLATAFORMAS:
        return {"error": f"platform debe ser una de: {', '.join(PLATAFORMAS)}"}
    h = _handle(profile)
    limit = max(1, min(int(limit or 10), 50))
    if plat == "tiktok":
        perfil, e1 = _sc_get("v1/tiktok/profile", {"handle": h})
        posts, e2 = _sc_get("v3/tiktok/profile/videos", {"handle": h, "trim": True})
    elif plat == "instagram":
        perfil, e1 = _sc_get("v1/instagram/profile", {"handle": h, "trim": True})
        posts, e2 = _sc_get("v2/instagram/user/posts", {"handle": h, "trim": True})
    elif plat == "facebook":
        url = profile if profile.startswith("http") else f"https://www.facebook.com/{h}"
        perfil, e1 = _sc_get("v1/facebook/profile", {"url": url})
        posts, e2 = _sc_get("v1/facebook/profile/reels", {"url": url})
    else:
        params = {"url": profile} if profile.startswith("http") and "@" not in profile else {"handle": h}
        perfil, e1 = _sc_get("v1/youtube/channel", params)
        cid = (perfil or {}).get("channelId")
        ruta = "v1/youtube/channel/shorts" if youtube_content != "videos" else "v1/youtube/channel-videos"
        posts, e2 = _sc_get(ruta, {"channelId": cid} if cid else {"handle": h})
    if e1 and e2:
        return {"error": e1 if e1 == e2 else f"{e1} / {e2}"}
    info = _perfil(perfil or {})
    if "/" in info["usuario"] or info["usuario"].startswith("http"):
        info["usuario"] = _handle(info["usuario"])
    info["usuario"] = info["usuario"] or h
    lista = [_post(x, plat) for x in _lista_posts(posts or {})][:limit]
    vistas = [p["vistas"] for p in lista if p["vistas"] is not None]
    resumen = {
        "posts_analizados": len(lista),
        "vistas_promedio": int(statistics.mean(vistas)) if vistas else None,
        "vistas_mediana": int(statistics.median(vistas)) if vistas else None,
        "mejor_post": max(lista, key=lambda p: p["vistas"] or -1) if vistas else None,
        "peor_post": min(lista, key=lambda p: p["vistas"] if p["vistas"] is not None else 10**18) if vistas else None,
    }
    out = {"plataforma": plat, "perfil": info, "resumen": resumen, "posts": lista,
           "avisos": [e for e in (e1, e2) if e], "fuente": "ScrapeCreators"}
    if save_to_obsidian:
        out["obsidian"] = _nota_perfil(plat, info, resumen, lista, topic_hint)
    return out


def _nota_perfil(plat: str, info: dict, res: dict, posts: list, tema: str) -> dict:
    usuario = info.get("usuario") or info.get("nombre") or "perfil"
    rel = f"investigacion-redes/perfiles/{plat}/{_nombre_archivo(usuario, 60)}.md"
    base = " ".join([info.get("bio") or ""] + [p["texto"] for p in posts])
    cab, tags, alias = _cabecera(f"@{usuario} ({NOMBRE_RED[plat]})", plat, "perfil", usuario, tema or info.get("nombre", ""), base)
    ahora = dt.datetime.now().strftime("%Y-%m-%d %H:%M")
    mejor = res.get("mejor_post") or {}
    cuerpo = [
        f"## Análisis del {ahora}",
        "### 1. Ficha rápida",
        f"- **Plataforma:** {NOMBRE_RED[plat]} · **Autor:** {info.get('nombre') or usuario} (@{usuario})",
        f"- **Seguidores:** {_fmt(info.get('seguidores'))} · **Siguiendo:** {_fmt(info.get('siguiendo'))} · "
        f"**Posts totales:** {_fmt(info.get('posts_totales'))} · **Me gusta totales:** {_fmt(info.get('me_gusta_totales'))}",
        f"- **Enlaces de la bio:** {info.get('enlaces') or '—'}",
        "- **Resumen ejecutivo** (automático, revísalo):",
        f"  1. Quién es: {_corto(info.get('bio') or info.get('nombre') or usuario, 160)}",
        f"  2. Gancho que más funciona: «{_corto(mejor.get('texto') or '—', 120)}» ({_fmt(mejor.get('vistas'))} vistas)",
        f"  3. Por qué destaca: {_fmt(res.get('vistas_promedio'))} vistas de promedio y {_fmt(res.get('vistas_mediana'))} "
        f"de mediana en sus últimos {res.get('posts_analizados')} posts.",
        "",
        "### 2. Puntos clave",
    ]
    top = sorted([p for p in posts if p["vistas"] is not None], key=lambda p: -p["vistas"])[:3]
    for p in top:
        cuerpo.append(f"- {_fmt(p['vistas'])} vistas · {_fmt(p['me_gusta'])} me gusta · «{_corto(p['texto'], 80)}» {p['url']}")
    if not top:
        cuerpo.append("- La red no devolvió vistas por post.")
    cuerpo += ["", "### 3. Datos completos (últimos posts)",
               "| Fecha | Vistas | Me gusta | Coment. | Texto | Enlace |", "|---|---|---|---|---|---|"]
    for p in posts:
        cuerpo.append(f"| {p['fecha']} | {_fmt(p['vistas'])} | {_fmt(p['me_gusta'])} | {_fmt(p['comentarios'])} | "
                      f"{_celda(_corto(p['texto'], 70))} | {p['url']} |")
    fila = {"fecha": ahora[:10], "plataforma": NOMBRE_RED[plat], "autor": "@" + usuario, "tema": tema or "perfil",
            "claves": ", ".join(alias[:6])}
    return _guardar(rel, cab, "\n".join(cuerpo) + "\n", True, fila)


@mcp.tool
def inspect_post_comments(url: str, limit: int = 30, save_to_obsidian: bool = True, topic_hint: str = "") -> dict:
    """Comentarios de un video o post de TikTok, Instagram, Facebook o YouTube (ScrapeCreators, gasta créditos).
    Útil para leer objeciones, dudas y lenguaje real del público."""
    plat = plataforma_de(url)
    if not plat:
        return {"error": "No reconozco la red de ese enlace."}
    ruta = {"tiktok": "v1/tiktok/video/comments", "instagram": "v2/instagram/post/comments",
            "facebook": "v1/facebook/post/comments", "youtube": "v1/youtube/video/comments"}[plat]
    datos, err = _sc_get(ruta, {"url": url})
    if err:
        return {"error": err}
    coms = []
    for c in _lista_posts(datos)[: max(1, min(int(limit or 30), 200))]:
        coms.append({"texto": _corto(_buscar(c, ["text", "content", "comment", "body"]) or "", 400),
                     "autor": _texto(_buscar(c, ["user.unique_id", "user.username", "author.name", "author",
                                                 "username", "owner.username"]) or ""),
                     "me_gusta": _num(_buscar(c, ["digg_count", "like_count", "likeCount", "likes", "reaction_count"]))})
    out = {"plataforma": plat, "url": url, "comentarios": coms, "fuente": "ScrapeCreators"}
    if save_to_obsidian:
        hoy = dt.date.today().isoformat()
        tema_c = (topic_hint or "comentarios").strip()
        rel = f"investigacion-redes/videos/{plat}/{hoy} - comentarios - {_nombre_archivo(tema_c, 50)}.md"
        base = " ".join(c["texto"] for c in coms)
        cab, _, alias = _cabecera(f"Comentarios: {tema_c} ({NOMBRE_RED[plat]})", plat, "video", "", topic_hint, base)
        top = sorted([c for c in coms if c["me_gusta"] is not None], key=lambda c: -c["me_gusta"])[:5]
        cuerpo = ["## 1. Ficha rápida", f"- **Plataforma:** {NOMBRE_RED[plat]} · **Link:** {url} · **Analizado:** {hoy}",
                  f"- **Comentarios leídos:** {len(coms)}", "- **Resumen ejecutivo** (automático, revísalo):",
                  f"  1. De qué hablan: {_corto(' / '.join(c['texto'] for c in coms[:3]), 160)}",
                  f"  2. El más apoyado: «{_corto(top[0]['texto'], 120) if top else '—'}»",
                  f"  3. Por qué importa: el lenguaje real del público sirve para ganchos y objeciones.", "",
                  "## 2. Puntos clave"] + [f"- ({_fmt(c['me_gusta'])} me gusta) «{_corto(c['texto'], 140)}»" for c in top] + \
                 ["", "## 3. Datos completos"] + [f"- **{c['autor'] or 'anónimo'}:** {c['texto']}" for c in coms]
        fila = {"fecha": hoy, "plataforma": NOMBRE_RED[plat], "autor": "comentarios", "tema": tema_c,
                "claves": ", ".join(alias[:6])}
        out["obsidian"] = _guardar(rel, cab, "\n".join(cuerpo) + "\n", False, fila)
    return out


@mcp.tool
def external_catalog_lookup(endpoint: str, params: dict, save_to_obsidian: bool = True, topic_hint: str = "") -> dict:
    """Consulta libre a la API de ScrapeCreators (https://api.scrapecreators.com/{endpoint}) con el header x-api-key.
    endpoint: p. ej. 'v1/tiktok/search/keyword', 'v2/instagram/reels/search' o 'tiktok/profile' (sin versión = v1).
    params: los de la documentación (https://docs.scrapecreators.com), p. ej. {"query": "baby bath seat"}.
    Gasta créditos según el endpoint. Devuelve el JSON (recortado si es enorme) y un resumen de la lista principal."""
    datos, err = _sc_get(endpoint, params or {})
    if err:
        return {"error": err}
    partes = [p for p in endpoint.strip("/").split("/") if not re.fullmatch(r"v\d+", p)]
    plat = partes[0].lower() if partes and partes[0].lower() in PLATAFORMAS else None
    lista = _lista_posts(datos)
    resumen = [_post(x, plat or "") for x in lista[:25]] if lista else []
    out = {"endpoint": endpoint, "params": params, "creditos_restantes": (datos or {}).get("credits_remaining"),
           "resumen_lista": resumen, "json": _json_corto(datos)}
    if save_to_obsidian and plat:
        hoy = dt.date.today().isoformat()
        es_perfil = not re.search(r"video|post|reel|transcript|comment|search|short", endpoint, re.I)
        tema_c = topic_hint or " ".join(partes[1:]) or "consulta"
        sub = "perfiles" if es_perfil else "videos"
        nombre = _nombre_archivo(str((params or {}).get("handle") or tema_c), 60) if es_perfil else \
            f"{hoy} - ScrapeCreators - {_nombre_archivo(tema_c, 50)}"
        rel = f"investigacion-redes/{sub}/{plat}/{nombre}.md"
        base = " ".join(p["texto"] for p in resumen)
        cab, _, alias = _cabecera(f"{tema_c} ({NOMBRE_RED[plat]}, {endpoint})", plat, "perfil" if es_perfil else "video",
                                  str((params or {}).get("handle") or ""), topic_hint, base)
        vistas = [p["vistas"] for p in resumen if p["vistas"] is not None]
        cuerpo = [f"## Consulta del {hoy}" if es_perfil else "## 1. Ficha rápida",
                  f"- **Plataforma:** {NOMBRE_RED[plat]} · **Endpoint:** `{endpoint}` · **Parámetros:** `{json.dumps(params, ensure_ascii=False)}`",
                  f"- **Elementos en la lista principal:** {len(lista)}" + (f" · vistas máx. {_fmt(max(vistas))}, mediana {_fmt(int(statistics.median(vistas)))}" if vistas else ""),
                  "- **Resumen ejecutivo** (automático, revísalo):",
                  f"  1. Qué se consultó: {endpoint} sobre «{tema_c}».",
                  f"  2. Lo más visto: «{_corto(max(resumen, key=lambda p: p['vistas'] or -1)['texto'], 120) if resumen else '—'}»",
                  f"  3. Por qué importa: sirve como referencia de qué funciona en {NOMBRE_RED[plat]}.", "",
                  "## 2. Puntos clave"]
        cuerpo += [f"- {_fmt(p['vistas'])} vistas · «{_corto(p['texto'], 90)}» {p['url']}" for p in
                   sorted(resumen, key=lambda p: -(p["vistas"] or 0))[:5]] or ["- Sin lista de elementos."]
        cuerpo += ["", "## 3. Datos completos (JSON recortado)", "```json", _json_corto(datos, 12_000), "```"]
        fila = {"fecha": hoy, "plataforma": NOMBRE_RED[plat], "autor": str((params or {}).get("handle") or "ScrapeCreators"),
                "tema": tema_c, "claves": ", ".join(alias[:6])}
        out["obsidian"] = _guardar(rel, cab, "\n".join(cuerpo) + "\n", es_perfil, fila)
    return out


@mcp.tool
def scrapecreators_credit_balance() -> dict:
    """Créditos que quedan en la cuenta de ScrapeCreators."""
    datos, err = _sc_get("v1/account/credit-balance", {})
    return {"error": err} if err else datos


@mcp.tool
def deep_visual_analysis(url: str) -> dict:
    """Cuando hay que ANALIZAR LO VISUAL de un video a fondo (cortes, textos en pantalla, ritmo, producto, emoción),
    este servidor no lo hace: indica el método de Sanmi con ver_video.py (todos los cuadros a 30 fps, audio cada
    1000 ms, hojas con MM:SS y oído local, sin Gemini)."""
    return {
        "metodo": "ver_video.py (skill video-claude del repo sanmiguelyt955/claude)",
        "comando": VER_VIDEO.replace("<enlace>", url),
        "pasos": ["Corre el comando en la máquina donde trabaja Claude (la nube primero; local de respaldo).",
                  "Lee las hojas de cuadros (MM:SS), la transcripción, el volumen por segundo y oido.txt.",
                  "Para tono o emoción de un tramo, usa la herramienta oir (local, tramos de ≤30 s).",
                  "Si no alcanzas a mirar todas las hojas, di cuántas viste de cuántas."],
        "nota": "Para TikTok/Instagram/Facebook descarga el video o pásalo por Drive si la red bloquea la descarga.",
    }


@mcp.custom_route("/", methods=["GET"])
async def _salud(request):  # para que Render/Railway vean el servicio vivo (no revela nada)
    from starlette.responses import PlainTextResponse

    return PlainTextResponse("media-pulse-mcp ok")


# ----------------------------------------------------------------------------------------- arranque

def _selftest(red: bool) -> int:
    ok = True

    def linea(nombre, bien, detalle=""):
        nonlocal ok
        ok = ok and bien
        print(f"[{'OK' if bien else 'FALLA'}] {nombre}{': ' + detalle if detalle else ''}")

    linea("Python", sys.version_info >= (3, 10), sys.version.split()[0])
    try:
        r = subprocess.run([sys.executable, "-m", "yt_dlp", "--version"], capture_output=True, text=True, timeout=60)
        linea("yt-dlp", r.returncode == 0, r.stdout.strip() or r.stderr.strip()[:200])
    except Exception as e:  # noqa: BLE001
        linea("yt-dlp", False, str(e))
    ff = shutil.which("ffmpeg")
    if ff:
        r = subprocess.run([ff, "-version"], capture_output=True, text=True, timeout=60)
        linea("ffmpeg", r.returncode == 0, (r.stdout.splitlines() or ["?"])[0][:80])
    else:
        print("[AVISO] ffmpeg no está en el PATH (no lo necesita este servidor; sí ver_video.py).")
    print(f"[INFO] .env: {AQUI / '.env'} ({'existe' if (AQUI / '.env').exists() else 'no existe'})")
    print(f"[INFO] SCRAPECREATORS_API_KEY: {'puesta' if _env('SCRAPECREATORS_API_KEY') else 'falta (pégala en el .env)'}")
    b = _env("OBSIDIAN_VAULT_PATH")
    print(f"[INFO] OBSIDIAN_VAULT_PATH: {b or 'vacía'} ({'la carpeta existe' if _boveda() else 'no encontrada'})")
    print(f"[INFO] YTDLP_COOKIES_FROM_BROWSER: {_env('YTDLP_COOKIES_FROM_BROWSER') or 'vacía (sin cookies, lo recomendado)'}")

    async def herramientas():
        from fastmcp import Client

        async with Client(mcp) as c:
            return [t.name for t in await c.list_tools()]

    try:
        nombres = asyncio.run(herramientas())
        linea("Servidor MCP arranca", len(nombres) >= 5, ", ".join(nombres))
    except Exception as e:  # noqa: BLE001
        linea("Servidor MCP arranca", False, f"{type(e).__name__}: {e}")
    if red:
        info, modo, err = _info_ytdlp("https://www.youtube.com/watch?v=jNQXAC9IVRw", "")
        print(f"[{'OK' if info else 'AVISO'}] yt-dlp lee un video público ({modo or err})")
        if _env("SCRAPECREATORS_API_KEY"):
            d, e = _sc_get("v1/account/credit-balance", {})
            print(f"[{'OK' if d else 'AVISO'}] ScrapeCreators: {d if d else e}")
    return 0 if ok else 1


def main():
    ap = argparse.ArgumentParser(description="media-pulse-mcp")
    ap.add_argument("--http", action="store_true", help="servir por streamable-http (Render/Railway/VPS)")
    ap.add_argument("--host", default="0.0.0.0")
    ap.add_argument("--port", type=int, default=0)
    ap.add_argument("--selftest", action="store_true")
    ap.add_argument("--sin-red", action="store_true", help="en --selftest, no probar internet")
    a = ap.parse_args()
    if a.selftest:
        sys.exit(_selftest(not a.sin_red))
    if a.http:
        token = _env("MCP_HTTP_TOKEN")
        if len(token) < 16 or not re.fullmatch(r"[A-Za-z0-9_\-]+", token):
            sys.exit("Falta MCP_HTTP_TOKEN (mínimo 16 letras, números, - o _). Sin él, cualquiera podría gastar tus créditos.")
        port = a.port or int(os.environ.get("PORT", "8000"))
        print(f"media-pulse-mcp por HTTP en el puerto {port}, ruta /<MCP_HTTP_TOKEN>/mcp", file=sys.stderr)
        mcp.run(transport="streamable-http", host=a.host, port=port, path=f"/{token}/mcp")
    else:
        mcp.run()


if __name__ == "__main__":
    main()
