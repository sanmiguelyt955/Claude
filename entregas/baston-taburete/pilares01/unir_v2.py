"""Une tramos (archivo:inicio:fin) sin mover ninguna voz. Uso: unir_v2.py <salida> tramo tramo ..."""
import subprocess,sys
o,T=sys.argv[1],[x.rsplit(':',2) for x in sys.argv[2:]];c=['ffmpeg','-v','error','-y'];f=[];ac=0;cor=[]
for i,(a,b,e) in enumerate(T):
    b,e=float(b),float(e);d=e-b;c+=['-i',a]
    f.append(f"[{i}:v]trim={b}:{e},setpts=PTS-STARTPTS,fps=24,setsar=1[v{i}];[{i}:a]aresample=48000,aformat=channel_layouts=stereo,atrim={b}:{e},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st={d-.05}:d=0.05[a{i}]");ac+=d;cor.append(round(ac,3))
f.append(''.join(f"[v{i}][a{i}]" for i in range(len(T)))+f"concat=n={len(T)}:v=1:a=1[v][a]")
subprocess.run(c+['-filter_complex',';'.join(f),'-map','[v]','-map','[a]','-c:v','libx264','-crf','13','-preset','veryfast','-c:a','aac','-b:a','256k',o],check=True);print(','.join(map(str,cor[:-1])))
