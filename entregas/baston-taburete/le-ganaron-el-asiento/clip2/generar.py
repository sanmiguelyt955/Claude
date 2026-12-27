"""Clip 2. Sin --si solo valida (gratis). Uso: python3 generar.py <carpeta de trabajo con api.py> [--si]"""
import sys,os;sys.path.insert(0,sys.argv[1])
from api import *
A=os.path.dirname(os.path.abspath(__file__))+'/';R=A+'../../referencias/'
a={"prompt":open(A+'prompt.txt').read(),"model":"muse-video-2-ext","modo":"mixto","image_urls":[subir(p) for p in (A+'foto-v2.png',R+'mockup-abierto.png',R+'producto-cerrado.png',R+'hoja-planos.png')],"duration":4,"size":"9:16"}
if '--si' in sys.argv:a["confirmo_gasto"]=True
t=usar('crear_video',a);print(t[:900]);m=re.search(r'task_[A-Z0-9]{10,}',t)
if m:open(sys.argv[1]+'/clip.task','w').write(m.group(0));print(esperar(m.group(0),sys.argv[1]+'/clip.mp4',560))
