import numpy as np,glob,csv,collections,json
from fk import *
P0={r['participant_id']:r for r in csv.DictReader(open('participants.tsv'),delimiter='\t')}
sm=lambda x,n=9:np.apply_along_axis(lambda v:np.convolve(np.pad(v,n//2,'edge'),np.ones(n)/n,'valid'),0,x)
res=collections.defaultdict(list)
for f in sorted(glob.glob('bvh/*.bvh')):
    t,s,r=f.split('/')[1][:-4].split('_')
    try:J,D=leer(f);N,P,G=fk(J,D,2)
    except Exception as e:print(f,repr(e)[:80]);continue
    g=(P0[s]['participant_group'],P0[s]['sex']);h=lambda n:sm(P[N[n]]/100)
    hip,cab=h('Hips'),h('Neck');v=lambda x:np.linalg.norm(np.gradient(x,axis=0),axis=1)*50
    tr=cab-hip;inc=np.degrees(np.arccos(tr[:,1]/np.linalg.norm(tr,axis=1)))
    rh,lh=h('RightHand'),h('LeftHand')
    d=dict(s=s,edad=P0[s]['age'],vmr=np.percentile(v(rh),99),vml=np.percentile(v(lh),99),vcab=np.percentile(v(cab),99),inc=np.percentile(inc,98))
    if t=='s01':
        y=hip[:,1];a,b=np.percentile(y,3),np.percentile(y,97);u=(y-a)/(b-a);A=[];B=[];i=0
        up=u>.5;x=np.flatnonzero(np.diff(up.astype(int)))
        for q in x:
            sube=not up[q];i0=q;i1=q
            lo,hi=(.05,.95)
            if sube:
                while i0>0 and u[i0]>lo:i0-=1
                while i1<len(u)-1 and u[i1]<hi:i1+=1
                A.append((i1-i0)/50)
            else:
                while i0>0 and u[i0]<hi:i0-=1
                while i1<len(u)-1 and u[i1]>lo:i1+=1
                B.append((i1-i0)/50)
        if A and B:d.update(sube=np.median(A),baja=np.median(B),n=len(A),vb=np.percentile(-np.gradient(y)*50,99),vs=np.percentile(np.gradient(y)*50,99))
    if t=='w01':
        w=v(hip*[1,0,1]);d['marcha']=np.percentile(w,75)
    res[(t,)+g].append(d)
out={}
for k in sorted(res):
    L=res[k];K=sorted({x for d in L for x in d}-{'s','edad'});out[' '.join(k)]={x:[round(float(np.median([d[x] for d in L if x in d])),2),round(float(np.min([d[x] for d in L if x in d])),2),round(float(np.max([d[x] for d in L if x in d])),2)] for x in K};print(k,len(L),{x:v for x,v in out[' '.join(k)].items()})
json.dump(out,open('medidas.json','w'),indent=1)
