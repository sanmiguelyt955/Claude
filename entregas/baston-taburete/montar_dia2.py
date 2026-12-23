"""Videos 04, 05 y 06: textos centrados y cancion. Uso: python3 montar_dia2.py <4|5|6> <clip.mp4> <cancion.mp3> <temporal> <salida.mp4>
04: el clip ya viene sin el baston repetido (video4/quitar_baston_repetido.py); se saltan 0,667 s de la escena 3."""
import subprocess, sys
from PIL import Image, ImageDraw, ImageFont
N, CLIP, MUS, T, OUT = int(sys.argv[1]), *sys.argv[2:6]; W, H, TAM = 1080, 1920, 66
# cortes (segundos ya montados), final, salto (desde, hasta) del clip, golpe fuerte de la cancion, volumen de cancion por escena, voz
C = {4: dict(c=(2.958, 5.583, 7.833), fin=12.333, salto=(5.583, 6.25), golpe=20.9, vol=(.2, .36, .2, .7), voz=1.4,
             t=[("¿Tu papá ya no aguanta\nlas filas?", "😬", 130), ("Un bastón que se abre\ny es su asiento", "", 130), ("La fila avanza y\nsu asiento también", "", 850),
                ("Y llega con ganas\nde subirse", "🎡", 130), ("Más info en\nmi perfil", "🔗", 130)]),
     5: dict(c=(2.75, 5.417, 8.458), fin=13.0, salto=None, golpe=17.0, vol=(.2, .38, .2, .74), voz=1.5,
             t=[("¿Tu mamá se cansa\na medio camino?", "🥺", 130), ("Dale un bastón que\nlleva su asiento", "", 130), ("Descansa donde\nquiera y sigue", "", 130),
                ("Y llega a tiempo\na la mesa", "🍊", 130), ("Más info en\nmi perfil", "🔗", 130)]),
     6: dict(c=(3.167, 5.417, 7.917), fin=12.459, salto=(5.417, 5.958), golpe=8.5, vol=(.18, .3, .16, .56), voz=1.15,
             t=[("Si tu papá se queda\nesperando, mira esto", "😬", 130), ("Llévale su asiento\nal próximo paseo", "", 130), ("Lo abre, descansa\ny sigue", "", 130),
                ("Y ya nadie falta\nen la foto", "🥹", 130), ("Más info en\nmi perfil", "🔗", 130)])}[N]
a, b, c4 = C["c"]; fin = C["fin"]; cta = fin - 2.4; tr = [(0, a), (a, b), (b, c4), (c4, cta), (cta, fin)]
fu = ImageFont.truetype("/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf", TAM); em = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)
f = []
if C["salto"]:
    p, q = C["salto"]; f += [f"[0:v]split[p][q];[p]trim=0:{p-.001},setpts=PTS-STARTPTS[pa];[q]trim=start={q-.001},setpts=PTS-STARTPTS[qa];[pa][qa]concat=n=2:v=1:a=0[u]",
        f"[0:a]asplit[r][s];[r]atrim=0:{p},asetpts=PTS-STARTPTS,afade=t=out:st={p-.04}:d=0.04[ra];[s]atrim=start={q},asetpts=PTS-STARTPTS,afade=t=in:d=0.04[sa];[ra][sa]concat=n=2:v=0:a=1[w]"]
else: f += ["[0:v]null[u]", "[0:a]anull[w]"]
f.append(f"[u]scale={W}:{H}:flags=lanczos,setsar=1[o]"); cur = "[o]"
for k, ((tx, e, y0), (i, j)) in enumerate(zip(C["t"], tr)):
    im = Image.new("RGBA", (W, H)); d = ImageDraw.Draw(im); y = y0; L = tx.split("\n")
    for n, l in enumerate(L):
        w = d.textlength(l, font=fu); ult = e and n == len(L) - 1; x = 540 - (w + (86 if ult else 0)) / 2
        d.text((x, y), l, font=fu, fill="white", stroke_width=8, stroke_fill="black")
        if ult:
            g = Image.new("RGBA", (136, 128)); ImageDraw.Draw(g).text((0, 0), e, font=em, embedded_color=True); im.alpha_composite(g.resize((72, 68), Image.LANCZOS), (int(x + w + 14), y + 6))
        y += 82
    im.save(f"{T}/v{N}t{k}.png"); f.append(f"{cur}[{k+1}:v]overlay=0:0:enable='gte(t,{i-.001})*lt(t,{j-.001})'[o{k}]"); cur = f"[o{k}]"
v = C["vol"]; ini = C["golpe"] - c4
f += [f"[w]aresample=48000,volume='if(lt(t,{c4}),{C['voz']},1.0)':eval=frame[v]",
      f"[6:a]atrim={ini:.3f}:{ini+fin:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume='if(lt(t,{a}),{v[0]},if(lt(t,{b}),{v[1]},if(lt(t,{c4}),{v[2]},{v[3]})))':eval=frame,afade=t=in:d=0.1,afade=t=out:st={fin-.4:.3f}:d=0.4[m]",
      "[v][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.84:level=0[a]"]
cmd = ["ffmpeg", "-v", "error", "-y", "-i", CLIP]
for k in range(5): cmd += ["-i", f"{T}/v{N}t{k}.png"]
subprocess.run(cmd + ["-i", MUS, "-filter_complex", ";".join(f), "-map", cur, "-map", "[a]", "-t", str(fin), "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", OUT], check=True)
