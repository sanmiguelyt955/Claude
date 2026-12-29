"""Uso: python3 montar.py <carpeta con 301..311> <cancion.wav> <salida.mp4> <temporal>"""
import subprocess,sys
from PIL import Image,ImageDraw,ImageFont
C,M,O,X=sys.argv[1:5];W,H,F=720,1280,24;OFF=45.75
P=[(301,2.3),(302,3.5),(303,4.5),(304,5.4),(305,6.7),(306,7.8),(307,9.5),(308,10.7),(309,11.9),(310,12.7),(311,14.2)]
T=[("Mi papá: «Ni que estuviera\nviejo para usar bastón» 🙄",0,5.4),("También mi papá 😎",5.4,11.9),("¿Para el tuyo?\n👉 Enlace en el perfil",11.9,99)]
EM=ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf',109);fu=ImageFont.truetype('/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf',44)
def emo(e):
    g=Image.new('RGBA',(136,128));ImageDraw.Draw(g).text((0,0),e,font=EM,embedded_color=True);g=g.resize((48,45),Image.LANCZOS);from PIL import ImageFilter;o=Image.new('RGBA',(60,57));o.paste(g,(6,6));m=o.split()[3].filter(ImageFilter.MaxFilter(9));s=Image.new('RGBA',o.size,'black');s.putalpha(m);s.alpha_composite(o);return s
def texto(t,f):
    im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im);y=122
    for l in t.split('\n'):
        tr=[];b=''
        for ch in l:
            if ord(ch)>0x2600:
                if b:tr.append(b);b=''
                tr.append(('e',ch))
            else:b+=ch
        if b:tr.append(b)
        w=sum(58 if isinstance(k,tuple) else d.textlength(k,font=fu) for k in tr);x=(W-w)/2
        for k in tr:
            if isinstance(k,tuple):im.alpha_composite(emo(k[1]),(int(x-2),y-1));x+=58
            else:d.text((x,y),k,font=fu,fill='white',stroke_width=6,stroke_fill='black');x+=d.textlength(k,font=fu)
        y+=53
    im.save(f)
ent=[];f=[];a=0
for i,(k,z) in enumerate(P):
    n=round(z*F)-round(a*F);a=z;ent+=['-framerate','24','-i',f'{C}/{k}/%04d.jpg']
    f.append(f'[{i}:v]trim=end_frame={n},setpts=PTS-STARTPTS,scale={W}:{H}:flags=lanczos,setsar=1,format=yuv420p[p{i}]')
N=len(P);f.append(''.join(f'[p{i}]' for i in range(N))+f'concat=n={N}:v=1:a=0[o]');cur='[o]'
for j,(t,b,z) in enumerate(T):
    p=f'{X}/t{j}.png';texto(t,p);ent+=['-i',p];f.append(f"{cur}[{N+j}:v]overlay=0:0:enable='gte(t,{b-.001})*lt(t,{z-.001})'[x{j}]");cur=f'[x{j}]'
ent+=['-i',M];d=P[-1][1]
f.append(f"[{N+len(T)}:a]atrim={OFF}:{OFF+d},asetpts=PTS-STARTPTS,volume='if(lt(t,5.3),0.6,1.0)':eval=frame,afade=t=in:d=0.08,afade=t=out:st={d-.35}:d=0.35,loudnorm=I=-15:TP=-1.5,aresample=48000[s]")
subprocess.run(['ffmpeg','-v','error','-y',*ent,'-filter_complex',';'.join(f),'-map',cur,'-map','[s]','-r','24','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t',str(d),O],check=True)
