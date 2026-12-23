import cv2,numpy as np,onnxruntime as ort,subprocess
W,H=720,1280;R=172;ref=cv2.imread(f't6/{R}.png')
f=lambda x,y:((x-920)*720/460,y*720/460)
m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.int32([f(1188,524),f(1201,524),f(1202,594),f(1204,700),f(1207,737),f(1184,737),f(1184,700),f(1185,612),f(1185,594)])],255);m=cv2.dilate(m,np.ones((5,5),np.uint8))
net=ort.InferenceSession('lama.onnx',providers=['CPUExecutionProvider']);x0,y0,s=200,700,512
q=ref[y0:y0+s,x0:x0+s];mm=m[y0:y0+s,x0:x0+s]
o=net.run(None,{'image':q[:,:,::-1].transpose(2,0,1)[None].astype(np.float32)/255,'mask':(mm>0).astype(np.float32)[None,None]})[0][0].transpose(1,2,0)
o=np.clip(o*(255 if o.max()<=2 else 1),0,255).astype(np.uint8)[:,:,::-1];fill=ref.copy();fill[y0:y0+s,x0:x0+s][mm>0]=o[mm>0]
g=lambda i:cv2.cvtColor(i,cv2.COLOR_BGR2GRAY)
def loc(fr,c,w,h,r=26):
    x,y=c;a=g(fr)[y-h-r:y+h+r,x-w-r:x+w+r];k=cv2.matchTemplate(a,g(ref)[y-h:y+h,x-w:x+w],cv2.TM_CCOEFF_NORMED);_,v,_,l=cv2.minMaxLoc(k);return x+l[0]-r,y+l[1]-r,v
P=[tuple(map(int,f(1193,601))),tuple(map(int,f(1195,718))),tuple(map(int,f(1186,398)))]
pr=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 720x1280 -r 24 -i - -i c6.mp4 -map 0:v -map 1:a -c:v libx264 -crf 12 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 256k c6b.mp4'.split(),stdin=subprocess.PIPE)
S=[]
for i in range(312):
    im=cv2.imread(f't6/{i}.png')
    if 143<=i<=202:
        p=[loc(im,c,16,16) for c in P];M,_=cv2.estimateAffinePartial2D(np.float32(P),np.float32([a[:2] for a in p]))
        w=cv2.GaussianBlur(cv2.warpAffine(m,M,(W,H)),(5,5),0)[...,None]/255.;im=(im*(1-w)+cv2.warpAffine(fill,M,(W,H),flags=cv2.INTER_LANCZOS4)*w).astype(np.uint8)
        if i in(143,155,172,190,202):S.append(im[500:1240,:]);print(i,[round(float(a[2]),2) for a in p])
    pr.stdin.write(im.tobytes())
pr.stdin.close();pr.wait();cv2.imwrite('b6.jpg',cv2.resize(np.hstack(S),None,fx=.55,fy=.55))
