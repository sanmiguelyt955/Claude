# Mide cada escena: cuadros, FPS, milisegundos y dBFS; saca hojas con todos los cuadros.
# Uso: python3 -I medir_escenas.py video.mp4 carpeta_de_hojas
import subprocess,sys,json,re
import numpy as np
from PIL import Image,ImageDraw
f=sys.argv[1];n=f.split('/')[-1][:-4]
P=json.loads(subprocess.run(['ffprobe','-v','error','-count_frames','-show_streams','-show_format','-of','json',f],capture_output=True,text=True).stdout)
v=[s for s in P['streams'] if s['codec_type']=='video'][0];a=[s for s in P['streams'] if s['codec_type']=='audio'][0]
num,den=map(int,v['avg_frame_rate'].split('/'));fps=num/den
W,H=144,256
raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={W}:{H}','-fps_mode','passthrough','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
F=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3)
d=np.abs(np.diff(F[:,60:].astype(int),axis=0)).mean((1,2,3))
cut=[i+1 for i in range(len(d)) if d[i]>18 and d[i]>4*np.median(d[max(0,i-8):i+9])]
sr=48000
au=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2)
db=lambda x:20*np.log10(max(float(x),1e-9))
print('##',n,v['width'],'x',v['height'],'fps %.3f'%fps,'cuadros',len(F),'dur video',v.get('duration'),'audio',a.get('duration'),a['sample_rate'],'Hz')
b=[0]+cut+[len(F)]
for k in range(len(b)-1):
  s,e=b[k]/fps,b[k+1]/fps;x=au[int(s*sr):int(e*sr)]
  print(f'escena {k+1}: cuadros {b[k]}-{b[k+1]-1} ({b[k+1]-b[k]}) | {s*1000:.0f}-{e*1000:.0f} ms = {(e-s)*1000:.0f} ms | medio {db(np.sqrt((x**2).mean())):.1f} dBFS pico {db(abs(x).max()):.1f}')
print('por segundo:',[round(db(np.sqrt((au[i*sr:(i+1)*sr]**2).mean())),1) for i in range(int(len(au)/sr))])
r=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
print('LUFS',re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1])
print('mayores saltos',[(int(i)+1,round(float(d[i]),1)) for i in np.argsort(d)[-8:][::-1]])
C,R=12,6
for q in range(0,len(F),C*R):
  im=Image.new('RGB',(C*W,R*H));D=ImageDraw.Draw(im)
  for j,fr in enumerate(F[q:q+C*R]):
    x,y=j%C*W,j//C*H;im.paste(Image.fromarray(fr),(x,y));D.rectangle([x,y,x+62,y+13],fill=0);D.text((x+2,y+1),f'{(q+j)/fps*1000:.0f} ms',fill=(255,255,0))
  im.save(f'{sys.argv[2]}/h_{n}_{q//(C*R)}.jpg',quality=80)
