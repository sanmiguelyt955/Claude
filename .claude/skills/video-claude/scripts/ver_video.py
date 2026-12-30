#!/usr/bin/env python3
"""Ver y oír un video a fondo: primero en la NUBE y, si no se puede, en LOCAL (dic-2026).

Jerarquía:
  1. Nube: la voz la transcribe Whisper large-v3-turbo de Cloudflare Workers AI (60 s de audio en ~5 s; cuota gratis
     diaria de ~200 min). Credenciales: en Claude Code en la nube las pone el proxy; fuera, CLOUDFLARE_API_TOKEN
     (y opcional CLOUDFLARE_ACCOUNT_ID) en el entorno.
  2. Local: faster-whisper en CPU si la nube falla o no hay credenciales (o con --local).

Un solo comando hace todo en paralelo:
  1. Imagen: lee TODOS los cuadros (a los fps reales del video, p. ej. 30), mide qué cambia entre cada uno
     y guarda cada estado de pantalla distinto en hojas 3x2 con su MM:SS.cc (para que Claude las lea con Read).
  2. Audio: volumen en dB y proporción de graves por segundo (1000 ms), para ver silencios, música y cortes.
  3. Voz: transcripción con tiempos por frase (nube primero; local de respaldo).
  4. Oído (siempre, salvo --sin-oido): qué suena cada segundo (AST/AudioSet: música, voz, risa, aplausos…) y, por frase,
     emoción, tono, variación de tono, volumen y velocidad del habla (wav2vec2). Modelos ABIERTOS en local
     (escucha_local.py del repo): NUNCA la API de Gemini (a Sanmi le da siempre error de cuota).

Uso:
  python3 -I ver_video.py VIDEO [VIDEO ...] [--salida CARPETA] [--umbral 0.05] [--modelo small] [--idioma es]
  python3 -I ver_video.py "https://drive.google.com/file/d/ID/view"     # Drive público: lo baja primero
  python3 -I ver_video.py "https://youtu.be/ID"     # YouTube público: lo baja con Firecrawl (5 créditos)

Salida por video (en CARPETA/<nombre>/): transcripcion.json y .txt, volumen.json, cambios.json, hojas/*.jpg,
sonidos.json (qué suena cada segundo), prosodia.json (emoción/tono por frase), oido.txt, resumen.txt
Solo el oído sobre videos ya procesados (no repite imagen ni Whisper):  --solo-oido
"""
import argparse, json, os, re, subprocess, sys, time, urllib.request
from concurrent.futures import ProcessPoolExecutor

import numpy as np


def bajar(url, carpeta):
    """Baja un video público de YouTube, TikTok, Instagram o Facebook, un archivo público de Google Drive o una URL directa a la carpeta."""
    if re.match(r'https?://([\w-]+\.)*(youtube\.com|youtu\.be|tiktok\.com|instagram\.com|facebook\.com|fb\.watch)/', url):   # gratis
        respaldo = 'Segunda opción: Apify coder2077/social-media-downloader y pasar aquí el archivo (herramientas/descargar-youtube/README.md).'
        orden = ['yt-dlp', '--ignore-config', '--no-playlist', '-q', '--no-warnings', '--no-simulate', '-f', 'bv*[height<=1920]+ba/b',
                 '--merge-output-format', 'mp4', '--print', 'after_move:filepath',
                 '-o', os.path.join(carpeta, '%(extractor)s-%(id)s.%(ext)s'), '--', url]
        try:
            r = subprocess.run(orden, capture_output=True, text=True, timeout=900)
            if r.returncode and re.search(r'\b429\b|too many requests|rate.?limit', r.stderr, re.I):   # demasiadas seguidas: esperar y repetir una vez
                print('  demasiadas descargas seguidas: espero 90 s y repito', file=sys.stderr, flush=True)
                time.sleep(90)
                r = subprocess.run(orden, capture_output=True, text=True, timeout=900)
        except (FileNotFoundError, subprocess.TimeoutExpired) as e:
            sys.exit(f'No se pudo bajar gratis ({type(e).__name__}). {respaldo}')
        if r.returncode or not r.stdout.strip():
            sys.exit(f'No se pudo bajar gratis: {r.stderr.strip()[:160]}\n{respaldo}')
        return r.stdout.strip().splitlines()[-1]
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


CF = 'https://api.cloudflare.com/client/v4'


def _cf(ruta, datos=None):
    h = {'Content-Type': 'application/json'}
    if os.environ.get('CLOUDFLARE_API_TOKEN'): h['Authorization'] = 'Bearer ' + os.environ['CLOUDFLARE_API_TOKEN']
    q = urllib.request.Request(CF + ruta, data=json.dumps(datos).encode() if datos is not None else None, headers=h)
    return json.load(urllib.request.urlopen(q, timeout=120))


def frases(palabras, desde=0.0, max_s=8.0):
    """Une palabras con tiempo en frases: corta en . ? ! (o en , si ya pasa de 4 s) y nunca deja más de max_s."""
    res, act = [], []
    for w in palabras:
        act.append(w); txt = w['word'].strip(); dur = w['end'] - act[0]['start']
        if txt.endswith(('.', '?', '!', '…')) or (txt.endswith(',') and dur > 4) or dur > max_s:
            res.append(act); act = []
    if act: res.append(act)
    return [{'i': round(desde + a[0]['start'], 1), 'f': round(desde + a[-1]['end'], 1), 't': ''.join(w['word'] for w in a).strip()}
            for a in res]


def voz_nube(f, idioma, trozo=30):
    """Whisper de Cloudflare por trozos de 30 s en paralelo (tiempos finos y sin pasar el límite de tamaño)."""
    import base64
    from concurrent.futures import ThreadPoolExecutor
    cuenta = os.environ.get('CLOUDFLARE_ACCOUNT_ID') or _cf('/accounts')['result'][0]['id']
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f],
                               capture_output=True, text=True).stdout.strip() or 0)

    def uno(i):
        mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(i), '-t', str(trozo), '-i', f, '-vn', '-ac', '1', '-ar', '16000',
                              '-b:a', '32k', '-f', 'mp3', '-'], capture_output=True).stdout
        if len(mp3) < 2000: return []
        d = _cf(f'/accounts/{cuenta}/ai/run/@cf/openai/whisper-large-v3-turbo',
                {'audio': base64.b64encode(mp3).decode(), 'language': idioma, 'vad_filter': True})
        if not d.get('success'): raise RuntimeError(d.get('errors'))
        return frases([w for s in d['result'].get('segments') or [] for w in s.get('words') or []], i)
    with ThreadPoolExecutor(6) as ex:
        return [s for parte in ex.map(uno, range(0, int(dur) + 1, trozo)) for s in parte]


def voz(f, out, modelo, idioma, local=False):
    res = None; donde = 'local (faster-whisper)'
    if not local:
        try:
            res = voz_nube(f, idioma); donde = 'nube (Cloudflare Whisper turbo)'
        except Exception as e:
            print(f'  aviso: la nube no transcribió ({str(e)[:120]}); sigo en local', flush=True)
    if res is None:
        res = voz_local(f, modelo, idioma)
    json.dump(res, open(os.path.join(out, 'transcripcion.json'), 'w'), ensure_ascii=False)
    with open(os.path.join(out, 'transcripcion.txt'), 'w') as t:
        t.writelines(f'{mmss(s["i"])} {s["t"]}\n' for s in res)
    return f'voz: {len(res)} frases · {donde}'


def voz_local(f, modelo, idioma):
    from faster_whisper import WhisperModel   # se pasa el audio ya decodificado: evita fallos de PyAV con algunos mp4
    kw = dict(device='cpu', compute_type='int8', cpu_threads=max(2, (os.cpu_count() or 4) // 2))
    try:
        m = WhisperModel(modelo, local_files_only=True, **kw)   # si ya está bajado, no pregunta a internet (ahorra minutos)
    except Exception:
        m = WhisperModel(modelo, **kw)
    segs, _ = m.transcribe(audio_crudo(f), language=idioma, vad_filter=True, beam_size=1)
    return [{'i': round(s.start, 1), 'f': round(s.end, 1), 't': s.text.strip()} for s in segs]


LIMITE_OIDO_S = 1500   # por encima, el oído local tarda mucho: se omite salvo --oido-largo


def oido(f, out, largo=False, completo=False):
    """Oído local con modelos abiertos (sin Gemini): sonidos por segundo + emoción/tono por frase. Nunca rompe el flujo."""
    try:
        raiz = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), *(['..'] * 4)))
        sys.path.insert(0, raiz)
        import escucha_local as E
        dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f],
                                   capture_output=True, text=True).stdout.strip() or 0)
        if dur > LIMITE_OIDO_S and not largo:
            return f'oído: omitido (dura {dur:.0f} s > {LIMITE_OIDO_S} s; usa --oido-largo o preguntar_audio/oir por tramos)'
        segs = []
        ruta = os.path.join(out, 'transcripcion.json')
        if os.path.exists(ruta):
            segs = [{'id': i, 'inicio': x['i'], 'fin': x['f'], 'texto': x['t']} for i, x in enumerate(json.load(open(ruta)))]
        habla = sum(x['fin'] - x['inicio'] for x in segs) / dur if dur else 0
        if habla >= 0.90 and not completo:
            # EXCEPCIÓN medida: en un video de voz sola el detector de sonidos (AST) cuesta ~1x la duración del video
            # y solo responde «Speech». Se omite; el tono/velocidad por frase (rápido) sí se calcula.
            ev, tramos = [], []
            nota_ast = f'SONIDOS: omitidos (voz sola: hablan {habla:.0%} del tiempo; AST solo diría «Speech» y tarda ~1x la duración). Fuérzalo con --oido-completo.'
        else:
            ev = E.eventos(f, dur)
            json.dump(ev, open(os.path.join(out, 'sonidos.json'), 'w'), ensure_ascii=False)
            tramos = E.resumen_eventos(ev)
            nota_ast = None
        pro = E.prosodia(f, segs) if segs else []
        json.dump(pro, open(os.path.join(out, 'prosodia.json'), 'w'), ensure_ascii=False)
        lineas = [nota_ast] if nota_ast else ['SONIDOS (dominante por tramo, MM:SS):']
        for t in tramos:
            lineas.append(f"  [{mmss(t['inicio'])}–{mmss(t['fin'])}] {t['sonido']}")
        cuenta = {}
        for x in pro:
            if x['emocion']:
                cuenta[x['emocion'][0][0]] = cuenta.get(x['emocion'][0][0], 0) + 1
        if pro:
            lineas.append(f"EMOCIÓN por frase (wav2vec2, POCO FIABLE: solo 4 clases y tiende a «enfadado» con voz enérgica; en la prueba marcó enfadado una voz que oir describió como entusiasta): {cuenta}. Para emoción/tono usa oir por tramos de ≤30 s.")
            vel = sorted(pro, key=lambda x: -x['palabras_por_segundo'])[:3]
            fuer = sorted(pro, key=lambda x: -x['volumen_db'])[:3]
            lineas.append('  habla más rápida: ' + ', '.join(f"[{mmss(x['inicio'])}] {x['palabras_por_segundo']} p/s" for x in vel))
            lineas.append('  más fuerte: ' + ', '.join(f"[{mmss(x['inicio'])}] {x['volumen_db']} dB" for x in fuer))
        open(os.path.join(out, 'oido.txt'), 'w').write('\n'.join(lineas) + '\n')
        return f"oído: sonidos.json ({len(ev)} s{', omitido: voz sola' if nota_ast else ''}), prosodia.json ({len(pro)} frases), oido.txt"
    except Exception as e:  # noqa: BLE001  el oído es un extra: si falla, lo decimos y seguimos
        return f'oído: no disponible ({type(e).__name__}: {str(e)[:120]})'


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('videos', nargs='+'); ap.add_argument('--salida', default='vistos')
    ap.add_argument('--umbral', type=float, default=0.05, help='cuánto debe cambiar la pantalla para una imagen nueva en la hoja')
    ap.add_argument('--modelo', default='small'); ap.add_argument('--idioma', default='es')
    ap.add_argument('--sin-voz', action='store_true'); ap.add_argument('--local', action='store_true', help='no usar la nube')
    ap.add_argument('--sin-oido', action='store_true', help='no correr el oído local (sonidos y emoción)')
    ap.add_argument('--solo-oido', action='store_true', help='solo el oído, sobre videos ya procesados en --salida (no repite imagen ni Whisper)')
    ap.add_argument('--oido-largo', action='store_true', help='forzar el oído en videos de más de 25 min')
    ap.add_argument('--oido-completo', action='store_true', help='correr también el detector de sonidos (AST) en videos de voz sola')
    a = ap.parse_args()
    os.makedirs(a.salida, exist_ok=True)
    videos = [bajar(v, a.salida) if v.startswith('http') else v for v in a.videos]
    if a.solo_oido:
        for v in videos:
            out = os.path.join(a.salida, os.path.splitext(os.path.basename(v))[0]); os.makedirs(out, exist_ok=True)
            r = oido(v, out, a.oido_largo, a.oido_completo)
            open(os.path.join(out, 'resumen.txt'), 'a').write(r + '\n')
            print(f'== {v} → {out}\n  {r}', flush=True)
        return
    with ProcessPoolExecutor(max_workers=3) as ex:
        tareas = []
        for v in videos:
            out = os.path.join(a.salida, os.path.splitext(os.path.basename(v))[0]); os.makedirs(out, exist_ok=True)
            tareas.append((v, out, [ex.submit(imagen, v, out, a.umbral), ex.submit(volumen, v, out)]
                           + ([] if a.sin_voz else [ex.submit(voz, v, out, a.modelo, a.idioma, a.local)])))
        for v, out, fs in tareas:
            lineas = [x.result() for x in fs]
            if not a.sin_oido:
                lineas.append(oido(v, out, a.oido_largo, a.oido_completo))   # después de la voz: necesita la transcripción
            open(os.path.join(out, 'resumen.txt'), 'w').write('\n'.join(lineas) + '\n')
            print(f'== {v} → {out}\n  ' + '\n  '.join(lineas), flush=True)


if __name__ == '__main__':
    sys.exit(main())
