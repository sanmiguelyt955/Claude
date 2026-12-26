from api import *
from P import P
from concurrent.futures import ThreadPoolExecutor
G='../g79/';B='/home/user/Claude/entregas/baston-taburete/'
AB='https://cdn.shopify.com/s/files/1/1007/0825/4014/files/nitorelo-referencia.png?v=1797994145'
HP=subir(B+'referencias/hoja-planos.png')
def prompt(k):
    a=P[k].split('light. @Video1') if 'light. @Video1' in P[k] else None
    # solo la accion: desde quien esta en escena
    i=min(x for x in [P[k].find(s) for s in ('The 72-year-old woman','A 75-year-old man','The same man','A 48-year-old man','The mother stands')] if x>=0)
    prod=k[1]!='1'
    return ("Vertical 9:16 phone video, 4 seconds, one continuous shot, no cuts. Real people, real place, filmed by a relative with a phone. It starts exactly on @Image1 and continues it: the same people, clothes, objects, place, light and framing.\n"
     "HOW TO USE THE REFERENCES. @Video1 is a rough 3D rehearsal: take from it ONLY the timing and body movements, second by second. Do NOT copy its look: no 3D figures, no smooth plastic faces, no flat colors, not its background. @Image1 is the look: the real people, their skin and hair, clothes, place, light and phone picture quality."
     +(" @Image2 is the exact product open as a stool and @Image3 is its product sheet: three silver steel legs, one black ring joint, black triangular fabric seat, one single black handle. It stays exactly the same in every frame." if prod else "")+
     "\nCAMERA: the phone rests still, completely steady, no zoom, no cinematic move. Everyday phone look: flat natural colors, mild sharpening, faint noise, light compression.\n"
     "ACTION, real-time speed: "+P[k][i:].split(' Sound:')[0]+
     "\nNobody looks at the camera. Nobody speaks, mouths closed. The ground stays exactly the same, nothing appears or disappears.\n"
     "AUDIO: only the phone microphone: "+P[k].split('Sound:')[1].split('No speech')[0].strip()+" No music, no voiceover. No captions, graphics or logos.")
def hacer(k):
    if os.path.exists(f'm{k}.mp4'):return
    a={"prompt":prompt(k),"modo":"referencia","image_urls":[subir(f'foto{k}.png')]+([AB,HP] if k[1]!='1' else []),"video_urls":[subir(G+f'v{k}.mp4')],"duration":4,"size":"9:16"}
    d=json.loads(usar('crear_video',a));assert d['generado'] is False and d['pedido']['duration']==4 and d['pedido']['model']=='muse-video-2-ext' and d['pedido'].get('video_urls'),str(d)[:400]
    r=usar('crear_video',{**a,"confirmo_gasto":True});m=re.search(r'task_[A-Z0-9]{10,}',r)
    if not m:print(k,r[:600],flush=True);return
    open(f'tv{k}','w').write(m.group(0));print(k,m.group(0),flush=True);print(k,esperar(m.group(0),f'm{k}.mp4',1500),flush=True)
ks=sys.argv[1:]
with ThreadPoolExecutor(5) as e:list(e.map(hacer,ks))
