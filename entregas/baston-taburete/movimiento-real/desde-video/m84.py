import json,glob,numpy as np
r=[]
for f in glob.glob('c84/med*.json'):r+=json.load(open(f))
r.sort();C=[x[1][1] for x in r];g=lambda k:np.array([c[k] for c in C])
print('n',len(C),'codo izq',g(0).min().round(),g(0).max().round(),'der',g(1).min().round(),g(1).max().round(),'| agarre izq',g(2).min().round(3),g(2).max().round(3),'der',g(3).min().round(3),g(3).max().round(3),'| holgura min',g(15).min().round(3),'| pata mas baja',g(11).min().round(2))
for n,k in(('mano izq',12),('mano der',13),('cabeza',14)):
    p=np.array([c[k] for c in C]);v=np.diff(p,axis=0)*24;s=np.linalg.norm(v,axis=1);d=np.diff(p,axis=0)*1000
    rev=0
    for j in range(3):
        q=d[:,j];z=q[np.abs(q)>.8];rev+=int((np.sign(z[1:])!=np.sign(z[:-1])).sum())
    from scipy.signal import savgol_filter as sg
    tem=np.linalg.norm(p-sg(p,7,3,axis=0),axis=1)*1000
    print(n,'vel max %.2f m/s, recorrido %.2f m, temblor rms %.2f mm, max %.2f mm, cambios de sentido %d'%(s.max(),s.sum()/24,np.sqrt((tem**2).mean()),tem.max(),rev))
