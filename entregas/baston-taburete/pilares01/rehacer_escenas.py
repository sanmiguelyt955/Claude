"""Rehace solo las escenas que fallaron: reglas de workflowoe + candados propios. Uso: python3 -I rehacer_escenas.py <carpeta> [persona texto]"""
import sys,json,re,time,subprocess,os
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from generar_videos import call,R,HOM,MUJ
D=sys.argv[1]
PROD="""PRODUCT, exactly ONE cane in the whole video: do not modify, redesign or restyle it. Closed it looks like @Image3; open as a stool it looks exactly like @Image2; @Image4 is a sheet with several views of the same single object, only to learn its parts. Three slim straight tubes, all shiny silver steel along their whole length, cross at one round black joint. ONLY ONE TUBE HAS A HANDLE: the longest one, with a single black T-shaped handle at its top end. The other two tubes end at the corners of the black seat and never rise above the fabric. Three legs on the floor, each with one blue-grey rubber tip.
SIZE-LOCK: closed it is 86 cm tall, the handle reaches the hip of an adult; open it is 69 cm tall, the seat is 32 cm wide and 50 cm above the ground, at knee height, NOT bigger.
"""
CAM="""REAL CAMERA LOOK: ordinary home video from a regular phone held by a relative, everything sharp from front to back, flat natural ungraded colors, slight natural grain, realistic skin texture with pores, very slight hand sway. ZERO zoom: wide shot from 4 meters, the camera stays at the same distance from the first to the last frame, both people visible from hair to shoes with free space above their heads and below their shoes.
"""
def abrir(q):
    return """{Older} holds the closed cane upright in front of the body, in plain view, {young} one step to the side so nothing covers it. 0-0.8s: with one hand {o} holds the black T handle, with the other hand {o} takes one corner of the folded black seat. 0.8-2.2s: {o} pulls that seat corner away from the handle; the three legs spread like scissors around the joint and the black fabric stretches flat into a triangle, with a soft metallic click. The product is not modified: still one single T handle, held by the same hand; the other hand is on the black fabric. 2.2-3.2s: {o} lowers the open stool and rests its three silver legs firmly on the ground at knee height. 3.2-4s: {o} lets go of the seat, keeps one hand on the T handle and gives the stool a small push to check it is firm; it does not move. Both people look at the stool the whole time, mouths closed, nobody speaks. Real-time speed, real weight, five fingers on each hand.
""".format(**q)
FONDO="""Background small and natural, present from the first frame: plain food stands with plain labels and no readable text, plain colorful pennants, families standing and watching in place. A broken white chair made of flat white plastic lies on the ground behind.
"""
SON="""AUDIO: recorded only by the phone's built-in microphone, in the open air: distant crowd murmur, {s}. Nobody speaks. No music, no voiceover. No captions, graphics or logos.
DO NOT: second handle, tubes rising above the seat, a different cane, camera moving closer, people cut by the frame, readable signs."""
REFS=[R+'referencias/mockup-abierto.png',R+'referencias/producto-cerrado.png',R+'referencias/hoja-planos.png']
V={'persona':(4,'arranque-persona-abrir.png',"Vertical 9:16 phone video, 4 seconds, one continuous shot, no cuts. It starts exactly on @Image1 and continues it: the same two men, clothes, place, light and framing. The father is the older man with short thick white hair, light blue shirt, beige trousers and white shoes; the son is the younger man with short dark brown hair, coral red t-shirt and blue jeans.\n"+CAM+PROD+"ACTION: "+abrir(HOM)+FONDO+SON.format(s='the soft metallic click and the rubber tips touching the concrete')),
'texto':(9,'ref-texto.png',"Vertical 9:16 phone video, 9 seconds, two shots joined by one HARD CUT (a real instant cut, not a transition). @Image1 is only a reference for the two women, their clothes, the schoolyard, the morning light and the camera distance; the video does not start on it. The mother is the older woman with chin-length silver hair, light blue shirt, beige trousers and white shoes. The daughter is the younger woman with long wavy chestnut hair, coral red t-shirt, blue jeans and grey sneakers.\n"+CAM+PROD+"SHOT 1, 0-4s, both women standing, the mother on the viewer's left and the daughter on the viewer's right, both complete inside the frame: "+abrir(MUJ)+"SHOT 2, 4-9s, HARD CUT: the camera is behind them, three-quarter back view, from 4 meters. PLACEMENT-LOCK: the mother sits on the open stool, on the viewer's left; its black seat, black joint and three silver legs on the ground are entirely visible under her. The daughter stands beside her on the viewer's right, complete from hair to shoes, with free space between her and the edge of the picture. A few meters in front of them a 9-year-old girl with wavy brown hair in a plain yellow dress dances with three other children. The mother claps and keeps her eyes on the girl; the daughter watches the girl too; nobody looks at the camera. At 6.3s the girl smiles, runs to the mother at natural speed and at 7.8s hugs her around the neck from the front side, so the stool stays visible and unchanged. The video ends in the middle of the hug, still moving.\n"+FONDO+SON.format(s="the soft metallic click in shot 1, then children's steps and clapping"))}
def go(k):
    n,i,p=V[k];a={"prompt":p,"modo":"mixto","image_urls":[f'{R}pilares01/{i}']+REFS,"duration":n,"size":"9:16"}
    d=json.loads(call('crear_video',a));z=d['pedido'];assert d['generado'] is False and z['duration']==n and z['prompt']==p and z['model']=='muse-video-2-ext' and z['resolution']=='720p' and 'video_urls' not in z
    t=call('crear_video',{**a,"confirmo_gasto":True});m=re.search(r'task_[A-Z0-9]{10,}',t)
    if not m:return k+' ERROR '+t[:400]
    print(k,m[0],flush=True)
    for _ in range(80):
        time.sleep(10)
        try:x=json.loads(call('consultar_generacion',{"task_id":m[0]})).get('data',{})
        except Exception:continue
        if x.get('status')=='failed':return k+' FALLO '+json.dumps(x)[:400]
        if x.get('status')=='completed':
            u=x['result']['videos'][0]['url'];u=u[0] if isinstance(u,list) else u
            subprocess.run(['curl','-sSL','-o',f'{D}/re-{k}.mp4',u],check=True);return f"{k} ok {x.get('credits_cost')}"
    return k+' en proceso'
if __name__=='__main__':
    with ThreadPoolExecutor(2) as e:
        for r in e.map(go,sys.argv[2:] or list(V)):print(r,flush=True)
