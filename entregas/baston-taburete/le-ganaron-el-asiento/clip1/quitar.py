"""Borra el celular sobrante sin tocar los dedos: rellena solo con la banca que lo rodea."""
import cv2,numpy as np
a=cv2.imread('foto.png').astype(np.float32);x0,y0,x1,y1=750,905,880,1015
r=a[y0:y1,x0:x1];h,w=r.shape[:2];Y,X=np.mgrid[0:h,0:w]
B,G,R=r[...,0],r[...,1],r[...,2];mx=r.max(2)
skin=(R-B>20)&(R>80); jean=(B-R>14)&(B>30)
skin=cv2.morphologyEx(skin.astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))>0
z=(X>=46)&(X<=94)&(Y>=42)&(Y<=73)
ob=((mx<100)&z&~jean).astype(np.uint8)
n,l,s,_=cv2.connectedComponentsWithStats(ob);
c=[i for i in range(1,n) if s[i,4]>60];ob=np.isin(l,c).astype(np.uint8)
ob=cv2.dilate(ob,np.ones((5,5),np.uint8))>0
core=cv2.erode(skin.astype(np.uint8),np.ones((3,3),np.uint8))>0
ob&=~core
near=cv2.dilate((skin|jean).astype(np.uint8),np.ones((5,5),np.uint8))>0
ok=(~ob)&(~near)&(X>28)&(X<112)&(Y>14)
f=np.zeros_like(r);W=np.zeros((h,w),np.float32)
# mezcla que pesa mas a lo largo del borde de la banca (banda clara inclinada)
for sg,k in((3,1.),(7,.05),(16,.002)):
    g=lambda m:cv2.GaussianBlur(m,(0,0),sigmaX=sg*1.8,sigmaY=sg)
    f+=k*g(r*ok[...,None].astype(np.float32));W+=k*g(ok.astype(np.float32))
f/=np.maximum(W,1e-6)[...,None]
rng=np.random.default_rng(1);nz=cv2.GaussianBlur(rng.normal(0,1,(h,w)).astype(np.float32),(0,0),.9);f+=(nz/nz.std()*3.2)[...,None]
al=cv2.GaussianBlur(ob.astype(np.float32),(0,0),1.0)[...,None]
pass
b=a.copy();b[y0:y1,x0:x1]=r*(1-al)+f*al;cv2.imwrite('foto3.png',np.clip(b,0,255).astype(np.uint8))
v=lambda i:cv2.resize(np.clip(i[y0:y1,x0:x1],0,255).astype(np.uint8),None,fx=6,fy=6,interpolation=cv2.INTER_CUBIC)
k=a.copy();k[y0:y1,x0:x1][ob]=(0,0,255);cv2.imwrite('q3.jpg',np.hstack([v(a),v(k),v(b)]))
