import sys
from api import *
a={"prompt":open('prompt.txt').read(),"model":"muse-video-2-ext","modo":"primer_cuadro","image_urls":[subir('foto.png')],"duration":4,"size":"9:16"}
if '--si' in sys.argv:a["confirmo_gasto"]=True
t=usar('crear_video',a);print(t[:900])
m=re.search(r'task_[A-Z0-9]{10,}',t)
if m:open('clip.task','w').write(m.group(0));print(esperar(m.group(0),'clip.mp4',560))
