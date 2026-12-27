import json,glob,numpy as np
from scipy.signal import savgol_filter as sg
r=[]
for f in glob.glob('c85/med*.json'):r+=json.load(open(f))
r.sort();C=[x[1][1] for x in r];e=np.array([c[0] for c in C]);print('n',len(C),'codos',e.min(0).round(),e.max(0).round(),'mano-mango',min(c[1] for c in C),max(c[1] for c in C),'inclinacion max',max(c[3] for c in C))
k=np.array([c[2] for c in C]);print('baja de',np.where(k>.03)[0][0]/24,'a',np.where(k>.98)[0][0]/24,'s')
for n,i in(('pie i',4),('pie d',5),('cadera i',6),('mano i',8),('mano d',9),('cabeza',10),('codo i',11),('codo d',12)):
    p=np.array([c[i] for c in C]);s=np.linalg.norm(np.diff(p,axis=0),axis=1)*24;t=np.linalg.norm(p-sg(p,7,3,axis=0),axis=1)*1000;print(n,'vel max %.2f m/s recorrido %.2f temblor max %.1f mm (cuadro %d)'%(s.max(),s.sum()/24,t.max(),t.argmax()))
