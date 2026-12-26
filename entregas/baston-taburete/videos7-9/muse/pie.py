from api import *
from concurrent.futures import ThreadPoolExecutor
CE='https://cdn.shopify.com/s/files/1/1007/0825/4014/files/nitorelo-referencia-cerrado.png?v=1797995331'
def hacer(k):
    who={'72':'the woman in front (olive green henley)','82':'the man','92':'the man'}[k]
    tx=("Edit image 1, a real phone photo. Keep the same place, camera angle, people, faces, clothes and everything else. Only change the pose of "+who+": now standing fully upright and relaxed, knees straight, NOT crouching, holding the folded cane stool in the air in front of the body at waist height, well above the ground: right hand on the black handle, left hand holding one of the silver legs, ready to pull it open. The rubber tips do not touch the floor, there is a clear gap and no contact. The cane is exactly the product in image 2, only one handle. Looking at the cane, not at the camera. Real skin, natural, no text.")
    t=usar('crear_imagen',{"prompt":tx,"model":"gpt-image-2.6-ext","version":"sunburst","resolution":"1K","size":"9:16","image_urls":[subir(f'p{k}.png'),CE]})
    m=re.search(r'task_[A-Z0-9]{10,}',t)
    if not m:print(k,t[:500]);return
    open(f'tq{k}','w').write(m.group(0));print(k,esperar(m.group(0),f'q{k}.png',400))
with ThreadPoolExecutor(3) as e:list(e.map(hacer,['72','82','92']))
