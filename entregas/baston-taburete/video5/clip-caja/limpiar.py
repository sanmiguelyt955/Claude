"""Quita la caja mal puesta del plano 2 (fotogramas 48-95) con muro y piso del mismo clip. No toca a las personas."""
import subprocess,numpy as np,cv2,sys
W,H=720,1280;ent,sal=sys.argv[1:3]
F=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',ent,'-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout,np.uint8).reshape(-1,H,W,3)
P=F[92].astype(np.float32);pl=P.copy();a,b=340,412
def poner(x0,x1,y0,y1,f):
    for x in range(x0,x1):
        s=f(x);pl[y0:y1,x]=P[y0:y1,s]
esp=lambda x:(lambda k:a+k if k<b-a else 2*(b-a)-1-k+a)((x-54)%(2*(b-a)))
poner(0,146,672,930,esp)          # muro y piso detras de la caja, espejado hacia el borde
g=P[840:926,316:412];lx=172-96
pi=pl.copy();pi[840:926,lx:172]=g;m=np.zeros((H,W),np.float32);m[846:918,lx+14:168]=1;m=cv2.GaussianBlur(m,(0,0),3)[...,None];pl=pl*(1-m)+pi*m
M=np.zeros((H,W),np.float32);M[684:888,0:138]=1;M[850:915,50:167]=1
s=cv2.GaussianBlur(M,(0,0),2.2);s[:, 170:]=0;s[690:850,150:]=0;s=s[...,None]
r=np.random.default_rng(1);out=[]
for i in range(48,96):
    f=F[i].astype(np.float32);d=(f[560:660,10:80]-P[560:660,10:80]).mean((0,1))
    c=np.clip(f*(1-s)+(pl+d+r.normal(0,1.2,(H,W,1)))*s,0,255).astype(np.uint8)
    k=1.1;w,h=int(W/k),int(H/k);x,y=20,70;out.append(cv2.resize(c[y:y+h,x:x+w],(W,H),interpolation=cv2.INTER_LANCZOS4))
p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','720x1280','-r','24','-i','-','-i',ent,'-map','0:v','-map','1:a','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-c:a','copy',sal],stdin=subprocess.PIPE)
for q in list(F[:48])+out:p.stdin.write(q.tobytes())
p.stdin.close();p.wait()
z=lambda f:cv2.resize(f[600:1000,0:400],None,fx=1.6,fy=1.6)
cv2.imwrite('l.jpg',np.hstack([out[4],out[30],np.vstack([z(out[4]),z(out[30])])]))
