"""Monta el Video 1 (sin gastar créditos). Uso: python3 montar_video1.py <carpeta temporal> <salida.mp4>"""
import subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
T, OUT = sys.argv[1], sys.argv[2]; D = os.path.dirname(os.path.abspath(__file__)); os.makedirs(T, exist_ok=True)
W, H, FPS = 1080, 1920, 24
# archivo, inicio, fin, velocidad, dB
SEG = [("clip1-toma2-6s", .33, 3.42, 1.5, 6), ("clip1-toma2-6s", 3.42, 5.13, 1, 1),
       ("clip2-toma1-6s", 2.3, 5.2, 1.55, 9), ("clip2-toma1-6s", 5.2, 5.96, 1, 9),
       ("clip3-toma1-4s", .3, 2.0, 1.45, 12), ("clip3-toma1-4s", 2.0, 3.05, 1, 12),
       ("clip4-toma1-8s", 1.5, 3.9, 1, 0), ("clip4-toma1-8s", 4.12, 8.0, 1, 0)]
f, t, ini = [], 0, []
arch = sorted({s[0] for s in SEG}); idx = {a: i for i, a in enumerate(arch)}
for i, (a, x, y, v, db) in enumerate(SEG):
    n = round((y - x) / v * FPS); d = n / FPS; ini.append(t); t += d
    f.append(f"[{idx[a]}:v]trim={x}:{y},setpts=(PTS-STARTPTS)/{v},fps={FPS},tpad=stop_mode=clone:stop_duration=1,trim=end_frame={n},setpts=PTS-STARTPTS,scale={W}:{H}:flags=lanczos,setsar=1[v{i}]")
    f.append(f"[{idx[a]}:a]atrim={x}:{y},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,atempo={v},volume={db}dB,apad,atrim=0:{d:.5f},afade=t=in:d=0.02,afade=t=out:st={d-.03:.5f}:d=0.03[a{i}]")
TOT = t
TXT = [("¿Tus papás ya casi no\nsalen porque se cansan?", "🥺", 0, 3.0), ("Llevan su asiento\nen el bastón", "", ini[2], ini[2] + 2.1),
       ("Se sientan donde quieran,\ny tú más tranquilo", "", ini[4], ini[6]), ("Y vuelves a escuchar:\n«¿a dónde vamos hoy?»", "🥹", ini[7], TOT - 2.0),
       ("Más info en mi perfil", "🔗", TOT - 2.0, TOT)]
ARRIBA = float(os.environ.get("ARRIBA", ".37")); TAM = 66
R = "/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf"
fu = ImageFont.truetype(R, TAM); em = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)
for k, (tx, e, *_) in enumerate(TXT):
    im = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(im); y = int(H * ARRIBA); L = tx.split("\n")
    for j, l in enumerate(L):
        w = d.textlength(l, font=fu); ult = e and j == len(L) - 1; x = (W - w - (TAM * 1.2 if ult else 0)) / 2
        assert w < 960, (l, w)
        d.text((x, y), l, font=fu, fill="white", stroke_width=8, stroke_fill="black")
        if ult:
            g = Image.new("RGBA", (136, 128)); ImageDraw.Draw(g).text((0, 0), e, font=em, embedded_color=True)
            g = g.resize((TAM + 6, int((TAM + 6) * 128 / 136)), Image.LANCZOS); im.alpha_composite(g, (int(x + w + 14), y + 6))
        y += int(TAM * 1.25)
    im.save(f"{T}/t{k}.png")
f.append("".join(f"[v{i}][a{i}]" for i in range(len(SEG))) + f"concat=n={len(SEG)}:v=1:a=1[v][a]")
# ambiente de fondo parejo (murmullo del clip 2) para que ninguna escena quede muda
b = idx["clip2-toma1-6s"]; f.append(f"[{b}:a]atrim=0:3.4,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,aloop=-1:size=163200,atrim=0:{TOT:.4f},volume=3dB[amb]")
f.append("[a][amb]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.89:level=0[ao]"); c = "[v]"
for k, (*_, x, y) in enumerate(TXT):
    f.append(f"{c}[{len(arch)+k}:v]overlay=0:0:enable='gte(t,{x-.001:.4f})*lt(t,{y-.001:.4f})'[o{k}]"); c = f"[o{k}]"
cmd = ["ffmpeg", "-v", "error", "-y"]
for a in arch: cmd += ["-i", f"{D}/{a}.mp4"]
for k in range(len(TXT)): cmd += ["-i", f"{T}/t{k}.png"]
subprocess.run(cmd + ["-filter_complex", ";".join(f), "-map", c, "-map", "[ao]", "-c:v", "libx264", "-crf", os.environ.get("CRF", "17"), "-preset", os.environ.get("PRE", "medium"), "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", OUT], check=True)
print("total", round(TOT, 3), "inicios", [round(x, 2) for x in ini]); print([(x[0][:14], round(x[2], 2), round(x[3], 2)) for x in TXT])
