"""Video A «Su canción». Uso: python3 montar.py <cancion.wav> <temporal> <salida.mp4>"""
import subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
MUS, T, OUT = sys.argv[1:4]; D = os.path.dirname(os.path.abspath(__file__)); W, H, F = 1080, 1920, 24
def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
# clip 1 un poco más abajo (prolongando el cielo) para que el texto no toque caras
ff("-i", f"{D}/clip1/clip.mp4", "-vf", "copy", "-c:a", "copy", "-crf", "12", f"{T}/c1.mp4")
subprocess.run([sys.executable, D + "/../replica1/bajar_imagen.py", f"{T}/c1.mp4", f"{T}/c1b.mp4", "60", "fondo"], check=True)
C = [f"{T}/c1b.mp4", f"{D}/clip2/clip.mp4", f"{D}/clip3/clip.mp4"]
n = [40, 36, 84, 40, 40, 54]; ac = [0]
for k in n: ac.append(ac[-1] + k)
s = [k / F for k in ac]; dur = s[-1]
esc = f"scale={W}:{H}:flags=lanczos,setsar=1,fps={F}"
def tramo(i, a, b, extra=""): return f"[{i}:v]{esc},trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS{extra}"
# pantalla del celular de la hija grabando (se dibuja en el montaje)
ff("-i", C[2], "-vf", f"{esc},select='eq(n,88)'", "-frames:v", "1", f"{T}/fin.png")
bg = Image.open(f"{T}/fin.png").convert("RGB").filter(ImageFilter.GaussianBlur(22)).point(lambda v: int(v * .45))
bg.save(f"{T}/bg.png")
px, py, pw, ph = 210, 520, 660, 1290
marco = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(marco)
d.rounded_rectangle((px - 26, py - 26, px + pw + 26, py + ph + 26), 80, fill=(14, 14, 16, 255))
m = Image.new("L", (W, H), 0); ImageDraw.Draw(m).rounded_rectangle((px, py, px + pw, py + ph), 56, fill=255)
marco.paste((0, 0, 0, 0), (0, 0), m)
d.rounded_rectangle((px + pw / 2 - 90, py - 2, px + pw / 2 + 90, py + 34), 18, fill=(14, 14, 16, 255))
fr = ImageFont.truetype("/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf", 36)
d.rounded_rectangle((px + pw / 2 - 90, py + 52, px + pw / 2 + 90, py + 108), 14, fill=(220, 30, 30, 235)); d.text((px + pw / 2 - 60, py + 57), "00:12", font=fr, fill="white")
cx, cy = px + pw / 2, py + ph - 100
d.ellipse((cx - 62, cy - 62, cx + 62, cy + 62), outline="white", width=9); d.rounded_rectangle((cx - 24, cy - 24, cx + 24, cy + 24), 8, fill=(235, 40, 40, 255))
marco.save(f"{T}/marco.png")
f = [tramo(0, 8, 48) + "[p0]",
     tramo(0, 60, 96, f",crop=916:1628:82:0,{esc}") + "[p1]",
     tramo(1, 0, 84) + "[p2]",
     f"[2:v]split=3[a][b][c]",
     f"[a]{esc},trim=start_frame=16:end_frame=56,setpts=PTS-STARTPTS[p3]",
     f"[b]{esc},trim=start_frame=56:end_frame=96,setpts=PTS-STARTPTS,crop=800:1422:170:120,{esc}[p4]",
     f"[c]{esc},trim=start_frame=42:end_frame=96,setpts=PTS-STARTPTS,crop=760:1486:190:250,scale={pw}:{ph},pad={W}:{H}:{px}:{py}[sc]",
     f"[3:v]loop=loop={n[5]}:size=1,setpts=N/{F}/TB,fps={F},trim=end_frame={n[5]}[bg]",
     "[bg][sc]overlay=0:0:shortest=1[x]", f"[x][sc]overlay=0:0[y0]" if False else f"[x]null[y0]",
     f"[y0][4:v]overlay=0:0,setsar=1[p5]",
     "[p0][p1][p2][p3][p4][p5]concat=n=6:v=1:a=0[o]"]
# el fondo desenfocado debe verse fuera de la pantalla: se recorta la pantalla antes de superponer
f[6] = f"[c]{esc},trim=start_frame=42:end_frame=96,setpts=PTS-STARTPTS,crop=760:1486:190:250,scale={pw}:{ph}[sc]"
f[8] = f"[bg][sc]overlay={px}:{py}[x]"
cur = "[o]"
tx = [("Mamá siempre\nse va antes\nde su canción", "", 0, s[1], 62), ("Se cansa\nde estar de pie", "", s[1], s[2], 66),
      ("Su bastón\nse abre en asiento", "", s[2] + 58 / F, s[3], 60), ("Hoy se quedó", "", s[3], s[5], 68),
      ("Que esta vez\nno se la pierda\nEnlace en mi perfil", "🔗", s[5], dur, 66)]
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
    im.save(f"{T}/t{k}.png"); f.append(f"{cur}[{k+5}:v]overlay=0:0:enable='gte(t,{i-.001:.4f})*lt(t,{j-.001:.4f})'[o{k}]"); cur = f"[o{k}]"
# sonido: plaza y banda lejana; el bastón en silencio; la canción entra al quedar abierto
ini = s[2] + 60 / F
f += [f"[0:a]atrim={8/F:.3f}:{8/F+s[2]:.3f},asetpts=PTS-STARTPTS,aresample=48000,volume=-2dB,afade=t=out:st={s[2]-.15:.3f}:d=0.15[x0]",
      f"[1:a]atrim=0:{n[2]/F:.4f},asetpts=PTS-STARTPTS,aresample=48000,volume=4dB,afade=t=in:d=0.05,afade=t=out:st={n[2]/F-.6:.3f}:d=0.6[x1]",
      f"[x0][x1]concat=n=2:v=0:a=1,apad=whole_dur={dur:.4f},aformat=channel_layouts=stereo[v]",
      f"[10:a]atrim=3.0:{3.0+dur-ini:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=-3dB,afade=t=in:d=0.05,afade=t=out:st={dur-ini-.6:.3f}:d=0.6,adelay={int(ini*1000)}|{int(ini*1000)}[m]",
      "[v][m]amix=inputs=2:normalize=0:duration=first,volume=4dB,alimiter=limit=0.84:level=0[au]"]
cmd = ["ffmpeg", "-v", "error", "-y", "-i", C[0], "-i", C[1], "-i", C[2], "-i", f"{T}/bg.png", "-i", f"{T}/marco.png"]
for k in range(5): cmd += ["-i", f"{T}/t{k}.png"]
subprocess.run(cmd + ["-i", MUS, "-filter_complex", ";".join(f), "-map", cur, "-map", "[au]", "-t", f"{dur:.4f}", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", OUT], check=True)
print("cortes", [round(x, 3) for x in s])
