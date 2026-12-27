"""Quita la correa que Muse deja en las puntas (cuadros 22-38): copia el tramo de tubo de mas arriba."""
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
c=np.array([307.,838.])
for n in range(22,40):
    im=Image.open(f'fr/{n+1:03d}.png').convert('RGB');a=np.asarray(im).astype(float);L=a.mean(2)
    x0,y0=int(c[0]-34),int(c[1]-28);w=L[y0:y0+60,x0:x0+68]<62
    lab,k=nd.label(w);
    if not k:print(n,'sin correa');continue
    t=nd.sum(w,lab,range(1,k+1));i=int(np.argmax(t))+1
    if t[i-1]<150:print(n,'pequena',t[i-1]);continue
    ys,xs=np.where(lab==i);nc=np.array([x0+xs.mean(),y0+ys.mean()])
    m=np.zeros(L.shape);m[y0:y0+60,x0:x0+68][lab==i]=1
    m=nd.binary_dilation(m,iterations=5).astype(float);m=nd.gaussian_filter(m,1.6)[...,None]
    d=np.array([-.40,.917])*36
    s=nd.shift(a,(d[1],d[0],0),order=1,mode='nearest')
    Image.fromarray(np.clip(a*(1-m)+s*m,0,255).astype('uint8')).save(f'fx/{n+1:03d}.png');print(n,nc.round(),int(t[i-1]));c=nc
