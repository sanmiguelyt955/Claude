"""Fotos de arranque de los pilares del video 01. Uso: python3 -I generar_fotos.py <carpeta> [texto persona fondo]"""
import json,urllib.request,re,sys,time,subprocess
from concurrent.futures import ThreadPoolExecutor
D=sys.argv[1];W='https://apimart-mcp.sanmiguelyt955.workers.dev/'
R='https://raw.githubusercontent.com/sanmiguelyt955/claude/claude/beautiful-noether-03j74j/entregas/baston-taburete/'
FIN="""
The younger person holds exactly one closed walking cane by its handle, tips on the floor, standing in plain view between the two people and not hidden by anyone: exactly the cane from Image 2, with a black T-shaped handle, three slim shiny silver steel tubes folded together, black fabric gathered at the upper middle, one black round clasp below it and blue-grey rubber tips.
The camera stands back four meters: both people are complete from hair to shoes, both heads stay below the top quarter of the picture, and all shoes, chair legs and cane tips stay well above the bottom edge. The whole upper quarter is only calm out-of-focus background, free for a title. Every face in the picture, also the small ones at the left and right edges, is sharp, natural and normally formed. Nobody looks at the camera. Real unedited phone photo, 26mm lens at chest height, visible pores and wrinkles, natural folds in the clothes, slight sensor noise, not airbrushed. No signs, no letters, no text, no logos."""
CH="""The older person is just sitting down on one common thin white plastic chair with armrests, still whole: knees bent, body a hand's width above the seat, one hand reaching back to the armrest, relaxed and trusting."""
J={'texto':"""New photo of the same scene and the same two women as Image 1, taken a moment apart and from half a meter further back: same faces, hair, clothes, schoolyard, pennants, cream wall, families, corn cart and soft morning light. """+CH+""" The daughter stands two steps away and looks at her mother with a calm half smile.""",
'persona':"""Same place, same light, same framing and same composition as Image 1: the open concrete schoolyard festival with cream wall, plain pennants, families and corn cart. Replace the two women with a father and his adult son. The father, on the viewer's left, is 72, with medium brown skin, a broad kind face, short thick white hair, thick dark eyebrows, clean-shaven, a few age spots; he wears a plain light blue button-up shirt with rolled sleeves, beige cotton trousers and white walking shoes. The son, on the viewer's right, two steps away, is 40, with tan skin, short straight dark brown hair, light stubble and the same broad face; he wears a plain coral red t-shirt, blue jeans and grey sneakers, and looks at his father with a calm half smile. """+CH,
'fondo':"""The same two women as Image 1, with identical faces, hair, clothes, positions and gestures, now at a neighborhood fair at night. Behind them, out of focus: strings of warm light bulbs, a lit ferris wheel far away, food stalls with plain awnings, a churros stand, a street cart selling corn in cups, varied Latin American families walking. Grey concrete floor with a few dry leaves. Warm light from the bulbs falls on their faces from the side, with soft real shadows, bright enough to see everything clearly. """+CH+""" The daughter stands two steps away and looks at her mother with a calm half smile."""}
def call(n,a):
    r=urllib.request.Request(W,json.dumps({"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":n,"arguments":a}}).encode(),{'Content-Type':'application/json','User-Agent':'curl/8'})
    return json.load(urllib.request.urlopen(r,timeout=50))['result']['content'][0]['text']
def go(k):
    t=call('crear_imagen',{"prompt":J[k]+FIN,"model":"gpt-image-2.6-ext","version":"sunburst","resolution":"1K","size":"9:16","image_urls":[R+'video3/foto-inicio-v2.png',R+'referencias/producto-cerrado.png']})
    m=re.search(r'task_[A-Z0-9]{10,}',t)
    if not m:return k+' ERROR '+t[:300]
    for _ in range(16):
        time.sleep(7);x=json.loads(call('consultar_generacion',{"task_id":m[0]})).get('data',{})
        if x.get('status')=='failed':return k+' FALLO '+json.dumps(x)[:300]
        if x.get('status')=='completed':
            u=x['result']['images'][0]['url'];u=u[0] if isinstance(u,list) else u
            subprocess.run(['curl','-sSL','-o',f'{D}/foto-{k}.png',u],check=True);return f"{k} ok {x.get('credits_cost')} {m[0]}"
    return k+' en proceso '+m[0]
with ThreadPoolExecutor(3) as e:
    for r in e.map(go,sys.argv[2:] or list(J)):print(r)
