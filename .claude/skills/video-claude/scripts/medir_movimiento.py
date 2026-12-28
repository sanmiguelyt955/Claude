#!/usr/bin/env python3
"""Mide cuanto se mueven la CAMARA y las PERSONAS de un video (flujo optico a 10 fps, 135x240).
Uso: python3 -I medir_movimiento.py a.mp4 b.mp4 ...
Referencia (28 dic 2026): 49 reels virales, camara 0,51 y personas 3,30; los 9 primeros de Nitorelo, 0,04 y 0,81.
Es una medida relativa: sirve para comparar videos entre si, no dice si venden."""
import cv2,sys,os,numpy as np
from concurrent.futures import ProcessPoolExecutor
def medir(f):
    c=cv2.VideoCapture(f);st=max(1,round((c.get(5) or 30)/10));p=None;C=[];S=[];i=0
    while True:
        ok,x=c.read()
        if not ok:break
        if i%st==0:
            g=cv2.cvtColor(cv2.resize(x,(135,240)),cv2.COLOR_BGR2GRAY)
            if p is not None and np.abs(g.astype(float)-p).mean()<35: # si es mas, es un corte
                fl=cv2.calcOpticalFlowFarneback(p,g,None,.5,3,15,3,5,1.2,0);m=np.median(fl.reshape(-1,2),0)
                C.append(np.hypot(*m));S.append(np.percentile(np.hypot(*(fl-m).transpose(2,0,1)),90))
            p=g
        i+=1
    return (os.path.basename(f),float(np.mean(C)),float(np.mean(S))) if C else (os.path.basename(f),None,None)
if __name__=='__main__':
    if len(sys.argv)<2:sys.exit(__doc__)
    with ProcessPoolExecutor(4) as e:
        for n,c,s in e.map(medir,sys.argv[1:]):
            print(n,'| no se pudo leer' if c is None else f'| camara {c:.2f} | personas {s:.2f}')
