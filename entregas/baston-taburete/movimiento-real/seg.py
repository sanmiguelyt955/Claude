import numpy as np,glob,csv,collections,sys
from fk import *
from concurrent.futures import ProcessPoolExecutor
P0={r['participant_id']:r for r in csv.DictReader(open('participants.tsv'),delimiter='\t')}
def uno(f):
    t,s,r=f.split('/')[1][:-4].split('_');J,D=leer(f);N,P,G=fk(J,D,4);h=lambda n:P[N[n]]/100
    tr=h('Neck')-h('Hips');inc=np.degrees(np.arccos(tr[:,1]/np.linalg.norm(tr,axis=1)));inc=np.convolve(np.pad(inc,4,'edge'),np.ones(9)/9,'valid')
    b=np.percentile(inc,10);m=np.percentile(inc,99)
    if m-b<15:return
    u=(inc-b)/(m-b);R=[];i=1
    while i<len(u):
        if u[i-1]<.6<=u[i]:
            a=i
            while a>0 and u[a]>.1:a-=1
            c=i
            while c<len(u)-1 and u[c+1]>=u[c]-.002:c+=1
            e=c
            while e<len(u)-1 and u[e]>.1:e+=1
            R.append((round(a/25,2),round((c-a)/25,2),round((e-c)/25,2),round(float(inc[a:e+1].max()),0)));i=e
        i+=1
    if R:return (t,P0[s]['participant_group'],P0[s]['sex'],s,P0[s]['age'],len(R),float(np.median([x[1] for x in R])),float(np.median([x[2] for x in R])),float(np.median([x[3] for x in R])),R[:3])
with ProcessPoolExecutor(4) as e:L=[x for x in e.map(uno,sorted(glob.glob('bvh/r06*')+glob.glob('bvh/e04*'))) if x]
g=collections.defaultdict(list)
for x in L:g[x[:3]].append(x);print(*x[:9],x[9])
for k in sorted(g):print(k,len(g[k]),'bajar',np.round(np.median([x[6] for x in g[k]]),2),'subir',np.round(np.median([x[7] for x in g[k]]),2),'tronco',np.median([x[8] for x in g[k]]))
