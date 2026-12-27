"""Video B «Todos ven un bastón», con clips ya pagados. Uso: python3 montar.py <cancion.wav> <temporal> <salida.mp4>"""
import subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
MUS, T, OUT = sys.argv[1:4]; D = os.path.dirname(os.path.abspath(__file__)) + "/../le-ganaron-el-asiento"; W, H, F = 1080, 1920, 24
B, C = D + "/clip2/clip-listo.mp4", D + "/clip3/clip.mp4"
def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
ff("-i", B, "-frames:v", "1", f"{T}/ini.png"); ff("-sseof", "-0.05", "-i", B, "-update", "1", "-frames:v", "1", f"{T}/fin.png")
n = [40, 73, 34, 48, 58]; ac = [0]
for k in n: ac.append(ac[-1] + k)
s = [k / F for k in ac]; dur = s[-1]; golpe = 14.5; ini = golpe - s[2]
esc = f"scale={W}:{H}:flags=lanczos,setsar=1,fps={F}"
def zoom(i, z0, z1, cx, cy, frames):
    z = f"({z0}+({z1}-{z0})*on/{frames - 1})"
    return f"[{i}:v]scale=2160:3840:flags=lanczos,zoompan=z='{z}':x='(iw-iw/zoom)*{cx}':y='(ih-ih/zoom)*{cy}':d={frames}:s={W}x{H}:fps={F},setsar=1"
f = [zoom(2, 1.0, 1.12, .42, .42, n[0]) + "[p0]",
     f"[0:v]trim=end_frame={n[1]},setpts=PTS-STARTPTS,{esc}[p1]",
     zoom(3, 1.40, 1.47, .40, 1.0, n[2]) + "[p2]",
     "[1:v]split[c1][c2]",
     f"[c1]trim=start_frame=48:end_frame={48+n[3]},setpts=PTS-STARTPTS,crop=580:1030:0:170,{esc}[p3]",
     f"[c2]trim=start_frame=48:end_frame=96,setpts=PTS-STARTPTS,reverse,tpad=stop_mode=clone:stop_duration=1,trim=end_frame={n[4]},setpts=PTS-STARTPTS,crop=556:988:0:178,{esc}[p4]",
     "[p0][p1][p2][p3][p4]concat=n=5:v=1:a=0[o]"]; cur = "[o]"
tx = [("Todos ven\nun bastón", "", 0, s[1]), ("Es su asiento", "", s[2], s[3]), ("Para la fila, la parada\no el paseo", "", s[3], s[4]), ("Llévaselo a tu papá\nEnlace en mi perfil", "🔗", s[4], dur)]
fu = ImageFont.truetype("/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf", 72); em = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)
for k, (t, e, i, j) in enumerate(tx):
    im = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(im); y = 172; L = t.split("\n")
    for q, l in enumerate(L):
        w = d.textlength(l, font=fu); u = e and q == len(L) - 1; x = 540 - (w + (92 if u else 0)) / 2
        d.text((x, y), l, font=fu, fill="white", stroke_width=8, stroke_fill="black")
        if u:
            g = Image.new("RGBA", (136, 128)); ImageDraw.Draw(g).text((0, 0), e, font=em, embedded_color=True); im.alpha_composite(g.resize((78, 73), Image.LANCZOS), (int(x + w + 14), y + 8))
        y += 86
    im.save(f"{T}/t{k}.png"); f.append(f"{cur}[{k+4}:v]overlay=0:0:enable='gte(t,{i-.001:.4f})*lt(t,{j-.001:.4f})'[o{k}]"); cur = f"[o{k}]"
# sonido: calle de la parada suave; el bastón solo al abrirse; la cancion entra al ver el asiento
o = s[2] - s[1]
f += [f"[0:a]asplit[b1][b2]",
      f"[b1]atrim=2.2:2.8,asetpts=PTS-STARTPTS,aresample=48000,aloop=loop=-1:size=28800,atrim=0:{s[2]:.4f},volume=4dB,afade=t=in:d=0.1,afade=t=out:st={s[2]-.08:.3f}:d=0.08[x0]",
      f"[b2]atrim=0:{o:.4f},asetpts=PTS-STARTPTS,aresample=48000,volume=10dB,afade=t=in:d=0.04,adelay={int(s[1]*1000)}|{int(s[1]*1000)}[x1]",
      f"[x0][x1]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur={dur:.4f},aformat=channel_layouts=stereo[v]",
      f"[8:a]atrim={golpe:.3f}:{golpe+dur-s[2]:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=-6dB,afade=t=in:d=0.02,afade=t=out:st={dur-s[2]-.5:.3f}:d=0.5,adelay={int(s[2]*1000)}|{int(s[2]*1000)}[m]",
      "[v][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.84:level=0[a]"]
cmd = ["ffmpeg", "-v", "error", "-y", "-i", B, "-i", C, "-i", f"{T}/ini.png", "-i", f"{T}/fin.png"]
for k in range(4): cmd += ["-i", f"{T}/t{k}.png"]
subprocess.run(cmd + ["-i", MUS, "-filter_complex", ";".join(f), "-map", cur, "-map", "[a]", "-t", f"{dur:.4f}", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", OUT], check=True)
print("cortes", [round(x, 3) for x in s])
