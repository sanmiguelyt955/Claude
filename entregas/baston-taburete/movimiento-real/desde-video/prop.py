import json,csv,statistics as s
A={}
for g,f in(('m','../lic/ansur.csv'),('f','../lic/ansurf.csv')):
    R=list(csv.DictReader(open(f,encoding='latin1')));K={k.lower():k for k in R[0]};A[g]=[tuple(float(r[K[n]])/10 for n in('bicepscircumferenceflexed','forearmcircumferenceflexed','wristcircumference')) for r in R]
def ref(g,b):
    v=[x for x in A[g] if abs(x[0]-b)<.8];return s.mean(x[1] for x in v),s.pstdev([x[1] for x in v]),s.mean(x[2] for x in v),len(v)
for q,g in(('Papa','m'),('Hijo','m'),('Mama','f'),('Hija','f')):
    for l in open(f'med_{q}.txt'):
        if l.startswith('[{'):
            for r in json.loads(l):
                b=r['bm']*100;f=max(r['ante'][:7])*100;w=r['ante'][-1]*100
                m,d,wm,n=ref(g,b);print(q,r['pr'] and 'ajustado' or 'ahora','brazo %.1f antebrazo %.1f (real %.1f±%.1f, n=%d, %.1f desv) muneca %.1f (real %.1f) largo ante/brazo %.2f'%(b,f,m,d,n,(f-m)/d,w,wm,r['la']/r['lb']))
