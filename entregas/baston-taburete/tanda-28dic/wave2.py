from api import *
from cfg import *
from esc import *
from concurrent.futures import ThreadPoolExecutor
refs=[subir(R+'producto-cerrado.png'),subir(R+'mockup-abierto.png'),subir(R+'hoja-planos.png')]
ref_b={v:subir(v+'b.png') for v in V}
def una(k):
    v,s=k;f=v+s+'.png'
    if os.path.exists(f):return
    if s=='a':
        txt=A[v][0]+(" "+CANE+CL if v=='v9' else '')+STYLE
        im=[ref_b[v]]+([] if v in('v3','v6','v7','v8') else refs)
    else:
        txt=foto_c(v,C[v][0]+' ');im=[ref_b[v]]+refs[1:]
    t=usar('crear_imagen',{"prompt":txt,"model":"gpt-image-2.6-ext","version":"sunburst","resolution":"1K","size":"9:16","image_urls":im})
    m=re.search(r'task_[A-Z0-9]{10,}',t)
    if not m:print(f,t[:300]);return
    print(f,m.group(0),esperar(m.group(0),f,500),flush=True)
with ThreadPoolExecutor(5) as e:list(e.map(una,[(v,s) for v in V for s in 'ac']))
