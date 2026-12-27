"""Video A «Su canción». Uso: python3 montar.py <cancion.wav> <temporal> <salida.mp4>"""
import subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
MUS, T, OUT = sys.argv[1:4]; D = os.path.dirname(os.path.abspath(__file__)); W, H, F = 1080, 1920, 24
def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
# clip 1 un poco más abajo (prolongando el cielo) para que el texto no toque caras
ff("-i", f"{D}/clip1/clip.mp4", "-vf", "copy", "-c:a", "copy", "-crf", "12", f"{T}/c1.mp4")
subprocess.run([sys.executable, D + "/../replica1/bajar_imagen.py", f"{T}/c1.mp4", f"{T}/c1b.mp4", "60", "fondo"], check=True)
# el clip 2 bajado 150 px para los dos tramos del inicio: la cabeza entera queda bajo el texto
ff("-i", f"{D}/clip2/clip.mp4", "-vf", "copy", "-c:a", "copy", "-crf", "12", f"{T}/c2.mp4")
subprocess.run([sys.executable, D + "/../replica1/bajar_imagen.py", f"{T}/c2.mp4", f"{T}/c2b.mp4", "100", "fondo"], check=True)
C = [f"{T}/c1b.mp4", f"{D}/clip2/clip.mp4", f"{D}/clip3/clip.mp4", f"{T}/c2b.mp4"]
# cortes sobre los golpes de la canción (152 bpm)
G = [0.44,0.84,1.23,1.63,2.02,2.44,2.83,3.20,3.60,3.99,4.39,4.81,5.18,5.57,5.97,6.39,6.76,7.17,7.57,7.96,8.34,8.73,9.13,9.50,9.89,10.26,10.66,11.03,11.42,11.82,12.19,12.59,12.96]
off = G[1]; pulsos = [2,3,3,2,2,4,3,3,2,5]; ac = [0]
for k in pulsos: ac.append(ac[-1] + k)
fr = [round((G[1 + k] - off) * F) for k in ac]; n = [fr[i + 1] - fr[i] for i in range(len(pulsos))]
s = [x / F for x in fr]; dur = s[-1]; caida = s[5]
esc = f"scale={W}:{H}:flags=lanczos,setsar=1,fps={F}"
def tramo(i, a, k, crop=None):
    c = f",crop={crop},{esc}" if crop else ""
    return f"[{i}:v]{esc},trim=start_frame={a}:end_frame={a + k},setpts=PTS-STARTPTS{c}"
plan = [(3, 34, None), (0, 14, None), (0, 66, "916:1628:82:0"), (1, 4, None), (3, 26, "982:1746:49:100"),
        (1, 52, None), (2, 8, None), (2, 46, "800:1422:170:120"), (2, 34, "860:1528:220:100"), (2, 96 - n[9], "918:1632:60:100")]
f = []
for i in range(4):
    k = [q for q, p in enumerate(plan) if p[0] == i]
    f.append(f"[{i}:v]split={len(k)}" + "".join(f"[i{q}]" for q in k))
for q, (i, a, crop) in enumerate(plan):
    f.append(tramo(i, a, n[q], crop).replace(f"[{i}:v]", f"[i{q}]", 1) + f"[p{q}]")
f.append("".join(f"[p{q}]" for q in range(10)) + "concat=n=10:v=1:a=0[o]")
cur = "[o]"
tx = [("Mamá siempre\nse va antes\nde su canción", "", 0, s[2], 62), ("Se cansa\nde estar de pie", "", s[2], s[3], 66),
      ("Pero hoy\ntrae algo", "", s[3], s[5], 68), ("Su bastón\nes su asiento", "", s[5], s[6], 66),
      ("Hoy se quedó", "", s[6], s[8], 70), ("Que esta vez\nno se la pierda\nEnlace en mi perfil", "🔗", s[9], dur, 54)]
em = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)
for k, (t, e, i, j, tam) in enumerate(tx):
    fu = ImageFont.truetype("/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf", tam)
    im = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(im); y = 176; L = t.split("\n")
    for q, l in enumerate(L):
        w = d.textlength(l, font=fu); u = e and q == len(L) - 1; x = 540 - (w + (84 if u else 0)) / 2
        d.text((x, y), l, font=fu, fill="white", stroke_width=8, stroke_fill="black")
        if u:
            g = Image.new("RGBA", (136, 128)); ImageDraw.Draw(g).text((0, 0), e, font=em, embedded_color=True); im.alpha_composite(g.resize((70, 66), Image.LANCZOS), (int(x + w + 14), y + 6))
        y += int(tam * 1.16)
    im.save(f"{T}/t{k}.png"); f.append(f"{cur}[{k+4}:v]overlay=0:0:enable='gte(t,{i-.001:.4f})*lt(t,{j-.001:.4f})'[o{k}]"); cur = f"[o{k}]"
# antes de abrirse la canción suena lejana y apagada; al quedar el asiento, entra entera
f += [f"[0:a]atrim=0.3:{0.3+min(caida,3.6):.3f},asetpts=PTS-STARTPTS,aresample=48000,volume=-6dB,apad=whole_dur={dur:.4f},aformat=channel_layouts=stereo[v]",
      f"[10:a]asplit[m1][m2]",
      f"[m1]atrim={off:.3f}:{off+caida:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,lowpass=f=900,volume=-2dB,afade=t=in:d=0.08[a1]",
      f"[m2]atrim={off+caida:.3f}:{off+dur:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1dB,afade=t=out:st={dur-caida-.35:.3f}:d=0.35[a2]",
      "[a1][a2]concat=n=2:v=0:a=1[m]",
      "[v][m]amix=inputs=2:normalize=0:duration=first,volume=3dB,alimiter=limit=0.84:level=0[au]"]
cmd = ["ffmpeg", "-v", "error", "-y", "-i", C[0], "-i", C[1], "-i", C[2], "-i", C[3]]
for k in range(6): cmd += ["-i", f"{T}/t{k}.png"]
subprocess.run(cmd + ["-i", MUS, "-filter_complex", ";".join(f), "-map", cur, "-map", "[au]", "-t", f"{dur:.4f}", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", OUT], check=True)
print("cortes", [round(x, 3) for x in s])
