"""Hoja con 2 a 6 cuadros de CADA plano y duracion de cada uno. Uso: desde una carpeta con v/<id>.mp4 y h/ -> python3 planos_por_corte.py <id>. Se le escapan cortes entre tomas muy parecidas."""
import subprocess,sys,cv2,numpy as np,os
from PIL import Image,ImageDraw
k=sys.argv[1];c=cv2.VideoCapture(f'v/{k}.mp4');fps=c.get(5);F=[];S=[]
while 1:
    o,f=c.read()
    if not o:break
    h,w=f.shape[:2];F.append(cv2.resize(f,(230,int(230*h/w))));S.append(cv2.cvtColor(cv2.resize(f,(48,85)),cv2.COLOR_BGR2HSV).astype(float))
H=[cv2.normalize(cv2.calcHist([s.astype('uint8')],[0,1,2],None,[12,6,6],[0,180,0,256,0,256]),None).flatten() for s in S]
d=[0]+[np.abs(S[i][...,2]-S[i-1][...,2]).mean() for i in range(1,len(S))];hh=[1]+[cv2.compareHist(H[i],H[i-1],cv2.HISTCMP_CORREL) for i in range(1,len(S))]
cu=[0]
for i in range(1,len(S)):
    m=np.median(d[max(1,i-8):i+9])
    if d[i]>18 and d[i]>3*m and hh[i]<.93 and i-cu[-1]>fps*.25:cu.append(i)
cu.append(len(S));n=len(cu)-1;T=[round((cu[i+1]-cu[i])/fps,2) for i in range(n)]
print(k,'dur',round(len(S)/fps,1),'planos',n,T)
ih=F[0].shape[0];cel=[]
for a,b in zip(cu,cu[1:]):
    m=max(2,min(6,round((b-a)/fps/.5)));
    for j in range(m):
        q=int(a+(b-a-1)*(j+.3)/(m-.4 if m>1 else 1));q=min(b-1,q);im=Image.fromarray(F[q][...,::-1]);dr=ImageDraw.Draw(im);dr.rectangle([0,ih-18,75,ih],fill='red' if j==0 else 'black');dr.text((3,ih-15),f'P{cu.index(a)+1} {q/fps:.2f}s',fill='white');cel.append(im)
co=8;R=-(-len(cel)//co);o=Image.new('RGB',(co*230,R*ih))
for i,im in enumerate(cel):o.paste(im,(i%co*230,i//co*ih))
o.save(f'h/{k}.jpg',quality=88)
