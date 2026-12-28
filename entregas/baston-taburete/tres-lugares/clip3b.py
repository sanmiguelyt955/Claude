from api import *
from clips_txt import VID,END
from cfg import R
act="ACTION, one calm movement by the older woman in the dark red cardigan, helped by nobody: 0-0.5s she leans her trunk forward over her feet, both hands pressing down on the T handle. 0.5-2.0s she pushes with her legs and hands and stands up smoothly: her hips rise straight off the seat and her knees extend. The cane seat is one rigid object and never moves: its three rubber tips stay on the floor, the tube with the T handle stays joined to the black joint of the stool, tilted as in @Image1, and the handle stays low, at the height of her upper thigh. 2.0-2.6s as her back straightens, both hands LET GO of the handle and hang relaxed at her sides. 2.6-4s she stands upright on her own, hands empty, the open stool standing still right behind her and between her feet, and she smiles, mouth closed, looking ahead at the counter. Her feet stay on the floor. The man in front takes one step to the counter and stops; the two adults behind shift their weight. The whole body, head and feet, and the whole stool stay inside the frame."
pr=VID+act+END;open('/home/user/Claude/entregas/baston-taburete/tres-lugares/3b.prompt.txt','w').write(pr)
t=usar('crear_video',{"prompt":pr,"model":"muse-video-2-ext","modo":"mixto","image_urls":[subir('3c.png'),subir(R+'mockup-abierto.png'),subir(R+'hoja-planos.png')],"duration":4,"size":"9:16","confirmo_gasto":True})
m=re.search(r'task_[A-Z0-9]{10,}',t);print(t[:300] if not m else m.group(0),flush=True)
if m:open('3b.vtask','w').write(m.group(0));print(esperar(m.group(0),'3b.mp4',1500))
