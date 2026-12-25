"""Escena de prueba «celular en mano». Sin --si solo valida (gratis). Uso: python3 -I generar.py <carpeta> [--si]"""
import sys,os,json
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','pilares01'))
import rehacer_escenas as E
from generar_videos import call,R
CAM="""CAMERA: his grown child films him with a phone in one hand, standing two meters away, just to keep the moment. Real handheld phone footage: small constant hand shake, uneven breathing movement, the picture slightly crooked. The camera reacts a little late: when his hands start opening the cane, it tilts down toward them in one clumsy move, so the top of his head leaves the picture, and it stays on the hands and the stool until the end. It never cuts the cane, its three tips or the seat. No zoom, no smooth gimbal, no cinematic move. The automatic exposure shifts slightly once. Everyday phone look: flat natural colors, mild sharpening, faint noise, light compression.
"""
ACT="""ACTION, one continuous everyday gesture, real-time speed: 0-0.7s he keeps the right hand on the black T handle and takes the free corner of the folded black fabric with the left hand. 0.7-2.0s he pulls that corner away from the handle; the three silver legs spread like scissors around the single round black joint, and the fabric stretches into a triangular seat with a metallic click. 2.0-3.0s he sets the three rubber tips on the pavement; the open stool stands at knee height. 3.0-4s he lets go of the fabric and presses the middle of the seat down once with his left palm; the fabric gives a little and springs back, the stool does not move. He looks at his hands the whole time, mouth closed, unhurried, like someone who has done it many times. He never looks at the camera.
"""
P=("Vertical 9:16 phone video, 4 seconds, one continuous shot, no cuts. It starts exactly on @Image1 and continues it: the same older man, clothes, bus stop, light and framing.\n"+CAM+E.PROD+ACT+
"PLACE: the same empty street, present from the first frame; leaves and branches move a little in the breeze. No other people appear.\nAUDIO: only the phone's built-in microphone outdoors: light wind on the microphone, one distant car, the rub of the fabric, the metallic click, rubber tips on concrete. Nobody speaks. No music, no voiceover. No captions, graphics or logos.\nDO NOT: second handle, black legs, a fourth leg, tubes rising above the seat, the cane changing shape, hands passing through the tubes, people entering, readable signs.")
E.V={'celular':(4,'../estilo-celular/arranque.png',P)}
if __name__=='__main__':
    D=sys.argv[1];E.D=D;i=f'{R}estilo-celular/arranque.png'
    if '--si' not in sys.argv:
        z=json.loads(call('crear_video',{"prompt":P,"modo":"mixto","image_urls":[i]+E.REFS,"duration":4,"size":"9:16"}));print(z['generado'],z['pedido']['model'],z['pedido']['resolution'],z['pedido']['duration'],len(P))
    else:print(E.go('celular'))
