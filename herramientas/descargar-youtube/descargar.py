#!/usr/bin/env python3
"""Baja un video PUBLICO de YouTube con Firecrawl (formato `video`), sin Apify. 5 creditos por video; los fallos no se cobran.

  python3 -I descargar.py ENLACE [--salida CARPETA] [--calidad 1080p] [--intentos 5] [--audio]
  python3 -I descargar.py --creditos

En Claude Code en la nube el proxy pone la clave. Fuera: variable FIRECRAWL_API_KEY. Nunca la escribas en el chat ni en el repo.
"""
import argparse, json, os, re, subprocess, sys, time, urllib.error, urllib.request

API = os.environ.get('FIRECRAWL_API_URL', 'https://api.firecrawl.dev') + '/v2'
CLAVE = os.environ.get('FIRECRAWL_API_KEY') or 'fc-' + '0' * 32      # valor de relleno: lo cambia el proxy
COSTO = 5
TEMPORALES = {'SCRAPE_MEDIA_ACCESS_DENIED', 'SCRAPE_TIMEOUT', 'RED'}


def pedir(ruta, datos=None, espera=120):
    q = urllib.request.Request(API + ruta, data=json.dumps(datos).encode() if datos else None,
                               headers={'Authorization': 'Bearer ' + CLAVE, 'Content-Type': 'application/json'})
    try:
        return json.load(urllib.request.urlopen(q, timeout=espera))
    except urllib.error.HTTPError as e:
        cuerpo = e.read().decode('utf8', 'replace')
        try: r = json.loads(cuerpo)
        except ValueError: r = {'error': cuerpo[:200]}
        r.setdefault('code', 'RED' if e.code >= 500 else f'HTTP_{e.code}'); r['success'] = False
        return r
    except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
        return {'success': False, 'code': 'RED', 'error': str(e)}


def creditos():
    return (pedir('/team/credit-usage', espera=30).get('data') or {}).get('remainingCredits')


def id_video(enlace):
    m = re.search(r'(?:youtu\.be/|[?&]v=|/shorts/|/embed/|/live/)([\w-]{11})', enlace) or re.fullmatch(r'([\w-]{11})', enlace)
    return m.group(1) if m else None


def comprobar(f, audio=False):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,avg_frame_rate:format=duration',
                        '-of', 'json', f], capture_output=True, text=True)
    d = json.loads(r.stdout or '{}'); tipos = {s.get('codec_type'): s for s in d.get('streams', [])}
    if 'audio' not in tipos or (not audio and 'video' not in tipos):
        raise RuntimeError('el archivo bajado no tiene ' + ('audio' if 'audio' not in tipos else 'imagen'))
    v = tipos.get('video', {})
    return f"{v.get('width', '-')}x{v.get('height', '-')} · {v.get('avg_frame_rate', '-')} fps · {float(d['format']['duration']):.1f} s"


def bajar_youtube(enlace, carpeta='.', calidad='1080p', intentos=5, audio=False, pausa=5):
    vid = id_video(enlace)
    if not vid: raise ValueError('no es un enlace de un video de YouTube')
    os.makedirs(carpeta, exist_ok=True)
    destino = os.path.join(carpeta, vid + ('.mp3' if audio else f'-{calidad}.mp4'))
    if os.path.exists(destino): return destino                      # no pagar dos veces
    quedan = creditos()
    if quedan is not None and quedan < COSTO: raise RuntimeError(f'quedan {quedan} creditos de Firecrawl y hacen falta {COSTO}')
    formato = 'audio' if audio else {'type': 'video', 'maxResolution': calidad}
    for n in range(1, intentos + 1):
        r = pedir('/scrape', {'url': f'https://www.youtube.com/watch?v={vid}', 'formats': [formato], 'timeout': 110000}, 125)
        url = (r.get('data') or {}).get('audio' if audio else 'video')
        if url: break
        codigo = r.get('code', 'SIN_ARCHIVO')
        print(f"  intento {n}/{intentos}: {codigo} · {str(r.get('error', ''))[:120]}", file=sys.stderr, flush=True)
        if codigo not in TEMPORALES: raise RuntimeError(f"Firecrawl: {codigo} {r.get('error', '')}")
        if n < intentos: time.sleep(pausa * n)
    else:
        raise RuntimeError(f'Firecrawl no pudo en {intentos} intentos. Respaldos: README de herramientas/descargar-youtube')
    parcial = destino + '.parcial'                                  # el enlace caduca en 1 hora: se baja enseguida
    with urllib.request.urlopen(url, timeout=60) as e, open(parcial, 'wb') as s:
        while b := e.read(1 << 20): s.write(b)
    ficha = comprobar(parcial, audio); os.replace(parcial, destino)
    print(f'  bajado: {ficha} · {os.path.getsize(destino) / 1e6:.0f} MB · creditos {quedan} -> {creditos()}', file=sys.stderr)
    return destino


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('enlace', nargs='?'); p.add_argument('--salida', default='.'); p.add_argument('--calidad', default='1080p')
    p.add_argument('--intentos', type=int, default=5); p.add_argument('--audio', action='store_true'); p.add_argument('--creditos', action='store_true')
    a = p.parse_args()
    if a.creditos: print('creditos de Firecrawl:', creditos()); sys.exit()
    if not a.enlace: p.error('falta el enlace')
    try: print(bajar_youtube(a.enlace, a.salida, a.calidad, a.intentos, a.audio))
    except (RuntimeError, ValueError) as e: sys.exit(f'ERROR: {e}')
