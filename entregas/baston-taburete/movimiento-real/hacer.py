from conv import *
import json,sys
O='../ph/'
sale('bvh/r06_sub-d07_01.bvh',[(0,.02),(1.1,.38),(2.3,1.50),(2.8,1.72),(3.8,2.75),(4,2.86)],O+'g82.json')   # hombre, 75
sale('bvh/r06_sub-d39_01.bvh',[(0,.02),(1.1,.55),(2.3,1.95),(2.8,2.40),(3.8,3.55),(4,3.8)],O+'g72.json')   # mujer joven, 22
sale('bvh/r06_sub-d31_01.bvh',[(0,.02),(1.1,.35),(2.3,1.55),(2.8,1.75),(3.8,2.85),(4,3.0)],O+'g92.json')   # hombre joven, 24
f='bvh/s01_sub-d07_01.bvh'                                                                                    # hombre, 75
sale(f,[(0,1.50),(1.35,1.75),(5,1.76)],O+'ga.json');sale(f,[(0,2.68),(2.2,2.70),(4.3,3.22),(5,3.45)],O+'gb.json')
a,b=json.load(open(O+'ga.json')),json.load(open(O+'gb.json'));F=[]
for i,(x,y) in enumerate(zip(a['f'],b['f'])):
    t=i/48;u=min(1,max(0,(t-1.25)/1.1));u=u*u*(3-2*u);m=lambda p,q:[p_*(1-u)+q_*u for p_,q_ in zip(p,q)]
    F.append(dict(q={k:m(x['q'][k],y['q'][k]) if np.dot(x['q'][k],y['q'][k])>=0 else m(x['q'][k],[-v for v in y['q'][k]]) for k in x['q']},hip=m(x['hip'],y['hip']),p={k:m(x['p'][k],y['p'][k]) for k in x['p']}))
json.dump(dict(fps=48,alto=a['alto'],f=F),open(O+'g81.json','w'))
for k in ['81','82','72','92']:
    d=json.load(open(O+f'g{k}.json'));print(k,len(d['f']),round(d['alto'],2),[[round(v,2) for v in d['f'][min(i,len(d['f'])-1)]['hip'][1:]] for i in range(0,len(d['f']),24)])
