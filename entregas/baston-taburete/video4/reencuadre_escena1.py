import cv2,numpy as np
Z=1.13;W,H=720,1280;cw,ch=W/Z,H/Z
def e(t,a,b):x=np.clip((t-a)/(b-a),0,1);return x*x*(3-2*x)
for i in range(71):
    k=e(i,6,24);x=(W-cw)*k;y=(H-ch)*.45
    M=np.float32([[Z,0,-x*Z],[0,Z,-y*Z]])
    cv2.imwrite('s1/o%d.png'%i,cv2.warpAffine(cv2.imread('s1/%d.png'%i),M,(W,H),flags=cv2.INTER_LANCZOS4))
cv2.imwrite('b1.jpg',np.hstack([cv2.resize(cv2.imread('s1/o%d.png'%i),(300,533)) for i in (0,8,16,24,32,42,70)]))
