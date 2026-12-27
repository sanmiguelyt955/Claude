from api import *
B='/home/user/Claude/entregas/baston-taburete/';R=B+'referencias/'
t=usar('crear_imagen',{"prompt":open('foto.txt').read(),"model":"gpt-image-2.6-ext","version":"sunburst","resolution":"1K","size":"9:16","image_urls":[subir(B+'su-cancion/foto.png'),subir(R+'producto-cerrado.png'),subir(R+'hoja-planos.png')]});m=re.search(r'task_[A-Z0-9]{10,}',t)
if not m:sys.exit(t[:500])
open('foto.task','w').write(m.group(0));print(m.group(0),esperar(m.group(0),'foto.png',160))
