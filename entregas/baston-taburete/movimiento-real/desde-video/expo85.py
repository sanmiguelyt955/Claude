import json,numpy as np
from scipy.signal import butter,filtfilt
from scipy.ndimage import gaussian_filter1d as gf
d=json.load(open('seg/sienta.json'));F=d['f'];fps=d['fps'];a,b=8,56
P=np.array([np.array(F[i]['pose'][0])[:,:2] for i in range(a,b)]);W=np.array([F[i]['world'][0] for i in range(a,b)])
B=butter(2,4/(fps/2));f=lambda x:filtfilt(*B,x.reshape(len(x),-1),axis=0,padlen=12).reshape(x.shape);P,W=f(P),f(W)
e=590.;L=.415;pie=P[:,[27,28],1].mean()
cad=(P[:,23]+P[:,24])/2;hom=(P[:,11]+P[:,12])/2
wt=(W[:,11]+W[:,12]-W[:,23]-W[:,24])/2;lean=np.degrees(np.arctan2(-wt[:,2],-wt[:,1]));lat=np.degrees(np.arctan2(hom[:,0]-cad[:,0],cad[:,1]-hom[:,1]))
def seg(p,q):
    v=(P[:,q]-P[:,p])/e;return np.sqrt(np.maximum(0,L**2-(v**2).sum(1)))
rz=np.stack([seg(27,25),seg(28,26)],1);cz=rz-np.stack([seg(25,23),seg(26,24)],1)
y=(pie-cad[:,1])/e;k=(y[0]-y)/(y[0]-y[-8:].mean());k=np.clip(k,0,1)
mw=P[:,16];c2=(P[:,26]-P[:,24]);r=((mw-P[:,24])/e)
print('lean',lean[::6].round(1),'lat',lat[::6].round(1));print('altura cadera',y[::6].round(3),'k',k[::6].round(2));print('cad z',cz.mean(1)[::6].round(2),'rod z',rz.mean(1)[::6].round(2));print('mano der-cad',r[::6].round(2).tolist())
x0=P[:,[27,28],0].mean()
json.dump(dict(fps=fps,f=[dict(k=float(k[i]),x=float((cad[i,0]-x0)/e),lean=float(lean[i]),lat=float(lat[i]),kl=((P[i,25]-P[i,27])/e).tolist(),kr=((P[i,26]-P[i,28])/e).tolist(),r=r[i].tolist(),nz=float((P[i,0,0]-hom[i,0])/e)) for i in range(len(P))],ab=float((P[0,27,0]-P[0,28,0])/e)),open('../ph/sienta85.json','w'))
