from api import *
from concurrent.futures import ThreadPoolExecutor
R='/home/user/Claude/entregas/baston-taburete/referencias/'
refs=[subir(R+'mockup-abierto.png'),subir(R+'hoja-planos.png')]
HEAD="Real people, real place, filmed by a relative holding a phone, smooth steady handheld camera that slowly moves closer, no shake. @Image1 is the first frame: same people, clothes, faces and place. @Image2 and @Image3 show the product: a cane with black T handle, black fabric seat and exactly three silver tubes; never four legs. "
END=" Nobody leans their weight on the handle. Nobody looks at the camera. Natural phone footage, flat colors, slight grain. Real ambient sound only, no speech, no music, no captions."
C={
'v3a':"ACTION: 0-1s the grandmother shifts her weight from foot to foot and sighs, looking at the long line; 1-2.5s the daughter rubs her shoulder and looks ahead; 2.5-4s the line does not move, the grandmother shakes her head and lifts the closed cane a little.",
'v3b':"ACTION: the open stool already stands on three legs. 0-1.5s the grandmother steps in front of it and turns, holding the seat edge with one hand; 1.5-3s she sits down slowly using her legs, the handle stays in front between her knees; 3-4s she settles and lets out a relieved breath and smiles. The woman behind turns to look.",
'v3c':"ACTION: the seated grandmother takes a bite of the hot dog and smiles widely; the daughter points at the stool, impressed; the grandmother pats the seat proudly. She stays seated; the stool stays still.",
'v5a':"ACTION: the grandmother, handbag on shoulder, gives a small goodbye wave and takes half a step to leave; the daughter's face drops and she shakes her head; the girl looks up sadly and takes a step toward her grandmother.",
'v5b':"ACTION: in one quick confident movement the grandmother pulls the seat open with both hands until the three legs spread, then sets the tips on the grass at once, the handle upright in front. The girl's mouth opens in surprise and the daughter smiles. The cane stays exactly three tubes.",
'v5c':"ACTION: seated, the grandmother and granddaughter hold both hands and sway side to side, dancing and laughing; the daughter lifts the handbag and laughs. The grandmother stays seated, the stool stays still.",
}
def una(k):
    f=k+'.mp4'
    if os.path.exists(f) or os.path.exists(k+'.task'):return
    pr=HEAD+C[k]+END
    t=usar('crear_video',{"prompt":pr,"model":"muse-video-2-ext","modo":"mixto","image_urls":[subir(k+'.png')]+refs,"duration":4,"size":"9:16","confirmo_gasto":True})
    open(k+'.prompt.txt','w').write(pr)
    m=re.search(r'task_[A-Z0-9]{10,}',t)
    if not m:print(f,t[:500],flush=True);return
    open(k+'.task','w').write(m.group(0))
    print(f,esperar(m.group(0),f,1500),flush=True)
with ThreadPoolExecutor(6) as e:list(e.map(una,C))
