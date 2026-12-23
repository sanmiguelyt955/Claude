import cv2,numpy as np
P='f4/%d.png';R=168
z=lambda pts:np.array([[x/1.3125+300,y/1.3125+560] for x,y in pts],np.int32)
ref=cv2.imread(P%R);H,W=ref.shape[:2]
polys=[[(100,76),(205,76),(214,92),(214,112),(196,130),(207,284),(222,296),(224,400),(232,515),(240,530),(240,558),(268,780),(268,834),(190,834),(190,790),(200,775),(192,600),(174,560),(174,530),(186,520),(188,480),(195,440),(190,408),(180,385),(178,350),(160,320),(152,288),(176,284),(166,130),(102,122)]]
m=np.zeros((H,W),np.uint8)
for p in polys:cv2.fillPoly(m,[z(p)],255)
m=cv2.dilate(m,np.ones((5,5),np.uint8))
import onnxruntime as ort
net=ort.InferenceSession('lama.onnx',providers=['CPUExecutionProvider']);print([(i.name,i.shape) for i in net.get_inputs()])
def lama(im,m):
    x0,y0,s=160,600,512;r=im.copy()
    for y0 in (560,760):  # dos ventanas a tamano real
        y1=y0+s;im2=r[y0:y1,x0:x0+s];mm=m[y0:y1,x0:x0+s]
        a=im2[:,:,::-1].transpose(2,0,1)[None].astype(np.float32)/255;b=(mm>0).astype(np.float32)[None,None]
        o=net.run(None,{net.get_inputs()[0].name:a,net.get_inputs()[1].name:b})[0][0].transpose(1,2,0)
        o=np.clip(o*(255 if o.max()<=2 else 1),0,255).astype(np.uint8)[:,:,::-1]
        k=mm>0;im2[k]=o[k]
        if y0==560:m=m.copy()
    return r
fill=lama(ref,m);cv2.imwrite('fill.png',fill)
g=lambda i:cv2.cvtColor(i,cv2.COLOR_BGR2GRAY)
def loc(fr,c,s,rad=22):
    x,y=c;w,h=s;t=g(ref)[y-h:y+h,x-w:x+w];a=g(fr)[y-h-rad:y+h+rad,x-w-rad:x+w+rad]
    q=cv2.matchTemplate(a,t,cv2.TM_CCOEFF_NORMED);_,v,_,l=cv2.minMaxLoc(q);return x+l[0]-rad,y+l[1]-rad,v
A=z([(160,103)])[0];B=z([(207,543)])[0];C=z([(230,800)])[0]
import sys
W0,W1=int(sys.argv[1]),int(sys.argv[2]);YS=800
def negro(im,M):
    # restos de tela negra junto a la mano
    k=np.zeros((H,W),np.uint8);k[790:890,405:462]=255;k=cv2.warpAffine(k,M,(W,H))
    d=(im.max(2)<62).astype(np.uint8)*255
    return cv2.dilate(cv2.bitwise_and(k,d),np.ones((7,7),np.uint8))
def una(im,m):
    x0,y0,s=160,500,512;q=im[y0:y0+s,x0:x0+s];mm=m[y0:y0+s,x0:x0+s]
    a=q[:,:,::-1].transpose(2,0,1)[None].astype(np.float32)/255;b=(mm>0).astype(np.float32)[None,None]
    o=net.run(None,{net.get_inputs()[0].name:a,net.get_inputs()[1].name:b})[0][0].transpose(1,2,0)
    o=np.clip(o*(255 if o.max()<=2 else 1),0,255)[:,:,::-1];w=cv2.GaussianBlur(mm,(5,5),0)[...,None]/255.
    r=im.copy();r[y0:y0+s,x0:x0+s]=(q*(1-w)+o*w).astype(np.uint8);return r
for i in range(W0,W1):
    fr=cv2.imread(P%i);p=[loc(fr,A,(30,16)),loc(fr,B,(18,14)),loc(fr,C,(22,16))]
    M,_=cv2.estimateAffinePartial2D(np.float32([A,B,C]),np.float32([q[:2] for q in p]))
    mw=cv2.warpAffine(m,M,(W,H));wf=cv2.warpAffine(fill,M,(W,H),flags=cv2.INTER_LANCZOS4)
    low=mw.copy();low[:YS+90]=0;wm=cv2.GaussianBlur(low,(5,5),0)[...,None]/255.
    x=(fr*(1-wm)+wf*wm).astype(np.uint8)
    up=mw.copy();up[YS+90:]=0;up=cv2.bitwise_or(up,negro(fr,M))
    cv2.imwrite('f4/o%d.png'%i,una(x,up))
