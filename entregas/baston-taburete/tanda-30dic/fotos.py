from api import *
from concurrent.futures import ThreadPoolExecutor
import sys
R='/home/user/Claude/entregas/baston-taburete/referencias/'
refs=[subir(R+'producto-cerrado.png'),subir(R+'mockup-abierto.png'),subir(R+'hoja-planos.png')]
STYLE=" Candid smartphone photo taken by a relative, vertical 9:16, real skin with pores, wrinkled clothes, flat daylight, slight grain. Upper quarter of the frame is calm background, heads inside the frame. No text, no logos, no captions. The cane is exactly the one in the reference images: black T handle, black folded fabric seat, exactly three silver tubes."
V={
'v3':"a 68-year-old Latina grandmother in the United States, medium brown skin, short salt-and-pepper curly hair, coral blouse, grey knit vest, beige trousers, black sneakers; her 41-year-old daughter, black shoulder-length hair, white t-shirt, blue jeans. Place: American suburban parking lot food truck line, six adults waiting, a small US flag on the truck, no chairs or benches anywhere.",
'v5':"a 72-year-old grandmother in the United States, fair olive skin, white short layered hair, plump, burgundy cardigan over cream blouse, black trousers, brown loafers; her 44-year-old daughter, chestnut wavy hair, mustard sweater, dark jeans; a 7-year-old granddaughter in a blue t-shirt and denim shorts. Place: American backyard family cookout, white wooden fence, grill, a small US flag on the fence, picnic table already full.",
}
A={'v3':"The grandmother waits in the long line, shifting her weight, holding the CLOSED folded cane as a walking stick, looking tired. The daughter beside her.",
'v5':"The grandmother, a brown handbag on her shoulder, is saying goodbye and leaving early, holding the CLOSED folded cane as a walking stick; the daughter faces her, sad. The granddaughter looks up."}
B={'v3':"Same people and place. The grandmother, standing upright, holds the cane HALF OPEN at waist height with both hands, the three silver tubes just beginning to cross and spread. The woman behind watches curiously.",
'v5':"Same people and place. The grandmother, standing upright, handbag still on shoulder, holds the cane HALF OPEN at waist height with both hands, the three silver tubes just beginning to cross and spread. Daughter and granddaughter watch."}
C={'v3':"Same people and place. The grandmother sits comfortably on the open tripod stool cane, handle in front between her knees, holding a hot dog; the daughter beside her; the woman behind points at the stool.",
'v5':"Same people and place. The grandmother sits on the open tripod stool cane, handle in front between her knees, her handbag now in the daughter's hand; the granddaughter holds the grandmother's two hands, laughing, ready to sway."}
def foto(k):
    v,s=k;f=v+s+'.png'
    if os.path.exists(f):return
    base=[] if s=='a' else [subir(v+'a.png')]
    pr=("" if s=='a' else "@Image1 shows the same people, clothes and place: keep them identical. ")+{'a':A,'b':B,'c':C}[s][v]+" People: "+V[v]+STYLE
    t=usar('crear_imagen',{"prompt":pr,"model":"gpt-image-2.6-ext","version":"sunburst","resolution":"1K","size":"9:16","image_urls":base+refs})
    m=re.search(r'task_[A-Z0-9]{10,}',t)
    if not m:print(f,t[:400]);return
    print(f,esperar(m.group(0),f,500),flush=True)
with ThreadPoolExecutor(4) as e:list(e.map(foto,[(v,s) for s in sys.argv[1:] for v in V]))
