"""Escenas sueltas con labios sincronizados y rotura realista. Sin --si solo valida el pedido (gratis). Uso: python3 -I rehacer_v2.py <carpeta> [--si] [claves]"""
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import rehacer_escenas as E
from generar_videos import call,R
CHAIR="""CHAIR BREAK, real physics of an old plastic garden chair, four white plastic legs: 0-0.6s {o} lets the full body weight down onto the seat and is really sitting on it, both feet flat on the ground. At 0.6s, because of that weight, ONE front leg bends outward and cracks with one dry crack. The seat tilts and sinks toward that side; {o} slides down with it, faster and faster, and lands sitting on the ground at 1.1s. The chair stays in one piece under and behind {o}, only with its leg folded and bent; at most two small chips drop straight down and stay next to it. Nothing flies, nothing bursts. {O} is surprised and unhurt, the head touches nothing.
"""
LIPS="""LIP SYNC, the most important thing of the shot: only {y} speaks. GAZE: from the first to the last frame {y}'s head is turned toward {o} and both eyes stay locked on {o}, first at the seat and then down at the ground, following the fall; {y} has forgotten that anyone is filming. We see {y}'s face from the side, in three-quarter profile, the same head angle as in @Image1, with the mouth clearly visible in that profile, lit, no hair, hand or arm in front of it. Until 0.7s {y}'s lips are closed and there is no voice at all. At 0.7s {y} sees the chair give way, and in that same instant {y}'s mouth opens and the voice starts. From 0.7s to 1.7s {y} shouts, once, in neutral Mexican Spanish: "{l}" The voice comes from these visible lips: every syllable has its own mouth shape at the same moment it is heard, lips rounded on "cui", wide open on "da", rounded on "do", lips pressed together on each "{c}" and wide open on each "a". When the last syllable ends the mouth closes and the voice is over. While shouting, {y} steps forward and stretches one arm toward {o}, without touching {o} before 1.9s. {O} never speaks. Nobody else speaks.
"""
def caida(o,y,l,c,g):
    f=dict(o=o,O=o[0].upper()+o[1:],y=y,Y=y[0].upper()+y[1:],l=l,c=c)
    return g+E.CAM+"The closed cane stays in the hand of "+y+", upright, one single black T handle, exactly like @Image2, unchanged.\nACTION: "+CHAIR.format(**f)+LIPS.format(**f)+"1.9-4s: "+y+" bends toward "+o+" and offers a hand; both look at each other. The same people of @Image1 stay in the background, each one solid and in the same spot from the first to the last frame, looking at "+o+".\nAUDIO: phone's built-in microphone, open air: crowd murmur, one crack, the thud on the ground, the shout. No music, no voiceover. No captions, graphics or logos.\nDO NOT: anyone looking at the camera, background people fading or vanishing, chair exploding or disappearing, pieces in the air, voice before the mouth opens, second voice, people cut by the frame, readable signs."
def g(q,l):return f"Vertical 9:16 phone video, 4 seconds, one continuous shot, no cuts. It starts exactly on @Image1 and continues it: the same {q}, clothes, place, light and framing. {l}\n"
HP="The father is the older man in the light blue shirt; the son is the younger man in the coral red t-shirt.";MP="The mother is the older woman with chin-length silver hair in the light blue shirt; the daughter is the younger woman with long wavy chestnut hair in the coral red t-shirt."
cer=[R+'referencias/producto-cerrado.png']
NOCHE="Night fair: warm string lights, a lit ferris wheel far away, plain food carts with no readable text, families standing and watching in place, present from the first frame.\n"
V={'persona-caida':('arranque-persona-caida.png',cer,caida('the father','the son','¡Cuidado, papá!','p',g('two men',HP))),
'fondo-caida':('arranque-fondo-caida.png',cer,caida('the mother','the daughter','¡Cuidado, mamá!','m',g('two women',MP)+NOCHE)),
'fondo-abrir':('arranque-fondo-abrir.png',E.REFS,g('two women',MP)+E.CAM+E.PROD+"ACTION: "+E.abrir(E.MUJ)+NOCHE+E.SON.format(s='the soft metallic click and the rubber tips touching the ground'))}
if __name__=='__main__':
    D=sys.argv[1];si='--si' in sys.argv;ks=[k for k in sys.argv[2:] if k in V] or list(V)
    if not si:
        for k in ks:
            i,r,p=V[k];d=json.loads(call('crear_video',{"prompt":p,"modo":"mixto","image_urls":[f'{R}pilares01/{i}']+r,"duration":4,"size":"9:16"}));z=d['pedido']
            print(k,'generado:',d['generado'],z['model'],z['resolution'],z['duration'],'s',len(p),'letras')
    else:
        import re;E.D=D;E.V={}
        for k in ks:
            i,r,p=V[k];E.REFS=r;E.V={k:(4,i,p)};print(E.go(k),flush=True)
