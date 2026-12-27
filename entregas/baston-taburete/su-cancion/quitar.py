"""Borra el logo del tenis izquierdo rellenando solo con el cuero de alrededor."""
import numpy as np, cv2
a=cv2.imread('foto-original.png');f=a.shape[1]/941
P=np.array([(116,212),(168,144),(378,232),(350,258),(282,252),(276,308),(224,304),(182,264),(128,250)],float)/7.5+(665,1480)
m=np.zeros(a.shape[:2],np.uint8);cv2.fillPoly(m,[np.round(P*f).astype(np.int32)],255);m=cv2.dilate(m,np.ones((5,5),np.uint8))
b=cv2.inpaint(a,m,7,cv2.INPAINT_TELEA)
# grano igual al del cuero
g=np.random.default_rng(1).normal(0,1.6,a.shape[:2])[...,None]
w=cv2.GaussianBlur((m>0).astype(float),(0,0),1.2)[...,None]
b=np.clip(a*(1-w)+(b+g)*w,0,255).astype(np.uint8)
cv2.imwrite('foto.png',b)
x0,y0,x1,y1=[int(v*f) for v in (665,1480,745,1545)]
cv2.imwrite('cmp.jpg',np.hstack([cv2.resize(i[y0:y1,x0:x1],(600,488),interpolation=cv2.INTER_CUBIC) for i in (a,b)]))
