"""Ritmo de un video: cada cuanto corta, cuanto dura cada plano y a que velocidad se mueven gente y camara.
Uso: python3 ritmo.py salida.json video1.mp4 [video2.mp4 ...]
Velocidad en % del ancho del cuadro por segundo (100 = cruza la pantalla en 1 s). Comparativo: no mide calidad ni ventas."""
import cv2,sys,json,os,numpy as np
from concurrent.futures import ProcessPoolExecutor
W=180
def m(p):
    cv2.setNumThreads(1);c=cv2.VideoCapture(p);fps=c.get(5) or 30;F=[]
    while True:
        ok,f=c.read()
        if not ok:break
        F.append(cv2.resize(f,(W,round(W*f.shape[0]/f.shape[1])),interpolation=cv2.INTER_AREA))
    n=len(F);G=[cv2.cvtColor(f,6) for f in F]
    H=[cv2.normalize(cv2.calcHist([cv2.cvtColor(f,40)],[0,1,2],None,[12,6,6],[0,180,0,256,0,256]),None,1,0,1).ravel() for f in F]
    hd=np.array([0]+[np.abs(H[i]-H[i-1]).sum()/2 for i in range(1,n)])
    pd=np.array([0]+[cv2.absdiff(G[i],G[i-1]).mean() for i in range(1,n)])
    # corte = salto de un solo cuadro muy por encima de sus vecinos
    cu=[]
    for i in range(2,n-2):
        v=np.r_[pd[max(1,i-6):i],pd[i+1:i+7]];r=pd[i]/(np.median(v)+1.5)
        if pd[i]>14 and r>3 and pd[i]==pd[max(0,i-4):i+5].max() and (hd[i]>.18 or pd[i]>32):cu.append(i)
    st=max(1,round(fps/10));hz=fps/st;R=[]
    for i in range(st,n,st):
        if any(i-st<k<=i for k in cu):continue
        fl=cv2.calcOpticalFlowFarneback(G[i-st],G[i],None,.5,4,21,3,5,1.1,0)
        cam=np.median(fl.reshape(-1,2),0);mg=np.linalg.norm(fl-cam,axis=2)*hz/W*100
        R.append((i/fps,float(np.percentile(mg,90)),float(np.linalg.norm(cam)*hz/W*100),float((mg>12).mean()*100)))
    R=np.array(R);dur=n/fps;b=np.r_[0,np.array(cu)/fps,dur];pl=np.diff(b)
    s=R[:,1];q=s<8
    # tramo quieto mas largo
    mx=0;k=0
    for x in q:
        k=k+1 if x else 0;mx=max(mx,k)
    return dict(v=os.path.basename(p)[:-4],dur=round(dur,2),cortes=[round(x/fps,2) for x in cu],planos=[round(float(x),2) for x in pl],
      plano_med=round(float(np.median(pl)),2),primer=round(float(pl[0]),2),vel=round(float(np.median(s)),1),vel_pico=round(float(np.percentile(s,90)),1),
      cam=round(float(np.median(R[:,2])),1),cam_pico=round(float(np.percentile(R[:,2],90)),1),vivo=round(float(R[:,3].mean()),1),quieto=round(mx/hz,1))
if __name__=='__main__':
    with ProcessPoolExecutor(4) as e:r=list(e.map(m,sys.argv[2:]))
    json.dump(r,open(sys.argv[1],'w'))
    for x in sorted(r,key=lambda x:x['plano_med']):print(x['v'][:26].ljust(26),*(f"{x[k]:>6}" for k in('dur','plano_med','primer','vel','vel_pico','cam','vivo','quieto')),len(x['cortes']))
