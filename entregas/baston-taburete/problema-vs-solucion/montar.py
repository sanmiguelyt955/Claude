"""python3 montar.py <cancion.wav> <carpeta temporal>  Formato «The problem / Vs / The solution» con clips ya generados (0 creditos)."""
import subprocess,sys,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
SONG,O=sys.argv[1:3];B=Path(__file__).resolve().parent.parent;W,H,F=1080,1920,24
EM=ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf',109)
FU=ImageFont.truetype('/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf',66)
def texto(t,f):
    im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im);y=175
    for l in t.split('\n'):
        e=l[-1] if ord(l[-1])>0x2600 else '';l=l[:-1].rstrip() if e else l
        w=d.textlength(l,font=FU);x=540-(w+(84 if e else 0))/2
        d.text((x,y),l,font=FU,fill='white',stroke_width=8,stroke_fill='black')
        if e:
            g=Image.new('RGBA',(136,128));ImageDraw.Draw(g).text((0,0),e,font=EM,embedded_color=True);im.alpha_composite(g.resize((72,68),Image.LANCZOS),(int(x+w+12),y+5))
        y+=78
    im.save(f)
PLAN=[('video5/clip-caja-v4/sin-patada.mp4',0,1.625),('tanda-28dic/clips/v3a.mp4',0,1.5),('tanda-28dic/clips/v4a.mp4',.7,2.2),
      ('estilo-celular/prueba-con-corte.mp4',.709,2.5),('tanda-30dic/v3b.mp4',.9,3.0),('tanda-30dic/v5c.mp4',.3,2.7)]
t=[0]
for _,a,z in PLAN:t.append(round(t[-1]+z-a,3))
TX=[(0,t[2],'The problem 😩'),(t[2],t[3],'Vs…'),(t[3],t[5],'The solution 🤩'),(t[5],t[6],'For your mom?\nLink in bio')]
GOLPE=t[3]+float(sys.argv[3]) # cuadro en que aparece abierto
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss','38','-t','4','-i',SONG,'-ac','1','-ar','8000','-f','s16le','-'],capture_output=True).stdout,np.int16)/32768
e=np.array([np.sqrt((a[i:i+160]**2).mean()) for i in range(0,len(a)-160,160)]);q=int(np.argmin(np.convolve(e,np.ones(15)/15,'valid')))
on=next(i for i in range(q+8,len(e)) if e[i]>.12);ini=38+on*.02-GOLPE
print('cortes',t,'coro en',38+on*.02,'cancion desde',round(ini,2))
ent=[];f=[];N=len(PLAN)
for i,(k,x,z) in enumerate(PLAN):
    ent+=['-i',str(B/k)]
    f.append(f"[{i}:v]scale={W}:{H}:flags=lanczos,fps={F},trim={x}:{z},setpts=PTS-STARTPTS,setsar=1[p{i}];[{i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={x}:{z},asetpts=PTS-STARTPTS[a{i}]")
f.append(''.join(f'[p{i}][a{i}]' for i in range(N))+f'concat=n={N}:v=1:a=1[o][amb]');cur='[o]'
for j,(i0,i1,s) in enumerate(TX):
    p=f'{O}/t{j}.png';texto(s,p);ent+=['-i',p];f.append(f"{cur}[{N+j}:v]overlay=0:0:enable='gte(t,{i0})*lt(t,{i1})'[x{j}]");cur=f'[x{j}]'
ent+=['-ss',f'{ini:.3f}','-i',SONG];m=N+len(TX);D=t[-1]
f+=[f'[{m}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{D},afade=t=out:st={D-.4}:d=0.4[mu]','[amb]volume=-8dB[am]','[am][mu]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5,aresample=48000[au]']
sal=str(Path(__file__).parent/'The problem vs the solution - Nitorelo (borrador).mp4')
subprocess.run(['ffmpeg','-v','error','-y',*ent,'-filter_complex',';'.join(f),'-map',cur,'-map','[au]','-t',str(D),'-c:v','libx264','-crf','21','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',sal],check=True)
subprocess.run(['ffmpeg','-v','error','-y','-i',sal,'-vf','fps=3,scale=190:-1,tile=12x3','-frames:v','1',f'{O}/h.jpg'],check=True)
