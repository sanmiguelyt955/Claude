#!/usr/bin/env python3
"""Ver y oír un video EN LOCAL, sin cuotas ni conectores (lo que se usó con las lecciones de edición, dic-2026).

Un solo comando hace todo en paralelo:
  1. Imagen: lee TODOS los cuadros (a los fps reales del video, p. ej. 30), mide qué cambia entre cada uno
     y guarda cada estado de pantalla distinto en hojas 3x2 con su MM:SS.cc (para que Claude las lea con Read).
  2. Audio: volumen en dB y proporción de graves por segundo (1000 ms), para ver silencios, música y cortes.
  3. Voz: transcripción con faster-whisper (CPU, int8) con tiempos por frase.

Uso:
  python3 -I ver_local.py VIDEO [VIDEO ...] [--salida CARPETA] [--umbral 0.05] [--modelo small] [--idioma es]
  python3 -I ver_local.py "https://drive.google.com/file/d/ID/view"     # Drive público: lo baja primero

Salida por video (en CARPETA/<nombre>/): transcripcion.json y .txt, volumen.json, cambios.json, hojas/*.jpg, resumen.txt
"""
import argparse, json, os, re, subprocess, sys, urllib.request
from concurrent.futures import ProcessPoolExecutor

import numpy as np


def bajar(url, carpeta):
    """Baja un archivo público de Google Drive (o una URL directa) a la carpeta."""
    m = re.search(r'/d/([\w-]{20,})|[?&]id=([\w-]{20,})', url)
    if m:
        fid = m.group(1) or m.group(2)
        url = f'https://drive.usercontent.google.com/download?id={fid}&export=download&confirm=t'
        destino = os.path.join(carpeta, fid + '.mp4')
    else:
        destino = os.path.join(carpeta, os.path.basename(url.split('?')[0]) or 'video.mp4')
    if not os.path.exists(destino):
        urllib.request.urlretrieve(url, destino)
    return destino


def fps_de(f):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=avg_frame_rate',
                        '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip() or '30/1'
    a, _, b = r.partition('/')
    return float(a) / float(b or 1) if float(b or 1) else 30.0


def mmss(t):
    return f'{int(t // 60):02d}:{t % 60:05.2f}'


def imagen(f, out, umbral):
    """Una pasada por todos los cuadros: detecta cambios y arma las hojas a la vez."""
    from PIL import Image, ImageDraw
    fps, W, H = fps_de(f), 640, 360
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-threads', '0', '-i', f, '-vf', f'scale={W}:{H}:flags=fast_bilinear', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         stdout=subprocess.PIPE)
    os.makedirs(os.path.join(out, 'hojas'), exist_ok=True)
    prev = ref = None; n = 0; cambios = []; hoja = []; nh = 0; ultimo = -10 ** 9; separacion = int(fps // 2)

    def guardar_hoja():
        nonlocal hoja, nh
        if not hoja: return
        h = Image.new('RGB', (W * 3, H * 2))
        for j, im in enumerate(hoja): h.paste(im, ((j % 3) * W, (j // 3) * H))
        h.save(os.path.join(out, 'hojas', f'{nh:03d}.jpg'), quality=82); hoja = []; nh += 1

    while True:
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        rgb = np.frombuffer(b, np.uint8).reshape(H, W, 3)
        g = rgb[::3, ::3].mean(axis=2).astype(np.int16)          # gris pequeño (214x120) para comparar rápido
        frac = float((np.abs(g - prev) > 18).mean()) if prev is not None else 1.0
        acum = float((np.abs(g - ref) > 18).mean()) if ref is not None else 1.0
        if frac > 0.004 or acum > 0.02:
            cambios.append((n, round(frac, 4), round(acum, 4)))
            if acum >= umbral and n - ultimo >= separacion:     # estado de pantalla nuevo → a la hoja
                im = Image.fromarray(rgb.copy()); d = ImageDraw.Draw(im)
                d.rectangle((0, 0, 92, 24), fill=(0, 0, 0)); d.text((5, 5), mmss(n / fps), fill=(255, 255, 0))
                hoja.append(im); ultimo = n
                if len(hoja) == 6: guardar_hoja()
            ref = g
        prev = g; n += 1
    guardar_hoja()
    json.dump({'fps': fps, 'cuadros': n, 'cambios': cambios}, open(os.path.join(out, 'cambios.json'), 'w'))
    return f'imagen: {n} cuadros a {fps:g} fps · {len(cambios)} con cambios · {nh} hojas'


def audio_crudo(f):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'],
                                        capture_output=True).stdout, np.int16).astype(np.float32) / 32768


def volumen(f, out):
    a, SR = audio_crudo(f), 16000; res = []
    for s in range(len(a) // SR):
        x = a[s * SR:(s + 1) * SR]; sp = np.abs(np.fft.rfft(x)); fr = np.fft.rfftfreq(len(x), 1 / SR)
        res.append({'s': s, 'db': round(20 * np.log10(float(np.sqrt((x ** 2).mean())) + 1e-9), 1),
                    'grave': round(float(sp[fr < 250].sum() / (sp.sum() + 1e-9)), 2)})
    json.dump(res, open(os.path.join(out, 'volumen.json'), 'w'))
    dbs = [r['db'] for r in res]
    return f'audio: {len(res)} s · media {np.mean(dbs):.1f} dB · silencios (<-45 dB): {sum(d < -45 for d in dbs)} s' if dbs else 'audio: sin pista'


def voz(f, out, modelo, idioma):
    from faster_whisper import WhisperModel   # se pasa el audio ya decodificado: evita fallos de PyAV con algunos mp4
    kw = dict(device='cpu', compute_type='int8', cpu_threads=max(2, (os.cpu_count() or 4) // 2))
    try:
        m = WhisperModel(modelo, local_files_only=True, **kw)   # si ya está bajado, no pregunta a internet (ahorra minutos)
    except Exception:
        m = WhisperModel(modelo, **kw)
    segs, _ = m.transcribe(audio_crudo(f), language=idioma, vad_filter=True, beam_size=1)
    res = [{'i': round(s.start, 1), 'f': round(s.end, 1), 't': s.text.strip()} for s in segs]
    json.dump(res, open(os.path.join(out, 'transcripcion.json'), 'w'), ensure_ascii=False)
    with open(os.path.join(out, 'transcripcion.txt'), 'w') as t:
        t.writelines(f'{mmss(s["i"])} {s["t"]}\n' for s in res)
    return f'voz: {len(res)} frases'


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('videos', nargs='+'); ap.add_argument('--salida', default='vistos')
    ap.add_argument('--umbral', type=float, default=0.05, help='cuánto debe cambiar la pantalla para una imagen nueva en la hoja')
    ap.add_argument('--modelo', default='small'); ap.add_argument('--idioma', default='es')
    ap.add_argument('--sin-voz', action='store_true')
    a = ap.parse_args()
    os.makedirs(a.salida, exist_ok=True)
    videos = [bajar(v, a.salida) if v.startswith('http') else v for v in a.videos]
    with ProcessPoolExecutor(max_workers=3) as ex:
        tareas = []
        for v in videos:
            out = os.path.join(a.salida, os.path.splitext(os.path.basename(v))[0]); os.makedirs(out, exist_ok=True)
            tareas.append((v, out, [ex.submit(imagen, v, out, a.umbral), ex.submit(volumen, v, out)]
                           + ([] if a.sin_voz else [ex.submit(voz, v, out, a.modelo, a.idioma)])))
        for v, out, fs in tareas:
            lineas = [x.result() for x in fs]
            open(os.path.join(out, 'resumen.txt'), 'w').write('\n'.join(lineas) + '\n')
            print(f'== {v} → {out}\n  ' + '\n  '.join(lineas), flush=True)


if __name__ == '__main__':
    sys.exit(main())
