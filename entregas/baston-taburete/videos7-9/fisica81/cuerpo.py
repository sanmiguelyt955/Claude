"""Hombre de 75 anos, 71 kg, 1,62 m, que va a sentarse en una caja y la caja se le va. Todo sale de la fisica (MuJoCo): gravedad, contacto,
rozamiento y musculos con fuerza limitada. Nada mueve la caja salvo el empujon del cuerpo. Plano sagital: no se cae de lado."""
import json,numpy as np,mujoco
M=71.;G=9.81
# masas por segmento: de Leva 1996 (hombre), % del peso
m=dict(cab=6.94,tro=43.46,bra=2.71,ant=1.62,man=.61,mus=14.16,pan=4.33,pie=1.37);m={k:v/100*M for k,v in m.items()}
L=dict(mus=.397,pan=.413,tob=.076,bra=.266,ant=.254)
# fuerza maxima (N m, las dos piernas juntas en cadera, rodilla y tobillo). Estimacion conservadora para 75 anos
TAU=dict(tob=150,rod=190,cad=210,lum=130,cue=15,hom_d=32,cod_d=26,hom_i=32,cod_i=26)
KP=dict(tob=900,rod=650,cad=650,lum=500,cue=25,hom_d=26,cod_d=18,hom_i=26,cod_i=18)
KD=dict(tob=45,rod=40,cad=42,lum=38,cue=2.2,hom_d=2.6,cod_d=1.5,hom_i=2.6,cod_i=1.5)
MU_CAJA=.35   # madera sobre piedra: 0,2-0,4 (Engineering ToolBox)
MCAJA=3.5
def xml(xf,mu=MU_CAJA,mc=MCAJA):
    def pierna(s,y):return f'''<body name="mus_{s}" pos="0 {y} -.005"><joint name="cad_{s}" axis="0 -1 0" range="-15 125"/><geom type="capsule" fromto="0 0 0 0 0 -{L['mus']}" size=".062" mass="{m['mus']}"/>
<body name="pan_{s}" pos="0 0 -{L['mus']}"><joint name="rod_{s}" axis="0 1 0" range="0 145"/><geom type="capsule" fromto="0 0 0 0 0 -{L['pan']}" size=".045" mass="{m['pan']}" contype="0" conaffinity="0"/>
<body name="pie_{s}" pos="0 0 -{L['pan']}"><joint name="tob_{s}" axis="0 -1 0" range="-45 38"/><geom name="suela_{s}" type="box" pos=".055 0 -.061" size=".125 .045 .015" mass="{m['pie']}" contype="1" conaffinity="1" friction=".8 .01 .001"/></body></body></body>'''
    def brazo(s,y):return f'''<body name="bra_{s}" pos=".03 {y} .33"><joint name="hom_{s}" axis="0 -1 0" range="-45 150" damping=".4"/><geom type="capsule" fromto="0 0 0 0 0 -{L['bra']}" size=".04" mass="{m['bra']}" contype="0" conaffinity="0"/>
<body name="ant_{s}" pos="0 0 -{L['bra']}"><joint name="cod_{s}" axis="0 -1 0" range="8 140" damping=".3"/><geom type="capsule" fromto="0 0 0 0 0 -{L['ant']}" size=".032" mass="{m['ant']}" contype="0" conaffinity="0"/><geom type="sphere" pos="0 0 -{L['ant']+.07}" size=".035" mass="{m['man']}" contype="0" conaffinity="0"/><site name="mano_{s}" pos="0 0 -{L['ant']}"/></body></body>'''
    act=''.join(f'<motor name="{n}" joint="{n}" gear="1"/>' for n in ('tob_d','rod_d','cad_d','tob_i','rod_i','cad_i','lum','cue','hom_d','cod_d','hom_i','cod_i'))
    esp=.008;ta=[(-.15,0,.21,esp,.20,.21),(.15-.0,0,.21,esp,.20,.21),(0,.192,.21,.15,esp,.21),(0,-.192,.21,.15,esp,.21),(0,0,.414,.15,.20,.006)]
    caja=''.join(f'<geom type="box" pos="{a} {b} {c}" size="{d} {e} {f}" mass="{mc/5}" friction="{mu} .005 .0005"/>' for a,b,c,d,e,f in ta)
    return f'''<mujoco><compiler angle="degree"/><option timestep=".002" gravity="0 0 -{G}" integrator="implicitfast" cone="elliptic"/>
<default><geom contype="2" conaffinity="2" solref=".008 1"/><joint armature=".01"/></default><worldbody>
<geom name="piso" type="plane" size="9 9 .1" contype="3" conaffinity="3" friction=".05 .005 .0005"/>
<body name="caja" pos="{xf-.15} 0 0"><freejoint name="caja"/>{caja}</body>
<body name="pelvis" pos="0 0 .888"><joint name="rx" type="slide" axis="1 0 0"/><joint name="rz" type="slide" axis="0 0 1"/><joint name="rp" axis="0 1 0"/>
<geom type="box" size=".08 .13 .07" pos="0 0 .05" mass="{m['tro']*.33}" contype="0" conaffinity="0"/><geom name="gl_d" type="sphere" size=".10" pos="-.02 -.075 -.015" mass=".01" friction=".4 .005 .0005"/><geom name="gl_i" type="sphere" size=".10" pos="-.02 .075 -.015" mass=".01" friction=".4 .005 .0005"/>
{pierna('d',-.103)}{pierna('i',.103)}
<body name="torax" pos="0 0 .09"><joint name="lum" axis="0 1 0" range="-15 60" damping="3"/><geom type="capsule" fromto="0 0 .10 .02 0 .30" size=".11" mass="{m['tro']*.67}" contype="0" conaffinity="0"/>
{brazo('d',-.177)}{brazo('i',.177)}<body name="cabeza" pos=".04 0 .42"><joint name="cue" axis="0 1 0" range="-40 40" damping=".3"/><geom type="sphere" pos=".04 0 .14" size=".09" mass="{m['cab']}" contype="0" conaffinity="0"/><site name="cab" pos=".04 0 .14"/></body></body></body>
</worldbody><actuator>{act}</actuator></mujoco>'''
D=json.load(open('../ph/med.json'))['o']
def refs():
    """angulos de sentarse normales de la libreria, como intencion inicial (hasta que toca la caja)"""
    o=[]
    for f in D:
        P={k:np.array([v[2],v[1]]) for k,v in f.items()}   # x adelante, z arriba
        a=lambda p,q:np.degrees(np.arctan2(q[0]-p[0],q[1]-p[1]))
        mus=np.degrees(np.arctan2(P['calf_l'][0]-P['thigh_l'][0],-(P['calf_l'][1]-P['thigh_l'][1])));pan=np.degrees(np.arctan2(P['foot_l'][0]-P['calf_l'][0],-(P['foot_l'][1]-P['calf_l'][1])))
        tr=a(P['pelvis'],P['neck_01']);tr0=5.;pel=(tr-tr0)*.62
        o.append([-pan,mus-pan,mus+pel,(tr-tr0)*.38,pel])   # tobillo, rodilla, cadera, lumbar, pelvis
    return np.array(o)
REF=refs()
def ref(t):
    t=np.clip(t*10,0,len(REF)-1.001);i=int(t);return REF[i]*(1-t+i)+REF[i+1]*(t-i)
ES=[('tob','tob_d','tob_i'),('rod','rod_d','rod_i'),('cad','cad_d','cad_i')]
if __name__=='__main__':print(np.round(REF,0))
