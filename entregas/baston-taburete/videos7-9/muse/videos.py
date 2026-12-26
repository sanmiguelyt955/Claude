from api import *
from concurrent.futures import ThreadPoolExecutor
B='/home/user/Claude/entregas/baston-taburete/';C='https://cdn.shopify.com/s/files/1/1007/0825/4014/files/'
AB=C+'nitorelo-referencia.png?v=1797994145'
P={}
t=open(B+'videos7-9-guiones.md').read();bl=re.findall(r'\*\*Prompt (\d)\.\*\* (.*)',t)
for i,(n,x) in enumerate(bl):P[('8' if i<3 else '9')+n]=x.strip()
for n,x in re.findall(r'\*\*Escena (\d)\.\*\* (.*)',open(B+'video10-guion.md').read()):P['7'+n]=x.strip()
CAND=" Photorealistic phone footage of real people with real skin, not 3D, not animation. @Image1 sets the look of people and place; @Video1 only the motion. There is only one cane handle. Nobody looks at the camera."
assert sorted(P)==['71','72','73','81','82','83','91','92','93'],sorted(P)
HP=None
def hacer(k):
    if os.path.exists(f'm{k}.mp4'):return
    imgs=[subir(f'p{k}.png')]+([AB,HP] if k[1]!='1' else [])
    a={"prompt":P[k]+CAND,"modo":"referencia","image_urls":imgs,"video_urls":[subir(f'v{k}.mp4')],"duration":4,"size":"9:16"}
    d=json.loads(usar('crear_video',a));assert d['generado'] is False and d['pedido']['duration']==4 and d['pedido']['model']=='muse-video-2-ext' and d['pedido'].get('video_urls'),str(d)[:400]
    r=usar('crear_video',{**a,"confirmo_gasto":True});m=re.search(r'task_[A-Z0-9]{10,}',r)
    if not m:print(k,r[:600],flush=True);return
    open(f'tv{k}','w').write(m.group(0));print(k,m.group(0),flush=True);print(k,esperar(m.group(0),f'm{k}.mp4',1500),flush=True)
HP=subir(B+'referencias/hoja-planos.png')
ks=sys.argv[1:]
with ThreadPoolExecutor(4) as e:list(e.map(hacer,ks))
