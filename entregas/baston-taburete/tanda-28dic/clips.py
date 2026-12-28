from api import *
from cfg import *
from esc import *
from concurrent.futures import ThreadPoolExecutor
A['v4']=(None,"ACTION, one calm movement by the son's right hand: 0-0.8s the fingers open the closed end flap of the long box. 0.8-2.8s the hand pulls out of that open end, sliding along the box axis, the closed folding cane: first the black T handle, then the silver tubes and folded black fabric. 2.8-4s the hand holds the handle still with half the cane out. The box stays on the table, the other hand holds it. The mother leans a little forward and raises her eyebrows, mouth closed. The word nitorelo stays unchanged.")
B_EXTRA={'v4':"The son watches. ",'v9':"The woman with the shopping bag turns her head to watch. "}
refs=[subir(R+'producto-cerrado.png'),subir(R+'mockup-abierto.png'),subir(R+'hoja-planos.png')]
def una(k):
    v,s=k;f=v+s+'.mp4'
    if os.path.exists(f) or os.path.exists(v+s+'.task'):return
    act={'a':A[v][1],'b':OPEN+B_EXTRA.get(v,"The companion watches the hands, face slowly showing surprise, mouth closed, feet planted. "),'c':C[v][1]}[s]
    pr=VID+act+END
    im=[subir(v+s+'.png'),refs[0] if s=='a' else refs[1],refs[2]]
    t=usar('crear_video',{"prompt":pr,"model":"muse-video-2-ext","modo":"mixto","image_urls":im,"duration":4,"size":"9:16","confirmo_gasto":True})
    open(v+s+'.prompt.txt','w').write(pr)
    m=re.search(r'task_[A-Z0-9]{10,}',t)
    if not m:print(f,t[:500],flush=True);return
    open(v+s+'.task','w').write(m.group(0))
    print(f,m.group(0),esperar(m.group(0),f,1500),flush=True)
with ThreadPoolExecutor(7) as e:list(e.map(una,[(v,s) for s in 'abc' for v in V]))
