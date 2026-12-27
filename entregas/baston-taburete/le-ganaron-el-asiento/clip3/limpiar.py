"""Quita la cuarta pata fantasma (clona pavimento de al lado) y las rayas del tenis."""
import cv2,numpy as np
a=cv2.imread('foto.png');b=a.astype(np.float32);H,W=a.shape[:2]
m=np.zeros((H,W),np.uint8)
P=np.array([(322,1299),(330,1311),(363,1350),(378,1369),(378,1379),(360,1379),(355,1361),(326,1328),(316,1304)],np.float32)
cv2.fillPoly(m,[(P*8).round().astype(np.int32)],1,cv2.LINE_8,3)
src=cv2.warpAffine(b,np.float32([[1,0,-48],[0,1,4]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
# igualar luz con el pavimento vecino de la izquierda
bl=lambda i:cv2.GaussianBlur(i,(0,0),9)
z=np.zeros((H,W),np.float32);z[1325:1395,322:350]=1
dif=(b[z>0].mean(0)-src[m>0].mean(0));src+=dif*.8
al=cv2.GaussianBlur(m.astype(np.float32),(0,0),.9)[...,None];b=b*(1-al)+src*al
o=np.clip(b,0,255).astype(np.uint8)
M=np.zeros((H,W),np.uint8)
for L,g in(([(896,1272.5),(901,1278),(908.5,1288.5)],6),([(906,1262.5),(907,1269),(911.5,1277),(915.5,1284)],6),([(907,1288.5),(915.5,1284.5)],4)):
    cv2.polylines(M,[(np.array(L)*8).round().astype(np.int32)],False,255,g,cv2.LINE_8,3)
q=o.astype(np.float32);mx=q.max(2);sat=mx-q.min(2)
ok=((mx>188)&(sat<26)&(M==0));zz=np.zeros((H,W),bool);zz[1256:1290,880:926]=1;ok=(ok&zz).astype(np.float32)
f=np.zeros_like(q);w=np.zeros((H,W),np.float32)
for sg,k in((2,1.),(5,.05)):f+=k*cv2.GaussianBlur(q*ok[...,None],(0,0),sg);w+=k*cv2.GaussianBlur(ok,(0,0),sg)
f/=np.maximum(w,1e-6)[...,None];n=cv2.GaussianBlur(np.random.default_rng(3).normal(0,1,(H,W)).astype(np.float32),(0,0),.8);f+=(n/n.std()*1.8)[...,None]
al=cv2.GaussianBlur((M>0).astype(np.float32),(0,0),.7)[...,None];q=q*(1-al)+f*al
o=np.clip(q,0,255).astype(np.uint8);cv2.imwrite('foto2.png',o)
v=lambda i,b,f:cv2.resize(i[b[1]:b[3],b[0]:b[2]],None,fx=f,fy=f,interpolation=cv2.INTER_CUBIC)
A=(290,1280,450,1420);B=(820,1230,941,1320)
cv2.imwrite('l.jpg',np.vstack([np.hstack([v(a,A,5),v(o,A,5)]),cv2.copyMakeBorder(np.hstack([v(a,B,5),v(o,B,5)]),0,0,0,1600-1210,cv2.BORDER_CONSTANT)]))
