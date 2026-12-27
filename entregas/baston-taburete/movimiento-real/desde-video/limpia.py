import json,numpy as np
from scipy.signal import butter,filtfilt
d=json.load(open('seg/abre.json'));F=d['f'];fps=d['fps']
ok=[i for i,o in enumerate(F) if o['pose'] and len(o['hand'])>=2 and 0.1<o['pose'][0][27][1]/1080 and o['pose'][0][27][1]>900]
print('utiles',ok[0],ok[-1],len(ok))
I=np.arange(ok[0],ok[-1]+1);P=np.full((len(I),33,2),np.nan);H=np.full((len(I),2,21,2),np.nan)
for i in ok:
    o=F[i];k=i-ok[0];P[k]=np.array(o['pose'][0])[:,:2]
    for h in o['hand']:
        h=np.array(h)[:,:2];c=h.mean(0);s=0 if np.hypot(*(c-P[k,15]))<np.hypot(*(c-P[k,16])) else 1;H[k,s]=h
def rel(a):
    a=a.reshape(len(a),-1)
    for j in range(a.shape[1]):
        v=np.isfinite(a[:,j]);a[:,j]=np.interp(np.arange(len(a)),np.where(v)[0],a[v,j])
    return a
b,a=butter(2,4.5/(fps/2));f=lambda x:filtfilt(b,a,rel(x.copy()),axis=0,padlen=9).reshape(x.shape)
Ps,Hs=f(P),f(H)
print('temblor quitado px (rms) muñecas',np.nanstd((P-Ps)[:,15:17],axis=0).round(2).tolist())
pie=Ps[:,[29,30,31,32],1].mean();nariz=Ps[:,0].mean(0);print('pies',pie,'nariz',nariz,'hombros',Ps[0,11],Ps[0,12],'cadera',Ps[0,23],Ps[0,24],'codos',Ps[0,13],Ps[0,14])
esc=(pie-nariz[1])/1.63;print('px/m',esc)
con=Hs[:,:,[5,9,13,17,6,10,14,18]].mean(2)
for k in range(0,len(I),5):print(k,'mango',con[k,0].round(),'asiento',con[k,1].round(),'sep m',round(np.hypot(*(con[k,0]-con[k,1]))/esc,3),'codoI',Ps[k,13].round(),'codoD',Ps[k,14].round())
np.savez('abre.npz',P=Ps,H=Hs,con=con,esc=esc,pie=pie,fps=fps)
