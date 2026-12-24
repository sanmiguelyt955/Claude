"""Video «Juntos»: tomas de Persona en otro orden, en espejo, otros textos y otra cancion. Sin creditos ni voces movidas.
Uso: montar_juntos.py <persona-u5.mp4 sin textos> <temporal> <salida.mp4> <La vida es un carnaval.mp3>"""
import subprocess,sys
from PIL import Image,ImageDraw,ImageFont
V,T,OUT,MUS=sys.argv[1:5];W,H=1080,1920
TR=[(7.75,9.42),(2.17,5.54),(5.54,7.75),(9.42,11.92)];cor=[0]
for a,b in TR:cor.append(round(cor[-1]+b-a,3))
c1,c2,c3,TOT=cor[1:];GOLPE=float(subprocess.os.environ.get("GOLPE","20.8"));ini=GOLPE-c3
TXT=[("¿Hace cuánto no sales\ncon tu papá?","🥹",0,c1+.35),("Su bastón se abre\ny se vuelve asiento","",c1+.35,c2),("Ya no depende de\nuna silla prestada","",c2,c3),("Vuelvan a\nsalir juntos","❤️",c3,c3+1.15),("Más info en\nmi perfil","🔗",c3+1.15,TOT)]
fu=ImageFont.truetype("/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf",66);em=ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf",109)
f=[]
for i,(a,b) in enumerate(TR):
    d=b-a
    f.append(f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.04,afade=t=out:st={d-.05}:d=0.05[a{i}]")
f.append("".join(f"[v{i}][a{i}]" for i in range(4))+f"concat=n=4:v=1:a=1[j][ja];[j]hflip,scale={W}:{H}:flags=lanczos,setsar=1[o]");c="[o]"
for k,(tx,e,a,b) in enumerate(TXT):
    im=Image.new("RGBA",(W,H));d=ImageDraw.Draw(im);y=170;L=tx.split("\n")
    for j,l in enumerate(L):
        w=d.textlength(l,font=fu);u=e and j==len(L)-1;x=(W-w-(86 if u else 0))/2
        d.text((x,y),l,font=fu,fill="white",stroke_width=8,stroke_fill="black")
        if u:
            g=Image.new("RGBA",(136,128));ImageDraw.Draw(g).text((0,0),e,font=em,embedded_color=True);im.alpha_composite(g.resize((72,68),Image.LANCZOS),(int(x+w+14),y+6))
        y+=82
    im.save(f"{T}/j{k}.png");f.append(f"{c}[{k+1}:v]overlay=0:0:enable='gte(t,{a-.001})*lt(t,{b-.001})'[o{k}]");c=f"[o{k}]"
vol=f"if(lt(t,{c1}),0.55,if(lt(t,{c2}),0.40,if(lt(t,{c3}-0.15),0.15,0.75)))"
f+=[f"[ja]volume='if(between(t,{c2},{c3}),1.9,0.9)':eval=frame[v]",
 f"[6:a]atrim={ini:.3f}:{ini+TOT:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume='{vol}':eval=frame,afade=t=in:d=0.1,afade=t=out:st={TOT-.4:.3f}:d=0.4[m]",
 "[v][m]amix=inputs=2:normalize=0:duration=first,volume=0.3dB,alimiter=limit=0.84:level=0[a]"]
cmd=["ffmpeg","-v","error","-y","-i",V]
for k in range(5):cmd+=["-i",f"{T}/j{k}.png"]
subprocess.run(cmd+["-i",MUS,"-filter_complex",";".join(f),"-map",c,"-map","[a]","-t",str(TOT),"-c:v","libx264","-crf","20","-preset","veryfast","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart",OUT],check=True)
print("cortes",cor)
