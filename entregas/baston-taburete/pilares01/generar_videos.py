"""Videos de los pilares del 01 con Muse Video 2, 13 s. Uso: python3 -I generar_videos.py <carpeta> [texto persona fondo]"""
import json,urllib.request,re,sys,time,subprocess
from concurrent.futures import ThreadPoolExecutor
D=sys.argv[1];W='https://apimart-mcp.sanmiguelyt955.workers.dev/'
R='https://raw.githubusercontent.com/sanmiguelyt955/claude/claude/beautiful-noether-03j74j/entregas/baston-taburete/'
MUJ=dict(older='the mother',young='the daughter',Older='The mother',Young='The daughter',o='she',O='She',oh='her',yh='her',Y='She',
 cast='The mother is the older woman from @Image1, chin-length silver hair, light blue shirt, beige trousers, white shoes. The daughter is the younger woman from @Image1, long wavy chestnut hair, coral red t-shirt, blue jeans, grey sneakers.',
 l1='¡Cuidado, mamá!',l2='Esta silla sí aguanta, hija.',gp='grandmother')
HOM=dict(older='the father',young='the son',Older='The father',Young='The son',o='he',O='He',oh='his',yh='his',Y='He',
 cast='The father is the older man from @Image1, short thick white hair, thick dark eyebrows, light blue shirt, beige trousers, white shoes. The son is the younger man from @Image1, short dark brown hair, light stubble, coral red t-shirt, blue jeans, grey sneakers.',
 l1='¡Cuidado, papá!',l2='Esta silla sí aguanta, hijo.',gp='grandfather')
DIA='the same school festival in the open schoolyard of @Image1, in soft morning daylight'
NOC='the same neighborhood fair at night of @Image1, lit by warm string bulbs, with the lit ferris wheel far away'
V={'texto':(MUJ,DIA),'persona':(HOM,DIA),'fondo':(MUJ,NOC)}
T="""Vertical 9:16 phone video, 13 seconds, four shots joined by three hard cuts, all at {lugar}. It starts exactly on @Image1. Ordinary home video recorded by a relative: very slight hand shake, mild sharpening, flat HDR, slight noise.
Framing of EVERY shot: wide static shot from 4 meters, both people visible from head to shoes, the camera does not move closer and does not zoom. All heads stay below the top quarter of the picture; all shoes and the cane tips stay above the bottom edge.
People, identical in all shots: {cast} Nobody ever looks at the camera.
Product: exactly one cane in the whole video, clearly visible in every shot. Closed, it looks like @Image3. Open as a stool, it looks exactly like @Image2. @Image4 is a product sheet: several views of the same single object, only to learn its parts and colors. Three straight rigid tubes cross at one round black joint, and all three tubes are shiny silver steel along their whole length; the longest one carries the black T-shaped handle at its top end. Count the legs on the floor: exactly three silver legs, each with one blue-grey rubber tip, no black leg. The seat is a flat black fabric triangle at knee height.
Shot 1, 0-2.6s: {older} lets {oh} weight down on the white plastic chair. At 0.5s one front leg of the chair snaps with a loud crack. Real-time speed and real gravity, no slow motion: {o} loses balance and drops in a third of a second, arms fly out, {oh} body bounces slightly as {o} lands seated on the ground, plastic pieces skid away. {O} is surprised and unhurt, {oh} head touches nothing. From 0.6s to 1.4s, while {o} is still falling and before anyone touches {oh}, only {young} in the coral t-shirt speaks, shouting: "{l1}" {Young} lunges forward with one arm out, the closed cane still in the other hand. People in the background turn their heads to look at {older}.
Shot 2, 2.6-6s, hard cut: {older} is standing again, calm, the broken white chair on the ground behind. {Young} stands one step to the side so nothing covers the cane. {Older} holds the cane upright in the middle of the picture, pulls the two folded tubes apart with both hands, the three legs spread and the black fabric stretches flat into the triangular seat; {o} sets the three tips firmly on the floor. One continuous movement at natural speed. Both look down at the cane. Nobody speaks, both mouths stay closed.
Shot 3, 6-8.6s, hard cut: {older} sits on the open stool with full weight, feet flat, the whole stool and its three silver legs clearly visible. The handle tube rises in front, between {oh} knees, and both hands rest on the T-shaped handle. There is no other cane anywhere. {Young} stands beside, complete from head to shoes. {Older} looks at {young}. Only {older} in the light blue shirt speaks. {O} alone says, amused and proud: "{l2}" {Young} only listens, looks at {older} and laughs silently with closed lips.
Shot 4, 8.6-13s, hard cut: the camera stands behind {older}, three-quarter back view from 4 meters, low enough to show the entire stool, its black seat and its three silver legs under {older}. A few meters in front, a 9-year-old girl with wavy brown hair in a plain yellow dress dances with three other children. {Older} claps, keeps {oh} eyes on the girl the whole time and does not turn toward the camera. {Young} stands beside, also seen from behind and complete from head to shoes, looking at the girl. Everyone in the background watches the dance. The girl sees her {gp}, smiles, runs to {older} at natural speed and hugs {oh} neck, from the side so the stool stays visible. The video ends in the middle of the hug, still moving. No words in this shot.
Background small and slightly out of focus, present from the first frame of each shot, nothing appears or disappears: a corn cart, a churros stand, one woman with a red hand fan, plain stands with no signs. Varied Latin American families with different skin tones and hair.
Both lines are in neutral Latin American Spanish, clear and warm, like dubbed movies. Exactly two spoken lines, each said just once, in order.
Sound: low even crowd murmur, the loud plastic crack and the thud, a soft metallic click when the cane opens, then children's steps and clapping. No music, no voiceover. No captions, graphics, letters or logos."""
def call(n,a):
    r=urllib.request.Request(W,json.dumps({"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":n,"arguments":a}}).encode(),{'Content-Type':'application/json','User-Agent':'curl/8'})
    return json.load(urllib.request.urlopen(r,timeout=50))['result']['content'][0]['text']
def go(k):
    q,l=V[k];p=T.format(lugar=l,**q)
    a={"prompt":p,"modo":"mixto","image_urls":[f'{R}pilares01/foto-{k}.png',R+'referencias/mockup-abierto.png',R+'referencias/producto-cerrado.png',R+'referencias/hoja-planos.png'],"duration":13,"size":"9:16"}
    d=json.loads(call('crear_video',a));z=d['pedido']
    assert d['generado'] is False and z['duration']==13 and z['prompt']==p and z['model']=='muse-video-2-ext' and z['resolution']=='720p' and 'video_urls' not in z
    t=call('crear_video',{**a,"confirmo_gasto":True});m=re.search(r'task_[A-Z0-9]{10,}',t)
    if not m:return k+' ERROR '+t[:400]
    open(f'{D}/tarea-{k}','w').write(m[0]);print(k,m[0],flush=True)
    for _ in range(80):
        time.sleep(12)
        try:x=json.loads(call('consultar_generacion',{"task_id":m[0]})).get('data',{})
        except Exception:continue
        if x.get('status')=='failed':return k+' FALLO '+json.dumps(x)[:400]
        if x.get('status')=='completed':
            u=x['result']['videos'][0]['url'];u=u[0] if isinstance(u,list) else u
            subprocess.run(['curl','-sSL','-o',f'{D}/toma-{k}.mp4',u],check=True);return f"{k} ok {x.get('credits_cost')}"
    return k+' en proceso'
if __name__=='__main__':
    with ThreadPoolExecutor(3) as e:
        for r in e.map(go,sys.argv[2:] or list(V)):print(r,flush=True)
