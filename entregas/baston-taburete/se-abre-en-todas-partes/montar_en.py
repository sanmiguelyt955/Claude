"""«Se abre en todas partes»: el mismo gesto salta de lugar en lugar con el baston SIEMPRE en el mismo punto de la pantalla.
Uso: python3 montar.py <cancion.wav> <temporal> <salida.mp4>   (0 creditos: solo clips ya hechos)"""
import subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
MUS,TMP,OUT=sys.argv[1:4];D=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(D);W,H,F=1080,1920,24
c='tanda-28dic/clips/';TX,TY=.5,.70 # punto fijo de la pantalla donde cae la union de las patas
BEAT=[27.03,27.49,27.96,28.47,28.98,29.49,30.0,30.49,31.0,31.51,32.02,32.51,33.02,33.51,34.02,34.5,34.99,35.48,35.99,36.5]
# clip, cuadro inicial, pulsos que dura (o cuadros si es el primero), union x, union y, zoom
P=[('ALEJADO',0,0,None,None,1),
 (c+'v7b',22,1,.65,.59,1.43),('su-cancion/clip2/clip',34,1,.42,.64,1.19),(c+'v9b',31,1,.39,.56,1.28),
 (c+'v8b',33,1,.38,.66,1.32),(c+'v3b',30,1,.68,.59,1.45),(c+'v5b',31,1,.38,.64,1.32),
 (c+'v8c',52,2,None,None,1),('tres-lugares/clip2',62,2,None,None,1),
 (c+'v6b',31,1,.53,.63,1.3),(c+'v4b',27,1,.47,.56,1.3),('le-ganaron-el-asiento/clip2/clip',31,1,.53,.61,1.38),
 (c+'v9c',34,3,None,None,1),('pilares01/escena-fondo-abrir',25,2,.42,.64,1.19)]
PRI=39
t=[0,PRI];b=0
for p in P[1:]:
    b+=p[2];t.append(PRI+round((BEAT[b]-BEAT[0])*F))
tot=t[-1];dur=tot/F
def ff(*a):subprocess.run(['ffmpeg','-v','error','-y',*a],check=True)
ent=[];f=[];N=len(P)
for i,(k,a,_,x,y,z) in enumerate(P):
    n=t[i+1]-t[i];ent+=['-i',f'{TMP}/alejado.mp4' if k=='ALEJADO' else f'{R}/{k}.mp4'];cr=''
    if x is not None:
        w,h=int(W/z)//2*2,int(H/z)//2*2;X=min(max(int(x*W-TX*w),0),W-w);Y=min(max(int(y*H-TY*h),0),H-h)
        cr=f',crop={w}:{h}:{X}:{Y},scale={W}:{H}:flags=lanczos'
    f.append(f'[{i}:v]fps={F},scale={W}:{H}:force_original_aspect_ratio=increase:flags=lanczos,crop={W}:{H},trim=start_frame={a}:end_frame={a+n},setpts=PTS-STARTPTS{cr},setsar=1[p{i}]')
    f.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={a/F:.4f}:{(a+n)/F:.4f},asetpts=PTS-STARTPTS,apad=whole_dur={n/F:.4f},atrim=0:{n/F:.4f}[a{i}]')
f+=[''.join(f'[p{i}]' for i in range(N))+f'concat=n={N}:v=1:a=0[o]',''.join(f'[a{i}]' for i in range(N))+f'concat=n={N}:v=0:a=1[amb]']
fu=ImageFont.truetype('/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf',62);cur='[o]'
for j,(s,a,z) in enumerate([("From Target to the park:\ncount where it opens",0,PRI),("How many did you count?\nLink in bio",t[-3],tot)]):
    im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im);y=100
    for l in s.split('\n'):d.text((540-d.textlength(l,font=fu)/2,y),l,font=fu,fill='white',stroke_width=8,stroke_fill='black');y+=74
    p=f'{TMP}/sx{j}.png';im.save(p);ent+=['-i',p];f.append(f"{cur}[{N+j}:v]overlay=0:0:enable='between(n,{a},{z-1})'[x{j}]");cur=f'[x{j}]'
ent+=['-i',MUS];M0=BEAT[0]-PRI/F
f+=[f'[{N+2}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={M0:.3f}:{M0+dur:.3f},asetpts=PTS-STARTPTS,afade=t=out:st={dur-.4:.3f}:d=0.4[mu]','[amb]volume=-12dB[am]','[am][mu]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[au]']
ff(*ent,'-filter_complex',';'.join(f),'-map',cur,'-map','[au]','-frames:v',str(tot),'-t',f'{dur:.4f}','-c:v','libx264','-crf','19','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',OUT)
print(round(dur,2),[round(x/F,2) for x in t])
