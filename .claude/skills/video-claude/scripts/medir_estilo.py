"""Mide el estilo de un video en numeros: cortes, color, luz y movimiento de camara. Uso: python3 -I medir_estilo.py a.mp4 b.mp4"""
import cv2,numpy as np,sys
for f in sys.argv[1:]:
    c=cv2.VideoCapture(f);fps=c.get(5);pv=None;ph=None;cortes=[0];rgb=[];sat=[];osc=[];cla=[];mov=[];nit=[];gr=[];i=0
    while 1:
        ok,im=c.read()
        if not ok:break
        h,w=im.shape[:2];s=cv2.resize(im,(360,int(360*h/w)));g=cv2.cvtColor(s,6);hs=cv2.cvtColor(s,40)
        hh=cv2.calcHist([hs],[0,1],None,[24,16],[0,180,0,256]);cv2.normalize(hh,hh)
        corte=ph is not None and cv2.compareHist(ph,hh,0)<.55 and i-cortes[-1]>6
        if corte:cortes.append(i)
        elif pv is not None:
            p=cv2.goodFeaturesToTrack(pv,250,.01,8)
            if p is not None:
                q,st,_=cv2.calcOpticalFlowPyrLK(pv,g,p,None);a,b=p[st==1],q[st==1]
                if len(a)>12:
                    M,_=cv2.estimateAffinePartial2D(a,b)
                    if M is not None:mov.append((np.hypot(M[0,2]+(M[0,0]-1)*180-M[1,0]*g.shape[0]/2,M[1,2]+M[1,0]*180+(M[0,0]-1)*g.shape[0]/2)/360*100,np.hypot(M[0,0],M[1,0])))
        rgb.append(s.reshape(-1,3).mean(0)[::-1]);sat.append(hs[...,1].mean()/2.55);osc.append((g<30).mean()*100);cla.append((g>245).mean()*100);nit.append(cv2.Laplacian(g,cv2.CV_64F).var())
        d=g.astype(float)-cv2.GaussianBlur(g,(3,3),0);gr.append(np.median(abs(d)));pv=g;ph=hh;i+=1
    L=np.diff(cortes+[i])/fps;m=np.array([x[0] for x in mov])
    print(f"{f}: {w}x{h} {fps:.0f} fps {i/fps:.1f}s | planos {len(cortes)}, media {L.mean():.2f}s ({', '.join(f'{x:.1f}' for x in L)}) | RGB {np.mean(rgb,0).round().astype(int)} rojo/azul {np.mean(rgb,0)[0]/np.mean(rgb,0)[2]:.2f} | saturacion {np.mean(sat):.0f}% | casi negro {np.mean(osc):.0f}% quemado {np.mean(cla):.1f}% | camara {m.mean()*fps:.0f}% del ancho/s (mediana {np.median(m)*fps:.0f}, p90 {np.percentile(m,90)*fps:.0f}) | ruido {np.mean(gr):.2f}")
