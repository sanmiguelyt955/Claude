"""python3 montar.py <dir canciones> <dir salida>"""
import subprocess,sys
from PIL import Image,ImageDraw,ImageFont
M,O=sys.argv[1:3];W,H,F=1080,1920,24
EM=ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf',109)
FU=ImageFont.truetype('/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf',60)
def texto(t,f):
    im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im);y=168
    for l in t.split('\n'):
        e=l[-1] if ord(l[-1])>0x2600 else '';l=l[:-1].rstrip() if e else l
        w=d.textlength(l,font=FU);x=540-(w+(78 if e else 0))/2
        d.text((x,y),l,font=FU,fill='white',stroke_width=8,stroke_fill='black')
        if e:
            g=Image.new('RGBA',(136,128));ImageDraw.Draw(g).text((0,0),e,font=EM,embedded_color=True);im.alpha_composite(g.resize((66,62),Image.LANCZOS),(int(x+w+12),y+6))
        y+=70
    im.save(f)
V={'v3':('3 - Food truck line - Nitorelo',[('a',0,2,1),('a',2,4,1.15),('b',.3,4,1),('c',0,1.2,1),('c',1.2,2.3,1.15)],
         [(0,4,"The line isn't moving\nand there's no bench 😩"),(4,7.7,"She brought her own"),(7.7,10,"For your mom?\nLink in bio")]),
   'v5':('5 - Mom says shes heading home - Nitorelo',[('a',0,2,1),('a',2,4,1.12),('b',.3,3.5,1),('c',0,1.8,1),('c',1.8,3.5,1.12)],
         [(0,4,"When Mom says\n\"I'm heading home\" 🥺"),(4,7.2,"Wait, Mom…"),(7.2,10.7,"Would you give her one?\nLink in bio")])}
for v,(n,plan,tx) in V.items():
    ent=[];f=[];N=len(plan)
    for i,(k,a,z,zm) in enumerate(plan):
        ent+=['-i',f'{v}{k}.mp4']
        c='' if zm==1 else f",crop={int(W/zm)//2*2}:{int(H/zm)//2*2}:(iw-ow)/2:(ih-oh)*0.35,scale={W}:{H}"
        f.append(f"[{i}:v]scale={W}:{H}:flags=lanczos,fps={F},trim={a}:{z},setpts=PTS-STARTPTS{c},setsar=1[p{i}];[{i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={a}:{z},asetpts=PTS-STARTPTS[a{i}]")
    f.append(''.join(f'[p{i}][a{i}]' for i in range(N))+f'concat=n={N}:v=1:a=1[o][amb]')
    cur='[o]'
    for j,(i0,i1,t) in enumerate(tx):
        p=f'{O}/{v}_t{j}.png';texto(t,p);ent+=['-i',p]
        f.append(f"{cur}[{N+j}:v]overlay=0:0:enable='gte(t,{i0})*lt(t,{i1})'[x{j}]");cur=f'[x{j}]'
    ent+=['-i',f'{M}/{v}.wav'];m=N+len(tx);dur=sum(z-a for _,a,z,_ in plan)
    f+=[f'[{m}:a]silenceremove=start_periods=1:start_threshold=-35dB,aresample=48000,aformat=channel_layouts=stereo,atrim=0:{dur},afade=t=out:st={dur-.4}:d=0.4[mu]','[amb]volume=-10dB[am]','[am][mu]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5,aresample=48000[au]']
    sal=f'{n}.mp4'
    subprocess.run(['ffmpeg','-v','error','-y',*ent,'-filter_complex',';'.join(f),'-map',cur,'-map','[au]','-t',f'{dur:.2f}','-c:v','libx264','-crf','21','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',sal],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',sal,'-vf','fps=1,scale=200:-1,tile=11x1','-frames:v','1',f'{O}/{v}_h.jpg'],check=True)
    print(sal,dur)
