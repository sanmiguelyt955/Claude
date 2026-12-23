"""Video 3: textos y cancion; solo se quita medio segundo. Uso: python3 montar_video3.py <temporal> <salida.mp4> <cancion.mp3>"""
import subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont
T, OUT, MUS = sys.argv[1:4]; D = os.path.dirname(os.path.abspath(__file__)); W, H, TAM = 1080, 1920, 66
QUITA = 17/24  # segundos quitados en acelerar_caida.py
Q0, Q1, FIN = 7.875-QUITA, 8.458-QUITA, 13.0-QUITA  # se quita ese medio segundo: madre e hija miran a la camara
C4 = Q0; TOT = FIN - (Q1 - Q0); GOLPE = float(os.environ.get("GOLPE", "14.45"))
# texto, emoji, inicio, fin, centro x, altura (en la escena 2 las caras ocupan todo lo alto: va al pecho)
TXT = [("Si tu mamá se sienta\ndonde puede, mira esto", "😬", 0, 3.042-QUITA, 540, 140), ("Regálale un bastón\nque lleva su asiento", "", 3.042-QUITA, 5.458-QUITA, 540, 560),
       ("Lo abre y se sienta\ndonde quiera", "", 5.458-QUITA, C4, 370, 130), ("Y no se pierde\nni un baile", "🥹", C4, 9.8, 540, 130), ("Más info en\nmi perfil", "🔗", 9.8, TOT, 540, 130)]
fu = ImageFont.truetype("/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf", TAM); em = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)
f = [f"[0:v]split[p][q];[p]trim=0:{Q0},setpts=PTS-STARTPTS[pa];[q]trim={Q1}:{FIN},setpts=PTS-STARTPTS[qa];[pa][qa]concat=n=2:v=1:a=0[u]",
     f"[0:a]asplit[r][s];[r]atrim=0:{Q0},asetpts=PTS-STARTPTS,afade=t=out:st={Q0-.04}:d=0.04[ra];[s]atrim={Q1}:{FIN},asetpts=PTS-STARTPTS,afade=t=in:d=0.04[sa];[ra][sa]concat=n=2:v=0:a=1[w]",
     f"[u]scale={W}:{H}:flags=lanczos,setsar=1[o]"]; c = "[o]"
for k, (tx, e, a, b, cx, y0) in enumerate(TXT):
    im = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(im); y = y0; L = tx.split("\n")
    for j, l in enumerate(L):
        w = d.textlength(l, font=fu); ult = e and j == len(L) - 1; x = cx - (w + (86 if ult else 0)) / 2
        d.text((x, y), l, font=fu, fill="white", stroke_width=8, stroke_fill="black")
        if ult:
            g = Image.new("RGBA", (136, 128)); ImageDraw.Draw(g).text((0, 0), e, font=em, embedded_color=True); im.alpha_composite(g.resize((72, 68), Image.LANCZOS), (int(x + w + 14), y + 6))
        y += 82
    im.save(f"{T}/v3t{k}.png"); f.append(f"{c}[{k+1}:v]overlay=0:0:enable='gte(t,{a-.001})*lt(t,{b-.001})'[o{k}]"); c = f"[o{k}]"
n = len(TXT) + 1; ini = GOLPE - C4
vol = f"if(lt(t,0.4),0.25,if(lt(t,2.0),0.12,if(lt(t,4.7),0.45,if(lt(t,{C4}),0.2,0.75))))"
f += [f"[w]aresample=48000,volume='if(lt(t,{C4}),1.9,1.0)':eval=frame[v]",
      f"[{n}:a]atrim={ini:.3f}:{ini+TOT:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume='{vol}':eval=frame,afade=t=in:d=0.1,afade=t=out:st={TOT-.4:.3f}:d=0.4[m]",
      "[v][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.84:level=0[a]"]
cmd = ["ffmpeg", "-v", "error", "-y", "-i", f"{D}/toma1-caida.mp4"]
for k in range(len(TXT)): cmd += ["-i", f"{T}/v3t{k}.png"]
subprocess.run(cmd + ["-i", MUS, "-filter_complex", ";".join(f), "-map", c, "-map", "[a]", "-t", str(TOT), "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", OUT], check=True)
