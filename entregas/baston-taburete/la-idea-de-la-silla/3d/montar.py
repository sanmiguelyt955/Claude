"""python3 montar.py <carpeta con escenas> <cancion.wav> <segundo del golpe en la cancion> <salida.mp4> <temporal>"""
import subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
C,M,G,O,X=sys.argv[1:6];G=float(G);W,H,F=720,1280,24;os.makedirs(X,exist_ok=True)
P=[(209,0,62),(210,0,29),(203,4,50),(205,0,29),(207,0,34),(212,4,26),(208,0,60)] # escena, cuadro inicial, final
t=[0]
for _,a,z in P:t.append(t[-1]+(z-a)/F)
T=[("The idea:\nbring Mom a chair 🪑",0,t[2]),("Vs…",t[2],t[3]),("The product: her cane\nis the chair 🤩",t[3],t[6]+.75),("For your mom?\nLink in bio",t[6]+.75,99)]
GOLPE=t[2]+.52;OFF=G-GOLPE
EM=ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf',109);fu=ImageFont.truetype('/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf',46)
def texto(s,f):
    im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im);y=118
    for l in s.split('\n'):
        e=l[-1] if ord(l[-1])>0x2600 else '';l=l[:-1].rstrip() if e else l
        w=d.textlength(l,font=fu);x=(W-w-(60 if e else 0))/2;d.text((x,y),l,font=fu,fill='white',stroke_width=6,stroke_fill='black')
        if e:
            g=Image.new('RGBA',(136,128));ImageDraw.Draw(g).text((0,0),e,font=EM,embedded_color=True);im.alpha_composite(g.resize((50,47),Image.LANCZOS),(int(x+w+10),y+3))
        y+=55
    im.save(f)
ent=[];f=[]
for i,(k,a,z) in enumerate(P):
    ent+=['-framerate','24','-start_number',str(a),'-i',f'{C}/{k}/%04d.jpg'];f.append(f'[{i}:v]trim=end_frame={z-a},setpts=PTS-STARTPTS,scale={W}:{H}:flags=lanczos,setsar=1,format=yuv420p[p{i}]')
N=len(P);f.append(''.join(f'[p{i}]' for i in range(N))+f'concat=n={N}:v=1:a=0[o]');cur='[o]'
for j,(s,b,z) in enumerate(T):
    p=f'{X}/t{j}.png';texto(s,p);ent+=['-i',p];f.append(f"{cur}[{N+j}:v]overlay=0:0:enable='gte(t,{b-.001})*lt(t,{z-.001})'[x{j}]");cur=f'[x{j}]'
ent+=['-i',M];d=t[-1];f.append(f"[{N+len(T)}:a]atrim={OFF}:{OFF+d},asetpts=PTS-STARTPTS,afade=t=in:d=0.08,afade=t=out:st={d-.35}:d=0.35,loudnorm=I=-15:TP=-1.5,aresample=48000[s]")
subprocess.run(['ffmpeg','-v','error','-y',*ent,'-filter_complex',';'.join(f),'-map',cur,'-map','[s]','-r','24','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t',str(d),O],check=True);print([round(x,2) for x in t],'golpe',round(GOLPE,2))
