import numpy as np,json
d=np.load('abre.npz');P,con,e=d['P'],d['con'],float(d['esc']);n=len(P)
mid=(P[:,11]+P[:,12])/2;m=lambda a:np.stack([(a[...,0]),-(a[...,1])],-1)/e
rel=lambda a:m(a-mid)            # respecto al centro de hombros, x=izq de la persona
sep=np.hypot(*(con[:,0]-con[:,1]).T)/e;i0=sep.argmin();k=np.clip((sep-sep.min())/(sep[-1]-sep.min()),0,1);k[:i0]=0;k=np.maximum.accumulate(k)
from scipy.ndimage import gaussian_filter1d
k=gaussian_filter1d(k,3.2,mode='nearest');k=(k-k[0])/(k[-1]-k[0])
L1,L2=.30,.255;cod=[]
for h,c in((11,13),(12,14)):
    q=(P[:,c]-P[:,h])/e;z=np.sqrt(np.maximum(.0004,L1**2-(q**2).sum(1)));cod.append(np.c_[q[:,0],-q[:,1],z])
hom=(P[:,11]-P[:,12]);inc=np.arctan2(hom[:,1],hom[:,0]);cad=(P[:,23]+P[:,24])/2
f=[dict(m=m(con[i,0]-mid[i]).tolist(),s=m(con[i,1]-mid[i]).tolist(),k=float(k[i]),cl=cod[0][i].tolist(),cr=cod[1][i].tolist(),inc=float(inc[i]),lat=float((mid[i,0]-cad[i,0])/e),nz=((P[i,0]-mid[i])/e).tolist()) for i in range(n)]
json.dump(dict(fps=float(d['fps']),f=f),open('/tmp/claude-0/s/880925495918/scratchpad/ph/abre84.json','w'))
print(n,'k',k[::5].round(2),'inc',np.degrees(inc[[0,-1]]).round(1),'lat',f[0]['lat'],f[-1]['lat'],'codo z',cod[0][[0,-1],2],cod[1][[0,-1],2])
print('mango',np.round([f[0]['m'],f[-1]['m']],3).tolist(),'asiento',np.round([f[0]['s'],f[-1]['s']],3).tolist())
