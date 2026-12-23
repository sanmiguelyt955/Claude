"""Video 2: textos y cancion sobre la toma entera, sin recortes. Uso: python3 montar_video2.py <temporal> <salida.mp4> <cancion.mp3>"""
import subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
T, OUT, MUS = sys.argv[1:4]; D = os.path.dirname(os.path.abspath(__file__)); W, H, TAM = 1080, 1920, 66
GOL, GOLPE = 9.95, float(os.environ.get("GOLPE", "25.06"))
# texto, emoji, inicio, fin, centro x (siempre 540: textos centrados)
TXT = [("¿Tu papá ya no aguanta\nmucho de pie?", "🥺", 0, 2.958, 540), ("Regálale un bastón\nque se vuelve asiento", "", 3.75, 5.5, 540),
       ("Se cansa,\nlo abre\ny se sienta", "", 5.5, 9.25, 540), ("Y no se pierde\nni un gol", "🥹", 9.25, 12.0, 540), ("Más info en\nmi perfil", "🔗", 12.0, 14.0, 540)]
fu = ImageFont.truetype("/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf", TAM); em = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)
f = [f"[0:v]scale={W}:{H}:flags=lanczos,setsar=1[o]"]; c = "[o]"
for k, (tx, e, a, b, cx) in enumerate(TXT):
    im = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(im); L = tx.split("\n"); y = 168 if len(L) < 3 else 110
    for j, l in enumerate(L):
        w = d.textlength(l, font=fu); ult = e and j == len(L) - 1; x = cx - (w + (86 if ult else 0)) / 2
        d.text((x, y), l, font=fu, fill="white", stroke_width=8, stroke_fill="black")
        if ult:
            g = Image.new("RGBA", (136, 128)); ImageDraw.Draw(g).text((0, 0), e, font=em, embedded_color=True); im.alpha_composite(g.resize((72, 68), Image.LANCZOS), (int(x + w + 14), y + 6))
        y += 82
    im.save(f"{T}/v2t{k}.png"); f.append(f"{c}[{k+1}:v]overlay=0:0:enable='gte(t,{a-.001})*lt(t,{b-.001})'[o{k}]"); c = f"[o{k}]"
n = len(TXT) + 1; ini = GOLPE - GOL
vol = "if(lt(t,0.4),0.7,if(lt(t,1.7),0.4,if(lt(t,6.2),1.0,if(lt(t,8.5),0.4,if(lt(t,9.6),0.9,0.8)))))"
f += ["[0:a]aresample=48000,volume='if(lt(t,9.2),1.5,0.55)':eval=frame[v]",
      f"[{n}:a]atrim={ini:.3f}:{ini+14:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume='{vol}':eval=frame,afade=t=in:d=0.1,afade=t=out:st=13.6:d=0.4[m]",
      "[v][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.84:level=0[a]"]
cmd = ["ffmpeg", "-v", "error", "-y", "-i", f"{D}/toma1-14s.mp4"]
for k in range(len(TXT)): cmd += ["-i", f"{T}/v2t{k}.png"]
subprocess.run(cmd + ["-i", MUS, "-filter_complex", ";".join(f), "-map", c, "-map", "[a]", "-t", "14", "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", OUT], check=True)
