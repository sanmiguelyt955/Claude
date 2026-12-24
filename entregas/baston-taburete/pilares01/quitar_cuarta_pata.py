import cv2,numpy as np,onnxruntime as ort,subprocess
from concurrent.futures import ThreadPoolExecutor
W,H=720,1280;R=180;F=list(ThreadPoolExecutor(4).map(lambda i:cv2.imread(f'tf/{i}.png'),range(312)));ref=F[R]
d=[0]+[float(np.abs(cv2.resize(F[i],(90,160)).astype(int)-cv2.resize(F[i-1],(90,160))).mean()) for i in range(1,312)]
C=[i for i in range(312) if d[i]>9];print('cortes',[(i,round(i/24,3),round(d[i],1)) for i in C])
f=lambda x,y:(40+x/1.5,700+y/1.5)
net=ort.InferenceSession('../d2/lama.onnx',providers=['CPUExecutionProvider']);x0,y0,s=8,760,512
g=lambda i:cv2.cvtColor(i,cv2.COLOR_BGR2GRAY)
def prep(R,poli,pts):
    ref=F[R];m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.int32([f(*p) for p in poli])],255);m=cv2.dilate(m,np.ones((5,5),np.uint8))
    q=ref[y0:y0+s,x0:x0+s];mm=m[y0:y0+s,x0:x0+s]
    o=net.run(None,{'image':q[:,:,::-1].transpose(2,0,1)[None].astype(np.float32)/255,'mask':(mm>0).astype(np.float32)[None,None]})[0][0].transpose(1,2,0)
    o=np.clip(o*(255 if o.max()<=2 else 1),0,255).astype(np.uint8)[:,:,::-1];fill=ref.copy();fill[y0:y0+s,x0:x0+s][mm>0]=o[mm>0]
    return ref,m,fill,[tuple(map(int,f(*p))) for p in pts]
A=prep(149,[(320,311),(352,311),(345,700),(352,752),(302,752),(309,700)],[(334,288),(326,410),(327,720)])
B=prep(180,[(321,289),(353,289),(343,680),(352,726),(300,726),(310,680)],[(334,265),(326,398),(326,698)])
def loc(fr,ref,c,w,h,r=26):
    x,y=c;a=g(fr)[y-h-r:y+h+r,x-w-r:x+w+r];k=cv2.matchTemplate(a,g(ref)[y-h:y+h,x-w:x+w],cv2.TM_CCOEFF_NORMED);_,v,_,l=cv2.minMaxLoc(k);return x+l[0]-r,y+l[1]-r,v
a=min(C,key=lambda i:abs(i-143));b=min(C,key=lambda i:abs(i-217));print('tramo',a,b)
pr=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 720x1280 -r 24 -i - -i toma-fondo.mp4 -map 0:v -map 1:a -c:v libx264 -crf 12 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 256k fondo-b.mp4'.split(),stdin=subprocess.PIPE);S=[]
for i in range(312):
    im=F[i]
    if a<=i<b:
        ref,m,fill,P=A if i<156 else B;p=[loc(im,ref,c,14,14) for c in P];M,_=cv2.estimateAffinePartial2D(np.float32(P),np.float32([z[:2] for z in p]))
        w=cv2.GaussianBlur(cv2.warpAffine(m,M,(W,H)),(5,5),0)[...,None]/255.;im=(im*(1-w)+cv2.warpAffine(fill,M,(W,H),flags=cv2.INTER_LANCZOS4)*w).astype(np.uint8)
        if i in(a,a+2,a+5,a+10,a+11,a+18,200):S.append(im[700:1280,20:460]);print(i,[round(float(z[2]),2) for z in p])
    pr.stdin.write(im.tobytes())
pr.stdin.close();pr.wait();cv2.imwrite('pata.jpg',np.hstack(S))
