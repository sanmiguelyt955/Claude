import numpy as np,glob,csv,collections
from fk import *
from concurrent.futures import ProcessPoolExecutor
P0={r['participant_id']:r for r in csv.DictReader(open('participants.tsv'),delimiter='\t')}
def uno(f):
    t,s,_=f.split('/')[1][:-4].split('_');J,D=leer(f);N,P,G=fk(J,D,10);h=lambda n:P[N[n]]/100
    o=[]
    for L in ['Right','Left']:
        S,E,W=h(L+'Arm'),h(L+'ForeArm'),h(L+'Hand');a=E-S;b=W-E;la=np.linalg.norm(a,axis=1);lb=np.linalg.norm(b,axis=1)
        fl=np.degrees(np.arccos(np.clip((a*b).sum(1)/la/lb,-1,1)));r=np.linalg.norm(W-S,axis=1)/(la+lb)
        # sentido: el antebrazo dobla hacia delante del cuerpo (componente z del cuerpo) respecto a la recta hombro-muneca
        fw=G[N['Spine2']][:,:,2];rec=(W-S)/np.linalg.norm(W-S,axis=1)[:,None];d=(E-S)-((E-S)*rec).sum(1)[:,None]*rec;atras=(d*fw).sum(1)
        bajo=W[:,1]-h('Hips')[:,1]
        i=np.argsort(bajo)[:max(5,len(bajo)//20)] if t in('r06','e04') else np.arange(len(fl))
        o+=[np.percentile(fl,2),np.median(fl[i]),np.median(r[i]),np.percentile(r,98),np.mean(atras[fl>15]<0) if (fl>15).any() else np.nan]
    return (t,P0[s]['participant_group'],P0[s]['sex'],s)+tuple(o)
fs=[f for t in ['r06','e04','u01','w01'] for f in sorted(glob.glob(f'bvh/{t}_*_01.bvh'))]
with ProcessPoolExecutor(4) as e:L=list(e.map(uno,fs))
g=collections.defaultdict(list)
for x in L:g[x[:2]].append(x[4:])
print('tarea grupo | der: codo minimo, codo al llegar abajo, alcance/brazo al llegar, alcance max, codo detras | izq igual')
for k in sorted(g):print(k,len(g[k]),np.round(np.nanmedian(np.array(g[k]),axis=0),2).tolist())
