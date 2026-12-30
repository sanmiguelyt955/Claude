"""Uso: python3 montar.py <dir clips> <dir canciones> <dir salida> [v3 ...]"""
import subprocess,sys,json,os
from PIL import Image,ImageDraw,ImageFont
C,M,O=sys.argv[1:4];solo=sys.argv[4:];W,H,F=1080,1920,24
beats=json.load(open(f'{M}/beats.json'))
# (clip, desde, hasta, zoom, centro x)
def par(k,a,m,b,z=1.16,cx=.5): return [(k,a,m,1,.5),(k,m,b,z,cx)]
V={
'v3':('La idea contra el producto',12,par('a',0,1.7,3.3)+[('b',.4,3.95,1,.5)]+par('c',.2,2.2,4.0),
      ["La idea: llevarle\nuna silla 🙄","Vs…","Su bastón\nes su asiento","¿Para tu mamá?\nComenta ASIENTO"]),
'v4':('La caja',9,[('a',0,1.75,1,.5),('a',2.7,3.95,1.08,.62)]+[('b',.4,3.6,1,.5)]+par('c',0,2.0,4.0),
      ["¿Qué le regalas a quien\ndice que no necesita nada?","Espera… 😳\nse abre","Y ya no busca\ndónde sentarse","¿Se lo regalas?\nComenta ASIENTO"]),
'v5':('El regalo envuelto',19,par('a',.3,1.9,3.4)+[('b',.6,3.8,1,.5)]+par('c',.2,2.2,4.0),
      ["Your mom will laugh\nat this gift 😅","Until she\nopens it","Sitting in the\nCostco line 😌","Would you give her one?\nLink in bio"]),
'v6':('Mejor vamonos',18,par('a',.3,1.9,3.5)+[('b',.6,3.9,1,.5)]+par('c',.3,2.2,4.0),
      ["«Mejor vámonos»\n¿Te lo ha dicho tu papá?","Pero hoy trae\nalgo distinto","Se quedó a ver\nel desfile 🎺","¿Para tu papá?\nComenta ASIENTO"]),
'v7':('Dia 1 de viaje',9,par('a',0,1.6,3.2)+[('b',.6,3.8,1,.5)]+par('c',.2,2.0,4.0),
      ["Día 1 de viaje y ya\nquiere volver al hotel","Su bastón\nse abre…","…y es su asiento","¿Antes de viajar?\nComenta ASIENTO"]),
'v8':('El perro que huele todo',6,par('a',0,1.7,3.4)+[('b',.5,3.95,1,.5)]+par('c',.3,2.1,4.0),
      ["Si tu perro\nhuele TODO 🐶","Tu papá trae\nsu asiento","Que huela lo\nque quiera","¿Para tu papá?\nComenta ASIENTO"]),
'v9':('El autobus no llega',6,par('a',.3,1.9,3.6)+[('b',.7,3.9,1,.5)]+[('c',0,2.2,1,.5),('c',2.2,4.0,1,.5)],
      ["El autobús no llega\ny no hay banca 😩","Ella trae\nla suya","La cara de\nla señora 👀","¿Para tu mamá?\nComenta ASIENTO"]),
}
EM=ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf',109)
def texto(t,f):
    im=Image.new('RGBA',(W,H));d=ImageDraw.Draw(im);tam=60
    fu=ImageFont.truetype('/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf',tam);y=168
    for l in t.split('\n'):
        e=l[-1] if ord(l[-1])>0x2600 else '';l=l[:-1].rstrip() if e else l
        w=d.textlength(l,font=fu);x=540-(w+(78 if e else 0))/2
        d.text((x,y),l,font=fu,fill='white',stroke_width=8,stroke_fill='black')
        if e:
            g=Image.new('RGBA',(136,128));ImageDraw.Draw(g).text((0,0),e,font=EM,embedded_color=True);im.alpha_composite(g.resize((66,62),Image.LANCZOS),(int(x+w+12),y+6))
        y+=70
    im.save(f)
def ff(*a): subprocess.run(['ffmpeg','-v','error','-y',*a],check=True)
for v,(nombre,ini,plan,tx) in V.items():
    if solo and v not in solo: continue
    b=beats[v]['beats'];off=min(b,key=lambda x:abs(x-ini));rel=[x-off for x in b if x>=off]
    # cada corte cae en el golpe mas cercano
    corte=[0.0];acum=0
    for k,a,z,_,_ in plan:
        acum+=z-a;g=min(rel,key=lambda x:abs(x-acum)) if rel else acum
        corte.append(g if abs(g-acum)<.25 else acum)
    n=[];ent=[];f=[];aud=[]
    for i,(k,a,z,zm,cx) in enumerate(plan):
        fr=round(corte[i+1]*F)-round(corte[i]*F);fr=min(fr,96-round(a*F));n.append(fr)
        ent+=['-i',f'{C}/{v}{k}.mp4']
        crop='' if zm==1 else f",crop={int(W/zm)//2*2}:{int(H/zm)//2*2}:{int((W-W/zm)*cx)}:{int((H-H/zm)*(.62 if k=='c' else .3))},scale={W}:{H}:flags=lanczos"
        f.append(f"[{i}:v]scale={W}:{H}:flags=lanczos,fps={F},trim=start_frame={round(a*F)}:end_frame={round(a*F)+fr},setpts=PTS-STARTPTS{crop},setsar=1[p{i}]")
        aud.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={a}:{a+fr/F:.4f},asetpts=PTS-STARTPTS,apad=whole_dur={fr/F:.4f},atrim=0:{fr/F:.4f}[a{i}]")
    s=[sum(n[:i])/F for i in range(len(n)+1)];dur=s[-1];caida=s[3];N=len(plan)
    f+=aud+[''.join(f'[p{i}]' for i in range(N))+f'concat=n={N}:v=1:a=0[o]',''.join(f'[a{i}]' for i in range(N))+f'concat=n={N}:v=0:a=1[amb]']
    tramos=[(0,s[2]),(s[2],s[3]),(s[3],s[4]),(s[4],dur)];cur='[o]'
    for j,(t,(i0,i1)) in enumerate(zip(tx,tramos)):
        p=f'{O}/{v}_t{j}.png';texto(t,p);ent+=['-i',p]
        f.append(f"{cur}[{N+j}:v]overlay=0:0:enable='gte(t,{i0-.001:.4f})*lt(t,{i1-.001:.4f})'[x{j}]");cur=f'[x{j}]'
    MUSX='/tmp/claude-0/s/880925495918/scratchpad/t3/mus/v.wav';off=27.03-caida
    print('caida',caida,'off',off)
    ent+=['-i',MUSX];m=N+len(tx)
    f+=[f'[{m}:a]aresample=48000,aformat=channel_layouts=stereo,asplit[m1][m2]',
        f'[m1]atrim={off:.3f}:{off+caida:.3f},asetpts=PTS-STARTPTS,lowpass=f=1100,volume=-7dB,afade=t=in:d=0.1[q1]',
        f'[m2]atrim={off+caida:.3f}:{off+dur:.3f},asetpts=PTS-STARTPTS,volume=0dB,afade=t=out:st={dur-caida-.35:.3f}:d=0.35[q2]',
        '[q1][q2]concat=n=2:v=0:a=1[mu]','[amb]volume=-8dB[am]','[am][mu]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000[au]']
    sal=f'{O}/{nombre} - Nitorelo.mp4'
    ff(*ent,'-filter_complex',';'.join(f),'-map',cur,'-map','[au]','-t',f'{dur:.4f}','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',sal)
    ff('-i',sal,'-vf',f"select='"+'+'.join(f'eq(n,{int((s[i]+s[i+1])/2*F)})' for i in range(N))+f"',scale=270:-1,tile={N}x1",'-fps_mode','vfr','-frames:v','1',f'{O}/{v}_h.jpg')
    print(v,nombre,round(dur,2),'cortes',[round(x,2) for x in s])
