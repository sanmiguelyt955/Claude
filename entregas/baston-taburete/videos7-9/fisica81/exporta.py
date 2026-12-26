import json,sys
r=json.load(open(sys.argv[1]));t0=float(sys.argv[2]);import numpy as np
T=np.array([x['t'] for x in r]);f=[]
for i in range(97*2):
    t=t0+i/48;k=min(len(r)-1,int(np.searchsorted(T,t)));x=r[k];f.append(dict(q=x['q'],c=x['caja']))
json.dump(dict(fps=48,pie=0.0,f=f),open('../ph/tray81.json','w'))
