from api import *
from concurrent.futures import ThreadPoolExecutor
C='https://cdn.shopify.com/s/files/1/1007/0825/4014/files/';AB=C+'nitorelo-referencia.png?v=1797994145';CE=C+'nitorelo-referencia-cerrado.png?v=1797995331'
I="A realistic candid phone photo, full-body view filling the vertical picture, taken by a relative standing about two and a half meters away. "
F=" Skin with visible pores, wrinkles and uneven texture. Clothes with natural folds and a little lint. Shot on a smartphone, 26mm lens at chest height, faint noise in the shadows, mild compression, unedited raw photo, not retouched, not airbrushed. Nobody looks at the camera. The top quarter is calm background. No text or readable signs."
MA="the same older woman as in the first reference photo (same face, white-grey bun, faded magenta knit top with buttons, grey trousers, burgundy flat shoes), on the same neighborhood sidewalk with the same potted plants, painted facades and flat overcast light"
PA="A 75-year-old Latin American man, lean, brown skin, short thin grey-white hair, grey stubble, deep lines on the forehead"
PA2="the same older man as in the first reference photo (same face and hair), now wearing a faded wine-red polo shirt, olive-grey trousers and worn brown shoes"
SON="A 72-year-old Latin American woman with a silver-grey bob, faded blue cardigan, cream trousers, white sneakers and a plain cloth market tote on her shoulder"
PARK="a real city park path of packed earth with dry leaves, big trees, a low iron fence far behind, no benches, flat overcast daylight"
PATIO="an old courtyard with uneven stone paving, a weathered brick wall with a climbing vine on the right, old plaster houses with green shutters behind, soft late sun"
OPEN=" The open cane stool is exactly the product in the reference image: three silver steel legs, one black ring joint, black triangular fabric seat, one single black handle."
CLOS=" The folded cane stool is exactly the product in the reference image: silver steel tubes bundled together, black ring, one single black handle, grey rubber tips."
SIT=" The open stool is between the person's legs; its long stem rises in front, the single black handle held in the right hand in front of the belly, the left hand on the thigh. The person is halfway down, about to sit on the seat."
# k: (texto, identidad, producto)
T={'73':(MA+", the shopping cart is not there."+SIT+OPEN+" She is on the right-center of the picture, seen in three-quarter view turned to the left.",'71',AB),
'81':(PA+", wearing a faded teal short-sleeve shirt, olive-grey trousers and worn brown shoes. He stands on the left-center, seen in profile turned to the left, knees bent and trunk forward, about to sit down on an empty wooden fruit crate (no letters) that stands just behind him on the right. Place: "+PATIO+".",None,None),
'82':(PA2+", standing fully upright on the same courtyard, holding the folded cane stool in the air in front of him at waist height, right hand on the black handle, left hand on one silver leg, the rubber tips clearly above the ground. He looks down at his hands. He is in the center, in three-quarter view. No crate."+CLOS,'81',CE),
'83':(PA2+", on the same courtyard, no crate."+SIT+OPEN+" He is on the center, in three-quarter view turned to the left.",'82',AB),
'91':("Two people in "+PARK+". On the left stands "+SON+". On the right, her 48-year-old son, short dark hair, brown skin, faded green long-sleeve henley, dark jeans, sneakers, stands holding one folded blue metal folding chair upright in front of him, its feet on the ground, his left hand on its top bar. Both look at the chair.",None,None),
'92':("The same two people as in the first reference photo, same park. The son now wears a white long-sleeve shirt and dark jeans, no chair. He stands fully upright on the right holding the folded cane stool in the air at waist height, right hand on the black handle, left hand on one silver leg, the rubber tips clearly above the ground, looking at it. His mother stands on the left watching."+CLOS,'91',CE),
'93':("The same two people as in the first reference photo, same park. The son, in a white long-sleeve shirt and dark jeans, stands on the left with empty hands watching. His mother, same blue cardigan and tote, is on the right-center."+SIT+OPEN,'92',AB),
'72':("Two women on the same neighborhood sidewalk as in the first reference photo. In front, right of center, her 46-year-old daughter, dark brown hair in a low ponytail, faded olive green long-sleeve henley, jeans, white sneakers, stands fully upright holding the folded cane stool in the air at waist height, right hand on the black handle, left hand on one silver leg, the rubber tips clearly above the ground, looking at it. Behind on the left, "+MA+", holding the handle of her folding shopping cart and watching."+CLOS,'71',CE)}
def hacer(k):
    if os.path.exists(f'foto{k}.png'):return
    tx,idn,prod=T[k];refs=[]
    if idn:refs.append(subir('foto.png' if idn=='71' else f'foto{idn}.png'))
    if prod:refs.append(prod)
    a={"prompt":I+tx+F,"model":"gpt-image-2.6-ext","version":"sunburst","resolution":"1K","size":"9:16"}
    if refs:a["image_urls"]=refs
    t=usar('crear_imagen',a);m=re.search(r'task_[A-Z0-9]{10,}',t)
    if not m:print(k,t[:400]);return
    open(f'tf{k}','w').write(m.group(0));esperar(m.group(0),f'foto{k}.png',400)
for ola in (['73','81','91','72'],['82','92'],['83','93']):
    with ThreadPoolExecutor(4) as e:list(e.map(hacer,ola))
    print(ola,[os.path.exists(f'foto{k}.png') for k in ola],flush=True)
