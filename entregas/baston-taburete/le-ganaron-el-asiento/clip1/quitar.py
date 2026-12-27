import cv2,numpy as np
a=cv2.imread('foto.png');x0,y0,x1,y1=760,915,870,1005
r=a[y0:y1,x0:x1];g=r.max(2)
m=np.zeros(g.shape,np.uint8);m[:]=0
z=np.zeros_like(m);z[30:70,36:80]=1
m[(g<78)&(z==1)]=255
n,l,s,_=cv2.connectedComponentsWithStats(m);
if n>1:m=(l==1+int(np.argmax(s[1:,4]))).astype(np.uint8)*255
print('area',int((m>0).sum()),s[1:,:].tolist()[:5])
m=cv2.dilate(m,np.ones((5,5),np.uint8))
M=np.zeros(a.shape[:2],np.uint8);M[y0:y1,x0:x1]=m
b=cv2.inpaint(a,M,4,cv2.INPAINT_TELEA);cv2.imwrite('foto2.png',b)
v=lambda i:cv2.resize(i[y0:y1,x0:x1],None,fx=7,fy=7,interpolation=cv2.INTER_CUBIC)
k=a.copy();k[M>0]=(0,0,255);cv2.imwrite('q.jpg',np.hstack([v(a),v(k),v(b)]))
