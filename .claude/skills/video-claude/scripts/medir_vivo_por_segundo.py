"""Movimiento dentro del plano, por segundo: resta el movimiento de camara (mediana) y mide % de cuadro vivo."""
import cv2,sys,numpy as np,json,os
from concurrent.futures import ProcessPoolExecutor
def m(p):
    cv2.setNumThreads(1);c=cv2.VideoCapture(p);fps=c.get(5) or 24;st=max(1,round(fps/8));ant=None;i=0;R=[]
    while True:
        if not c.grab():break
        if i%st==0 and i/fps<20:
            _,f=c.retrieve();h,w=f.shape[:2];g=cv2.cvtColor(cv2.resize(f,(180,round(180*h/w))),6)
            if ant is not None and ant.shape==g.shape:
                fl=cv2.calcOpticalFlowFarneback(ant,g,None,.5,3,15,2,5,1.1,0);cam=np.median(fl.reshape(-1,2),0)
                mag=np.linalg.norm(fl-cam,axis=2)*8*fps/st/8/1.8  # % del ancho por segundo aprox
                corte=cv2.absdiff(ant,g).mean()>38
                R.append((i/fps,float((mag>4).mean()*100),float(np.linalg.norm(cam)*fps/st/1.8),bool(corte)))
            ant=g
        i+=1
    R=[r for r in R];
    s={}
    for t,v,k,co in R:
        if not co:s.setdefault(int(t),[]).append(v)
    ss=[round(float(np.mean(x)),1) for _,x in sorted(s.items())]
    cu=[r[0] for r in R if r[3]]
    return os.path.basename(p)[:28],ss,round(float(np.median([r[1] for r in R if not r[3]])),1),round(float(np.median([r[2] for r in R])),2),len(cu)
if __name__=='__main__':
    with ProcessPoolExecutor(4) as e:r=list(e.map(m,sys.argv[2:]))
    json.dump(r,open(sys.argv[1],'w'))
