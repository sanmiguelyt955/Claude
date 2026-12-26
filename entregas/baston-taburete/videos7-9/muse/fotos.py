from api import *
from concurrent.futures import ThreadPoolExecutor
C='https://cdn.shopify.com/s/files/1/1007/0825/4014/files/';AB=C+'nitorelo-referencia.png?v=1797994145';CE=C+'nitorelo-referencia-cerrado.png?v=1797995331'
base=("Image 1 is a rough 3D layout. Turn it into a real candid photo taken on a phone: keep exactly the same camera angle, framing, positions, body poses, clothing colors and objects as image 1, but with real people and a real place. Real skin with pores, natural wrinkles, real hair, fabric with folds, ordinary daylight, slightly imperfect. Nobody looks at the camera. No text, no logos, no blur on faces. ")
M="The woman is a 72-year-old Latin American woman, short and a bit stout, white hair, warm brown skin, magenta blouse, grey trousers, burgundy flat shoes. "
P="The man is a 75-year-old Latin American man, grey-white short hair, brown skin, olive-grey trousers, brown shoes. "
MS="The older woman is a 72-year-old Latin American woman, silver bob hair, light brown skin, blue cardigan, cream trousers, white sneakers, a plain cloth market tote on her shoulder. The man is her 48-year-old son, short dark hair, brown skin, "
CAR="The folding wire shopping cart with a striped market bag stays as in image 1. "
CL=" The folded cane stool in the hand looks exactly like the product in image {n}: thin silver legs together, black ring, black handle."
OP=" The open cane stool looks exactly like the product in image {n}: three silver legs, black triangular fabric seat, one black handle, one black ring where the legs cross."
# clave: (texto, foto de identidad, producto)
T={'71':(M+CAR+"Quiet old-town sidewalk with plants, no benches.",None,None),
'81':(P+"Teal short-sleeve shirt. An empty wooden fruit crate, no letters. Sunny courtyard with terracotta brick wall and hanging vines.",None,None),
'91':(MS+"green henley, dark blue jeans, sneakers. One folded blue metal folding chair. Park path with big trees, no benches.",None,None),
'72':(M+CAR+"The woman in front is her 46-year-old daughter, dark brown hair in a ponytail, olive green henley, jeans, white sneakers.",'71',CE),
'73':(M+"She is standing about to sit, legs on both sides of the stool.",'71',AB),
'82':(P+"Wine red polo shirt. Same courtyard, no crate.",'81',CE),
'92':(MS+"white long-sleeve shirt, dark blue jeans. No chair. Same park.",'91',CE),
'83':(P+"Wine red polo shirt. Same courtyard, no crate. He is about to sit, legs on both sides of the stool.",'82',AB),
'93':(MS+"white long-sleeve shirt, dark blue jeans. No chair. She is about to sit, legs on both sides of the stool. Same park.",'92',AB)}
def hacer(k):
    if os.path.exists(f'p{k}.png'):return
    tx,idn,prod=T[k];refs=[subir(f'f{k}.png')];tx=base+tx
    if idn:refs.append(subir(f'p{idn}.png'));tx+=f" The people are exactly the same individuals (same face, hair, skin) as in image {len(refs)}."
    if prod:refs.append(prod);tx+=(CL if prod==CE else OP).format(n=len(refs))
    t=usar('crear_imagen',{"prompt":tx,"model":"gpt-image-2.6-ext","version":"sunburst","resolution":"1K","size":"9:16","image_urls":refs})
    m=re.search(r'task_[A-Z0-9]{10,}',t)
    if not m:print(k,t[:600]);return
    open(f't{k}','w').write(m.group(0));esperar(m.group(0),f'p{k}.png',400)
for ola in (['71','81','91'],['72','73','82','92'],['83','93']):
    with ThreadPoolExecutor(4) as e:list(e.map(hacer,ola))
    print(ola,[os.path.exists(f'p{k}.png') for k in ola],flush=True)
