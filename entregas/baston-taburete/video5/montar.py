"""Monta «La caja» (Video 5). Uso: montar.py <carpeta con f101 f102 f84 c85 f105 f106> <temporal> <salida.mp4> <cancion.wav>"""
import subprocess,sys
from PIL import Image,ImageDraw,ImageFont
D,T,OUT,MUS=sys.argv[1:5];W,H=1080,1920
# carpeta, primer cuadro, ultimo (sin incluir), zoom, x e y del recorte. Camara fija: el corte cercano es la misma toma ampliada
TR=[("f101",1,45,1,0,0),("f102",0,46,1,0,0),("f84",8,84,1,0,0),("c85",3,35,1,0,0),("f105",1,46,1,0,0),("f106",1,35,1,0,0)]
c=[0]
for t in TR:c.append(c[-1]+(t[2]-t[1])/24)
TOT=c[-1];GOLPE=10.6;ini=GOLPE-c[4]
TXT=[("No hay dónde sentarse…","",0,c[1]),("Y el paseo\nse acaba antes","",c[1],c[2]),("Su bastón se abre\ny es asiento","",c[2],c[4]),("Él ya aprendió","😄",c[4],c[5]),("Más info\nen mi perfil","🔗",c[5],TOT)]
fu=ImageFont.truetype("/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf",66);em=ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf",109)
f=[];cmd=["ffmpeg","-v","error","-y"]
for i,(q,a,b,z,x,y) in enumerate(TR):
    cmd+=["-framerate","24","-start_number",str(a),"-i",f"{D}/{q}/%04d.jpg"]
    f.append(f"[{i}:v]trim=end_frame={b-a},setpts=PTS-STARTPTS,crop=iw/{z}:ih/{z}:iw*{x}:ih*{y},scale={W}:{H}:flags=lanczos,setsar=1,fps=24[v{i}]")
n=len(TR);f.append("".join(f"[v{i}]" for i in range(n))+f"concat=n={n}:v=1:a=0[o]");k0="[o]"
for k,(tx,e,a,b) in enumerate(TXT):
    im=Image.new("RGBA",(W,H));d=ImageDraw.Draw(im);yy=172;L=tx.split("\n")
    for j,l in enumerate(L):
        w=d.textlength(l,font=fu);u=e and j==len(L)-1;xx=(W-w-(86 if u else 0))/2;d.text((xx,yy),l,font=fu,fill="white",stroke_width=8,stroke_fill="black")
        if u:
            g=Image.new("RGBA",(136,128));ImageDraw.Draw(g).text((0,0),e,font=em,embedded_color=True);im.alpha_composite(g.resize((72,68),Image.LANCZOS),(int(xx+w+14),yy+6))
        yy+=82
    im.save(f"{T}/x{k}.png");cmd+=["-i",f"{T}/x{k}.png"];f.append(f"{k0}[{n+k}:v]overlay=0:0:enable='gte(t,{a-.001})*lt(t,{b-.001})'[o{k}]");k0=f"[o{k}]"
f.append(f"[{n+len(TXT)}:a]atrim={ini:.3f}:{ini+TOT:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume='1.5*if(lt(t,{c[4]-.05}),1.9,1)':eval=frame,afade=t=in:d=0.1,afade=t=out:st={TOT-.4:.3f}:d=0.4,alimiter=limit=0.84:level=0[a]")
subprocess.run(cmd+["-i",MUS,"-filter_complex",";".join(f),"-map",k0,"-map","[a]","-t",str(TOT),"-c:v","libx264","-crf","20","-preset","veryfast","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart",OUT],check=True)
print("cortes",[round(x,2) for x in c],"cancion desde",round(ini,2))
