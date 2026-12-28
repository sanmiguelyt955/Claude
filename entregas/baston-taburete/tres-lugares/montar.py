"""«Tres lugares». Uso: python3 montar.py <cancion.wav> <temporal> <salida.mp4>
El golpe de la cancion (27,03 s) cae cuando el baston termina de abrirse (1,71 s)."""
import subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
MUS,TMP,OUT=sys.argv[1:4];D=os.path.dirname(os.path.abspath(__file__));W,H,F=1080,1920,24
# clip, cuadro inicial, cuadros, zoom, centro x (0-1), centro y (0-1)
P=[('clip1-alejado',0,75,1,.5,.5),('clip1',75,21,1,.5,.5),('clip2',0,50,1,.5,.5),('clip2',50,45,1.14,.35,.1),
   ('clip3b',44,16,1,.5,.5),('clip3b',60,36,1.1,.3,.8)]  # clip3b desde 1,83 s: antes carga su peso en el mango (inseguro)
TX=[("Camina bien. Parado no aguanta",0,39),("Su bastón es su asiento",39,75),("¿Para tu mamá?\nEnlace en mi perfil",191,243)]
M0=27.03-39/F
def ff(*a):subprocess.run(['ffmpeg','-v','error','-y',*a],check=True)
fu=ImageFont.truetype('/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf',62)
ent=[];f=[]
for i,(c,a,n,z,cx,cy) in enumerate(P):
    ent+=['-i',f'{D}/{c}.mp4'];w,h=int(W/z)//2*2,int(H/z)//2*2
    crop='' if z==1 else f',crop={w}:{h}:{int((W-w)*cx)}:{int((H-h)*cy)},scale={W}:{H}:flags=lanczos'
    f.append(f'[{i}:v]scale={W}:{H}:flags=lanczos,fps={F},trim=start_frame={a}:end_frame={a+n},setpts=PTS-STARTPTS{crop},setsar=1[p{i}]')
    f.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={a/F:.4f}:{(a+n)/F:.4f},asetpts=PTS-STARTPTS,apad=whole_dur={n/F:.4f},atrim=0:{n/F:.4f}[a{i}]')
N=len(P);tot=sum(p[2] for p in P);dur=tot/F
f+=[''.join(f'[p{i}]' for i in range(N))+f'concat=n={N}:v=1:a=0[o]',''.join(f'[a{i}]' for i in range(N))+f'concat=n={N}:v=0:a=1[amb]']
cur='[o]'
for j,(t,a,b) in enumerate(TX):
    im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im);y=128
    for l in t.split('\n'):d.text((540-d.textlength(l,font=fu)/2,y),l,font=fu,fill='white',stroke_width=8,stroke_fill='black');y+=74
    p=f'{TMP}/tx{j}.png';im.save(p);ent+=['-i',p]
    f.append(f"{cur}[{N+j}:v]overlay=0:0:enable='between(n,{a},{b-1})'[x{j}]");cur=f'[x{j}]'
m=N+len(TX);ent+=['-i',MUS]
f+=[f'[{m}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={M0:.3f}:{M0+dur:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={dur-.4:.3f}:d=0.4[mu]',
    '[amb]volume=-10dB[am]','[am][mu]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[au]']
ff(*ent,'-filter_complex',';'.join(f),'-map',cur,'-map','[au]','-frames:v',str(tot),'-t',f'{dur:.4f}','-c:v','libx264','-crf','19','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',OUT)
print(round(dur,2),'cortes',[round(sum(p[2] for p in P[:i])/F,2) for i in range(N)])
