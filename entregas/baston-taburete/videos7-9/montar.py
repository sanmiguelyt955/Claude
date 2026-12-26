"""Monta los videos 8 y 9 con textos y cancion. Sirve igual para el 3D y para los clips de Muse.
Uso: montar.py <8|9> <esc1.mp4> <esc2.mp4> <esc3.mp4> <temporal> <salida.mp4> <cancion.wav> [--3d]"""
import subprocess,sys
from PIL import Image,ImageDraw,ImageFont
V=sys.argv[1];E=sys.argv[2:5];T,OUT,MUS=sys.argv[5:8];D3='--3d' in sys.argv;W,H=1080,1920;FPS=24 if D3 else 30
# escena, desde, hasta, zoom, x e y del recorte (fraccion). Camara fija: el corte cercano es la misma toma ampliada
TR={"8":[(0,0,1.75,1,0,0),(0,1.75,2.75,1.15,.09,.06),(1,.25,1.85,1,0,0),(1,1.85,2.65,1.12,.03,.08),(2,0,1.6,1,0,0),(2,1.6,3.95,1.15,.07,.06)],
"9":[(0,.1,1.85,1,0,0),(0,1.85,2.8,1.15,.06,.08),(1,.25,1.85,1,0,0),(1,1.85,2.65,1.12,.03,.08),(2,0,1.6,1,0,0),(2,1.6,3.95,1.12,.05,.06)]}[V]
c=[0]
for t in TR:c.append(round(c[-1]+t[2]-t[1],3))
TOT=c[-1];GOLPE={"8":10.6,"9":23.88}[V];ini=GOLPE-c[4]
TXT={"8":[("No hay donde sentarse\ny te sientas en lo que sea","",0,c[2]),("Este bastón se abre\ny es un asiento","",c[2],c[4]),("Descansa\ndonde tú quieras","",c[4],c[4]+2.1),("Lo encuentras\nen mi perfil","🔗",c[4]+2.1,TOT)],
"9":[("Cargas una silla\npor si tu mamá se cansa","",0,c[2]),("Su bastón\nya trae el asiento","",c[2],c[4]),("Ella descansa\ny tú no cargas nada","",c[4],c[4]+2.2),("Mándaselo\na tus hermanos","❤️",c[4]+2.2,TOT)]}[V]
fu=ImageFont.truetype("/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf",66);em=ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf",109)
f=[]
for i,(e,a,b,z,x,y) in enumerate(TR):f.append(f"[{e}:v]trim={a}:{b},setpts=PTS-STARTPTS,crop=iw/{z}:ih/{z}:iw*min({x}\\,1-1/{z}):ih*min({y}\\,1-1/{z}),scale={W}:{H}:flags=lanczos,setsar=1,fps={FPS}[v{i}]")
f.append("".join(f"[v{i}]" for i in range(6))+"concat=n=6:v=1:a=0[o]");k0="[o]"
for k,(tx,e,a,b) in enumerate(TXT):
    im=Image.new("RGBA",(W,H));d=ImageDraw.Draw(im);yy=172;L=tx.split("\n")
    for j,l in enumerate(L):
        w=d.textlength(l,font=fu);u=e and j==len(L)-1;xx=(W-w-(86 if u else 0))/2;d.text((xx,yy),l,font=fu,fill="white",stroke_width=8,stroke_fill="black")
        if u:
            g=Image.new("RGBA",(136,128));ImageDraw.Draw(g).text((0,0),e,font=em,embedded_color=True);im.alpha_composite(g.resize((72,68),Image.LANCZOS),(int(xx+w+14),yy+6))
        yy+=82
    im.save(f"{T}/x{k}.png");f.append(f"{k0}[{k+3}:v]overlay=0:0:enable='gte(t,{a-.001})*lt(t,{b-.001})'[o{k}]");k0=f"[o{k}]"
KV={"8":1.5,"9":.70}[V] # iguala las dos canciones a unos -14 LUFS
vol=f"{KV}*if(lt(t,{c[3]+.2}),0.45,if(lt(t,{c[4]-.05}),0.25,0.85))"
m=f"[7:a]atrim={ini:.3f}:{ini+TOT:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume='{vol}':eval=frame,afade=t=in:d=0.1,afade=t=out:st={TOT-.4:.3f}:d=0.4"
if D3:f.append(m+",alimiter=limit=0.84:level=0[a]")
else:
    for i,(e,a,b,*_) in enumerate(TR):f.append(f"[{e}:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.04,afade=t=out:st={b-a-.05}:d=0.05[s{i}]")
    f+=["".join(f"[s{i}]" for i in range(6))+"concat=n=6:v=0:a=1[r]",m+"[m]","[r][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.84:level=0[a]"]
cmd=["ffmpeg","-v","error","-y"]
for p in E:cmd+=["-i",p]
for k in range(4):cmd+=["-i",f"{T}/x{k}.png"]
subprocess.run(cmd+["-i",MUS,"-filter_complex",";".join(f),"-map",k0,"-map","[a]","-t",str(TOT),"-c:v","libx264","-crf","20","-preset","veryfast","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart",OUT],check=True)
print("cortes",c,"cancion desde",round(ini,2))
