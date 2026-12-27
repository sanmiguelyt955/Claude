"""Montaje de «Le ganaron el asiento». Uso: python3 montar.py <cancion.wav> <temporal> <salida.mp4>
5 planos a 24 fps: joven se sienta (60 % de velocidad) / papa e hija de cerca / abre el baston / «no, gracias» / cierre."""
import subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
MUS, T, OUT = sys.argv[1:4]; D = os.path.dirname(os.path.abspath(__file__)); W, H, F = 1080, 1920, 24
A, B, C = [f"{D}/{x}" for x in ("clip1/clip-listo.mp4", "clip2/clip-listo.mp4", "clip3/clip.mp4")]
n = [42, 48, 58, 46, 50]; ac = [0]
for k in n: ac.append(ac[-1] + k)
s = [k / F for k in ac]; fin = s[-1]; golpe = 14.55; ini = golpe - s[3]
esc = f"scale={W}:{H}:flags=lanczos,setsar=1,fps={F}"
f = [f"[0:v]split[a1][a2]",
     f"[a1]trim=0:1.15,setpts=(PTS-STARTPTS)/0.6,minterpolate=fps={F}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,trim=end_frame={n[0]},setpts=PTS-STARTPTS,{esc}[p0]",
     f"[a2]trim=start_frame=36:end_frame={36+n[1]},setpts=PTS-STARTPTS,crop=514:914:0:110,{esc}[p1]",
     f"[1:v]trim=end_frame={n[2]},setpts=PTS-STARTPTS,{esc}[p2]", "[2:v]split[c1][c2]",
     f"[c1]trim=end_frame={n[3]},setpts=PTS-STARTPTS,{esc}[p3]",
     f"[c2]trim=start_frame={n[3]}:end_frame={n[3]+n[4]},setpts=PTS-STARTPTS,crop=608:1080:0:180,{esc}[p4]",
     "[p0][p1][p2][p3][p4]concat=n=5:v=1:a=0[o]"]; cur = "[o]"
tx = [("Le ganaron\nel asiento", "", 0, s[2]), ("Su bastón\nse abre y es asiento", "", s[2], s[3]), ("Gracias,\nya traigo el mío", "😄", s[3], s[4]), ("Más info\nen mi perfil", "🔗", s[4], fin)]
fu = ImageFont.truetype("/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf", 72); em = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)
for k, (t, e, i, j) in enumerate(tx):
    im = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(im); y = 172; L = t.split("\n")
    for q, l in enumerate(L):
        w = d.textlength(l, font=fu); u = e and q == len(L) - 1; x = 540 - (w + (92 if u else 0)) / 2
        d.text((x, y), l, font=fu, fill="white", stroke_width=8, stroke_fill="black")
        if u:
            g = Image.new("RGBA", (136, 128)); ImageDraw.Draw(g).text((0, 0), e, font=em, embedded_color=True); im.alpha_composite(g.resize((78, 73), Image.LANCZOS), (int(x + w + 14), y + 8))
        y += 86
    im.save(f"{T}/t{k}.png"); f.append(f"{cur}[{k+3}:v]overlay=0:0:enable='gte(t,{i-.001:.4f})*lt(t,{j-.001:.4f})'[o{k}]"); cur = f"[o{k}]"
f += [f"[0:a]atrim=0:{s[2]:.4f},apad=whole_dur={s[2]:.4f},asetpts=PTS-STARTPTS,aresample=48000,volume=15dB,afade=t=in:d=0.05,afade=t=out:st={s[2]-.05:.3f}:d=0.05[x0]",
      f"[1:a]atrim=0:{s[3]-s[2]:.4f},asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d=0.04,afade=t=out:st={s[3]-s[2]-.05:.3f}:d=0.05[x1]",
      f"[2:a]atrim=0:{fin-s[3]:.4f},asetpts=PTS-STARTPTS,aresample=48000,afade=t=in:d=0.04[x2]", "[x0][x1][x2]concat=n=3:v=0:a=1,aformat=channel_layouts=stereo[v]",
      f"[7:a]atrim={ini:.3f}:{ini+fin:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume='if(lt(t,{s[2]:.3f}),.50,if(lt(t,{s[3]:.3f}),.50,.66))':eval=frame,afade=t=in:d=0.1,afade=t=out:st={fin-.5:.3f}:d=0.5[m]",
      "[v][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.84:level=0[a]"]
cmd = ["ffmpeg", "-v", "error", "-y", "-i", A, "-i", B, "-i", C]
for k in range(4): cmd += ["-i", f"{T}/t{k}.png"]
subprocess.run(cmd + ["-i", MUS, "-filter_complex", ";".join(f), "-map", cur, "-map", "[a]", "-t", f"{fin:.4f}", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", OUT], check=True)
print("cortes", [round(x, 3) for x in s], "cancion desde", round(ini, 3))
