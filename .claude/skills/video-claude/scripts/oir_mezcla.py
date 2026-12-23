#!/usr/bin/env python3
"""Ve y OYE a la vez un video corto, escena por escena, con un modelo abierto local (LFM3-Omni 2B).

Uso: python3 -I oir_mezcla.py video.mp4 [--cortes 3.8,8.4,11.0] [--desde 0] [--hasta 0] [--pregunta "..."]
Sin --cortes, busca los cortes con ffmpeg. Todo corre en esta máquina: el video no se sube a ningún sitio.
La primera vez descarga ~2,4 GB a ~/.cache/oir_mezcla. Es una estimación: contrástala con los dB y las hojas."""
import argparse, base64, json, os, re, socket, subprocess, sys, tarfile, tempfile, time, urllib.request
C = os.path.expanduser(os.environ.get("OIR_MEZCLA_CACHE", "~/.cache/oir_mezcla"))
VER = "b11960"
HF = "https://huggingface.co/LiquidAI/LFM3-Omni-2B-GGUF/resolve/main/"
MOD, PROY = "LFM3-Omni-2B-Q8_0.gguf", "mmproj-LFM3-Omni-2B-Q8_0.gguf"
PREG = ("Describe this shot in two short sentences. First: what happens on screen. Second: what the "
        "soundtrack does (voice, instruments, loud or soft) and the mood it gives. Only say what you really see and hear.")


def bajar(url, dst):
    if not os.path.exists(dst):
        print("descargando", os.path.basename(dst), file=sys.stderr)
        subprocess.run(["curl", "-fsSL", "--retry", "3", "-o", dst + ".part", url], check=True)
        os.replace(dst + ".part", dst)


def preparar():
    os.makedirs(C, exist_ok=True)
    d = os.path.join(C, "llama-" + VER)
    if not os.path.isdir(d):
        t = os.path.join(C, "llama.tgz")
        bajar(f"https://github.com/ggml-org/llama.cpp/releases/download/{VER}/llama-{VER}-bin-ubuntu-x64.tar.gz", t)
        with tarfile.open(t) as f:
            f.extractall(C, filter="data")
        os.remove(t)
    for m in (MOD, PROY):
        bajar(HF + m, os.path.join(C, m))
    return d


def ff(*a):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostdin", *a], capture_output=True, text=True).stderr


def main():
    p = argparse.ArgumentParser()
    p.add_argument("video"); p.add_argument("--cortes"); p.add_argument("--desde", type=float, default=0)
    p.add_argument("--hasta", type=float, default=0); p.add_argument("--pregunta", default=PREG)
    a = p.parse_args()
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.video],
                               capture_output=True, text=True, check=True).stdout)
    fin = a.hasta or dur
    if a.cortes:
        cortes = [float(x) for x in a.cortes.split(",")]
    else:
        cortes = [float(x) for x in re.findall(r"pts_time:([\d.]+)", ff("-i", a.video, "-vf", "select='gt(scene,0.3)',showinfo", "-an", "-f", "null", "-"))]
    b = [a.desde]
    for x in sorted(cortes):
        if b[-1] + 1 <= x <= fin - 1:
            b.append(x)
    b.append(fin)
    d = preparar()
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0)); puerto = s.getsockname()[1]
    abrir = urllib.request.build_opener(urllib.request.ProxyHandler({})).open
    srv = subprocess.Popen([f"{d}/llama-server", "-m", f"{C}/{MOD}", "-mm", f"{C}/{PROY}", "--reasoning", "off", "-c", "8192",
                            "-t", str(os.cpu_count() or 4), "-np", "1", "--host", "127.0.0.1", "--port", str(puerto)],
                           env={**os.environ, "LD_LIBRARY_PATH": d}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(120):
            try:
                abrir(f"http://127.0.0.1:{puerto}/health", timeout=2); break
            except Exception:
                if srv.poll() is not None:
                    sys.exit("el motor local no arrancó")
                time.sleep(1)
        with tempfile.TemporaryDirectory() as t:
            for i, (x, y) in enumerate(zip(b, b[1:]), 1):
                clip = f"{t}/{i}.mp4"
                r = ff("-y", "-ss", f"{x:.3f}", "-to", f"{y:.3f}", "-i", a.video, "-vf", "scale=270:-2,fps=1", "-c:v", "libx264",
                       "-pix_fmt", "yuv420p", "-c:a", "aac", "-af", "volumedetect", clip)
                db = re.search(r"mean_volume: (\S+)", r)
                v = base64.b64encode(open(clip, "rb").read()).decode()
                q = {"temperature": 0, "max_tokens": 120, "messages": [
                    {"role": "system", "content": "Answer questions about the video using what you see and hear."},
                    {"role": "user", "content": [{"type": "input_video", "input_video": {"data": v, "format": "mp4"}},
                                                 {"type": "text", "text": a.pregunta}]}]}
                t0 = time.time()
                j = json.load(abrir(urllib.request.Request(f"http://127.0.0.1:{puerto}/v1/chat/completions", json.dumps(q).encode(),
                                                           {"Content-Type": "application/json"}), timeout=600))
                print(f"[{x:.2f}-{y:.2f} s · {db.group(1) if db else '?'} dB · tardó {time.time()-t0:.0f} s] "
                      + j["choices"][0]["message"]["content"].strip(), flush=True)
    finally:
        srv.terminate()


if __name__ == "__main__":
    main()
