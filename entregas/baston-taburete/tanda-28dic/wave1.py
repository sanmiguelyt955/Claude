from api import *
from cfg import *
from concurrent.futures import ThreadPoolExecutor
refs=[subir(R+'producto-cerrado.png'),subir(R+'mockup-abierto.png'),subir(R+'hoja-planos.png')]
def una(v):
    f=v+'b.png'
    if os.path.exists(f):return
    t=usar('crear_imagen',{"prompt":foto_b(v),"model":"gpt-image-2.6-ext","version":"sunburst","resolution":"1K","size":"9:16","image_urls":refs})
    m=re.search(r'task_[A-Z0-9]{10,}',t)
    if not m:print(v,t[:300]);return
    print(v,m.group(0),esperar(m.group(0),f,500),flush=True)
with ThreadPoolExecutor(4) as e:list(e.map(una,V))
