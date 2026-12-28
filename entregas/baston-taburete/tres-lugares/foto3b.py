from fotos import ST
from api import *
from cfg import R,CANE,OP
p="@Image1 shows the woman, her clothes, the pharmacy, the man in front and the two people behind: keep exactly the same people, faces, clothes, place, light and side view. CHANGE ONLY THE FRAMING: the phone is farther back, about four meters away, so the seated woman is smaller, her whole body takes only the lower 60 percent of the picture height, and there is a lot of free ceiling and shelf space above her head, enough for her to stand up fully inside the frame. Floor is visible below her shoes and on both sides of the stool. She still sits on the open cane seat with her trunk leaning forward, both hands on the T handle that rises in front of her between her knees, both feet flat under her knees, about to stand up, looking ahead at the counter with a small smile. The man in front stands one step away from her."+OP+CANE+ST.replace("about two and a half meters away","about four meters away")
open('3b.foto.txt','w').write(p)
t=usar('crear_imagen',{"prompt":p,"model":"gpt-image-2.6-ext","version":"sunburst","resolution":"1K","size":"9:16","image_urls":[subir('/home/user/Claude/entregas/baston-taburete/tres-lugares/3.png'),subir(R+'mockup-abierto.png'),subir(R+'hoja-planos.png')]})
m=re.search(r'task_[A-Z0-9]{10,}',t);print(t[:300] if not m else m.group(0),flush=True)
if m:open('3b.task','w').write(m.group(0));print(esperar(m.group(0),'3b.png',400))
