"""Borra el reloj que aparece en la muneca: une la piel de arriba y la de abajo siguiendo el brazo."""
import cv2,numpy as np
rng=np.random.default_rng(2);x0,y0,x1,y1=285,660,385,745;D=np.array([.42,.91])
def centro(n):
    r=cv2.imread(f'fr/{n+1:03d}.png')[y0:y1,x0:x1].astype(np.float32);B,G,R=r[...,0],r[...,1],r[...,2]
    g=((R-B>38)&(G-B>22)&(R-G<34)&(R>85)).astype(np.uint8);g=cv2.morphologyEx(g,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
    k,l,s,c=cv2.connectedComponentsWithStats(g)
    if k<2:return None
    i=1+int(np.argmax(s[1:,4]));return (s[i,0]+s[i,2],s[i,1]) if s[i,4]>=45 else None
C={n:centro(n) for n in range(38,96)}
v=[n for n in C if C[n]];P=np.array([C[n] for n in v],float)
def pos(n):
    q=np.array([np.interp(range(max(38,n-3),min(95,n+3)+1),v,P[:,k]) for k in(0,1)]);return np.median(q,axis=1)
def corre(n):
    a=cv2.imread(f'fr/{n+1:03d}.png');r=a[y0:y1,x0:x1].astype(np.float32);h,w=r.shape[:2]
    if n<35:return a,0
    e=pos(max(n,38));m=np.zeros((h,w),np.uint8)
    L=[(3,5),(1,0),(-7,1),(-14,4),(-20,8),(-23,13),(-24,17)]
    pts=np.array([[(e+q)*8 for q in L]]).round().astype(np.int32)
    cv2.polylines(m,pts,False,1,14,cv2.LINE_8,3);t=int(m.sum())
    X=np.arange(w);Y=np.arange(h);XX,YY=np.meshgrid(X.astype(np.float32),Y.astype(np.float32))
    up=np.zeros((h,w),np.float32);dn=up.copy();mf=m.astype(np.float32)
    for sg,arr in((-1,up),(1,dn)):
        vivo=m>0
        for q in range(1,45):
            v=cv2.remap(mf,XX+sg*q*np.float32(D[0]),YY+sg*q*np.float32(D[1]),cv2.INTER_NEAREST,borderMode=cv2.BORDER_REPLICATE)>0
            arr[vivo]=q;vivo=vivo&v
            if not vivo.any():break
    bl=cv2.GaussianBlur(r,(0,0),.9)
    get=lambda d,s:cv2.remap(bl,XX+s*(d+1)*np.float32(D[0]),YY+s*(d+1)*np.float32(D[1]),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    U,V=get(up,-1),get(dn,1);p=(up/np.maximum(up+dn,1))[...,None]
    f=U*(1-p)+V*p
    ns=cv2.GaussianBlur(rng.normal(0,1,(h,w)).astype(np.float32),(0,0),.8);f+=(ns/ns.std()*1.8)[...,None]
    al=cv2.GaussianBlur(mf,(0,0),1.1)[...,None];o=a.copy();o[y0:y1,x0:x1]=np.clip(r*(1-al)+f*al,0,255);return o,t
A=[]
for n in range(26,96):
    o,t=corre(n);A.append((n,t));cv2.imwrite(f'fx/{n+1:03d}.png',o)
print(A)
T=[cv2.resize(cv2.imread(f'fx/{n+1:03d}.png')[650:760,285:375],None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC) for n in (33,34,35,36,37,38,40,43,46,50,54,58,62,68,74,80,86,94)]
cv2.imwrite('rx.jpg',np.vstack([np.hstack(T[:9]),np.hstack(T[9:])]))
