"""Textos y cancion, sin recortes. Uso: python3 montar.py <toma.mp4> <temporal> <salida.mp4> <cancion.mp3> <c1,c2,c3> <texto|persona|fondo>
c1-c3 = cortes reales. El golpe de la cancion (14,45 s) cae en c3. ALT=y1,y2,y3,y4,y5 mueve cada texto."""
import subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
V,T,OUT,MUS,C,K=sys.argv[1:7];c1,c2,c3=map(float,C.split(','));W,H,TAM=1080,1920,66;GOLPE=14.45
TOT=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',V],capture_output=True,text=True).stdout)
GAN={'texto':("¿Tu mamá ya no va porque\nno hay dónde sentarse?","🥺"),'persona':("Si tu papá se sienta\ndonde puede, mira esto","😬"),'fondo':("Si tu mamá se sienta\ndonde puede, mira esto","😬")}[K]
AL=[int(v) for v in os.environ.get('ALT','170,170,170,170,170').split(',')];p=TOT-2.4
T1=float(os.environ.get("T1",c1))  # hasta cuando dura el primer texto
TXT=[(*GAN,0,T1),("Regálale un bastón\nque lleva su asiento","",T1,c2),("Lo abre y se sienta\ndonde quiera","",c2,c3),("Y no se pierde\nni un baile","🥹",c3,p),("Más info en\nmi perfil","🔗",p,TOT)]
fu=ImageFont.truetype("/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf",TAM);em=ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf",109)
f=[f"[0:v]scale={W}:{H}:flags=lanczos,setsar=1[o]"];c="[o]"
for k,(tx,e,a,b) in enumerate(TXT):
    im=Image.new("RGBA",(W,H));d=ImageDraw.Draw(im);y=AL[k];L=tx.split("\n")
    for j,l in enumerate(L):
        w=d.textlength(l,font=fu);u=e and j==len(L)-1;x=(W-w-(86 if u else 0))/2
        d.text((x,y),l,font=fu,fill="white",stroke_width=8,stroke_fill="black")
        if u:
            g=Image.new("RGBA",(136,128));ImageDraw.Draw(g).text((0,0),e,font=em,embedded_color=True);im.alpha_composite(g.resize((72,68),Image.LANCZOS),(int(x+w+14),y+6))
        y+=82
    im.save(f"{T}/{K}{k}.png");f.append(f"{c}[{k+1}:v]overlay=0:0:enable='gte(t,{a-.001})*lt(t,{b-.001})'[o{k}]");c=f"[o{k}]"
n=len(TXT)+1;ini=GOLPE-c3
vol=f"if(lt(t,0.5),0.25,if(lt(t,{c1}),0.12,if(lt(t,{c2}),0.45,if(lt(t,{c3}),0.18,0.75))))"
f+=[f"[0:a]aresample=48000,volume='if(lt(t,{c3}),1.9,1.0)':eval=frame[v]",
 f"[{n}:a]atrim={ini:.3f}:{ini+TOT:.3f},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume='{vol}':eval=frame,afade=t=in:d=0.1,afade=t=out:st={TOT-.4:.3f}:d=0.4[m]",
 "[v][m]amix=inputs=2:normalize=0:duration=first,volume=-2.3dB,alimiter=limit=0.84:level=0[a]"]
C0=float(os.environ.get("GAN","0"));f[-1]=f[-1].replace("volume=-2.3dB",f"volume={-2.3+C0:.1f}dB")
cmd=["ffmpeg","-v","error","-y","-i",V]
for k in range(len(TXT)):cmd+=["-i",f"{T}/{K}{k}.png"]
subprocess.run(cmd+["-i",MUS,"-filter_complex",";".join(f),"-map",c,"-map","[a]","-t",str(TOT),"-c:v","libx264","-crf","20","-preset","veryfast","-pix_fmt","yuv420p","-c:a","aac","-b:a","192k","-movflags","+faststart",OUT],check=True)
