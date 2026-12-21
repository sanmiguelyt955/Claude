import subprocess, sys, json, math
V=json.loads(open(sys.argv[1]).read())
LS=V.get('ls',0)
SRC,SONG,OUT,p=V['src'],V['song'],V['out'],V['beat']
sh=V['shots']  # 5 [a,b]
segs=[]  # (a,b,speed,zoom,cx,cy)
def nb(x): return max(1,math.floor(x/p+1e-6))
# 1: dolor
def ajusta(a,b):
    n=math.ceil((b-a)/p-1e-6)
    if (b-a)/(n*p)>=0.85: return (a,b,(b-a)/(n*p))
    n=nb(b-a); return (b-n*p,b,1)
a,b=sh[0]; x=ajusta(a,b); segs.append((x[0],x[1],x[2],1,.5,.5))
# 2: producto -> B normal + C punch-in
a,b=sh[1]; n=nb(b-a); L=n*p; h=math.floor(n/2)*p
segs.append((b-L,b-L+h,1,1,.5,.5)); segs.append((b-L+h,b,1,1.15,V.get('pcx',.5),V.get('pcy',.6)))
# 3: bebé con cámara lenta en medio (1.08 s a 0.6x => +0.72)
a,b=sh[2]; n=nb((b-a)+0.72); L=n*p-0.72; s0=a; m1=a+min(1.0,(L-1.08)/2)
segs.append((s0,m1,1,1,.5,.5)); segs.append((m1,m1+1.08,0.6,1,.5,.5)); segs.append((m1+1.08,s0+L,1,1,.5,.5))
# 4 y 5
for i in (3,4):
    a,b=sh[i]; x=ajusta(a,b); segs.append((x[0],x[1],x[2],1,.5,.5))
f=[];t=0;bounds=[]
for i,(a,b,sp,z,cx,cy) in enumerate(segs):
    W,H=720,1280; cw,ch=W/z,H/z; x=min(max(cx*W-cw/2,0),W-cw); y=min(max(cy*H-ch/2,0),H-ch)
    f.append(f"[0:v]trim={a:.4f}:{b:.4f},setpts=(PTS-STARTPTS)/{sp},crop={cw:.2f}:{ch:.2f}:{x:.2f}:{y:.2f},scale=720:1280:flags=lanczos,setsar=1,fps=30[v{i}]")
    d=(b-a)/sp; bounds.append(t); t+=d
T=min(t,15.0)
f.append(''.join(f'[v{i}]' for i in range(len(segs)))+f"concat=n={len(segs)}:v=1:a=0[vc]")
# cortes de plano (en salida): inicio de plano 1..5
P=[bounds[0],bounds[1],bounds[3],bounds[6],bounds[7],T]
v='[vc]'
for j,tx in enumerate(V['textos']):
    tf=f"{V['tmp']}_txt{j}.txt"; open(tf,'w').write(tx)
    f.append(f"{v}drawtext=fontfile=/home/user/Claude/firmo/fuentes/SistemaInterDisplay-ExtraBold.otf:textfile={tf}:text_align=C:fontsize=44:fontcolor=white:borderw=5:bordercolor=black:line_spacing={LS}:x=(w-text_w)/2:y=h*0.12:enable='between(t,{P[j]:.3f},{P[j+1]-0.001:.3f})'[t{j}]")
    v=f'[t{j}]'
off=V['drop']-P[2]
f.append(f"[1:a]atrim={off:.3f}:{off+T:.3f},asetpts=PTS-STARTPTS,volume='if(lt(t,{P[1]:.3f}),0.45,1)':eval=frame,afade=t=out:st={T-0.9:.3f}:d=0.9,loudnorm=I=-14:TP=-1.5:LRA=11[a]")
subprocess.run(['ffmpeg','-v','error','-y','-i',SRC,'-i',SONG,'-filter_complex',';'.join(f),'-map',v,'-map','[a]','-c:v','libx264','-crf','17','-preset','slow','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-t',f'{T:.3f}','-movflags','+faststart',OUT],check=True)
print(OUT.split('/')[-1],'dur',round(T,2),'planos',[round(x,2) for x in P],'offset',round(off,2))
