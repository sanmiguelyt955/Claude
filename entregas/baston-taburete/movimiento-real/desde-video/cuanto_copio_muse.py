import sys,glob,numpy as np,cv2,mediapipe as mp
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
M=(glob.glob('/tmp/claude-0/s/880925495918/scratchpad/**/pose*.task',recursive=True) or [None])[0]
def pista(f,n):
    d=V.PoseLandmarker.create_from_options(V.PoseLandmarkerOptions(base_options=P.BaseOptions(model_asset_path=M),running_mode=V.RunningMode.VIDEO));c=cv2.VideoCapture(f);o=[]
    for i in range(n):
        ok,im=c.read()
        if not ok:break
        r=d.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=cv2.cvtColor(im,cv2.COLOR_BGR2RGB)),int(i*1000/24));h,w=im.shape[:2]
        o.append([[l.x*w/h,l.y] for l in r.pose_landmarks[0]] if r.pose_landmarks else [[np.nan]*2]*33)
    return np.array(o)
J=[0,11,12,13,14,15,16,23,24,25,26]
def norm(a):
    hip=np.nanmean(a[:1,23:25],axis=(0,1));pie=np.nanmean(a[:1,27:29],axis=(0,1));h=np.linalg.norm(np.nanmean(a[:1,11:13],axis=(0,1))-pie);return (a-pie)/h
for nom,c in(('ANTERIOR','video5/clip-caja'),('NUEVO','video5/clip-caja-v2')):
    n=46;a=norm(pista(c+'/3d.mp4',n));b=norm(pista(c+'/clip.mp4',n));best=[]
    for s in range(-10,11):
        x=a[max(0,-s):n-max(0,s)][:,J];y=b[max(0,s):n-max(0,-s)][:,J];m=min(len(x),len(y));best.append((np.nanmean(np.linalg.norm(x[:m]-y[:m],axis=2))*100,s))
    e=min(best);va=np.linalg.norm(np.diff(a[:,J],axis=0),axis=2).mean(1);vb=np.linalg.norm(np.diff(b[:,J],axis=0),axis=2).mean(1)
    ac=lambda z:np.nanmean(np.linalg.norm(np.diff(z[:,J],2,axis=0),axis=2))*1000
    print(nom,'diferencia de postura con su 3D %.1f%% (sin desfasar %.1f%%), desfase %d cuadros'%(e[0],dict((k,v) for v,k in best)[0],e[1]),'correlacion de velocidad %.2f'%np.corrcoef(np.nan_to_num(va),np.nan_to_num(vb))[0,1],'micro-variacion 3D %.1f clip %.1f'%(ac(a),ac(b)))
