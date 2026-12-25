"""Baston Nitorelo en 3D: una sola fuente de medidas y movimiento para Blender y Three.js. Metros, Z arriba.
El mango cae hacia +X. Lado de camara y lados del mango: como referencias/mockup-abierto.png."""
import numpy as np
from math import sin,cos,radians as rad
LARGO=.86; HUB=.30; ESQ=.615; PATA=.58; OFF=.0155; R=.009      # total cerrado, union, esquina de tela, largo de pata, separacion, radio
TH=rad(36.65)                                                  # apertura: .86*cos=69 cm
D=[np.array([cos(a),sin(a),0]) for a in (0,rad(120),rad(-120))]
T=[np.array([d[1],-d[0],0]) for d in D]
Z=np.array([0,0,1.])
def roty(a):c,s=cos(a),sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def pose(th,al,hub_xy,alza):
    """th = apertura, al = inclinacion del tubo del mango. Devuelve por pata (punta, direccion), rotacion y union."""
    M=roty(al-th);dirs=[M@(d*sin(th)+Z*cos(th)) for d in D];off=[M@(t*OFF) for t in T]
    tips=[o-u*HUB for o,u in zip(off,dirs)]
    h=np.array([hub_xy[0],hub_xy[1],alza-min(t[2] for t in tips)])
    return [(h+t,u) for t,u in zip(tips,dirs)],M,h
def punto(p,s):return p[0]+p[1]*s
if __name__=='__main__':
    P,M,h=pose(TH,TH,(0,0),0);c=[punto(p,ESQ) for p in P]
    print('alto mango cm',round(punto(P[0],LARGO)[2]*100,1),'| alto asiento',round(c[0][2]*100,1),'| lado asiento',round(np.linalg.norm(c[0]-c[1])*100,1),'| union',round(h[2]*100,1))
