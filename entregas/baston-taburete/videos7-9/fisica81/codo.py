import json,sys,numpy as np
for n in sys.argv[1:]:
    R=json.load(open(f'../ph/tray{n}.json'))['f'];o=[]
    for l in 'lr':
        B=np.array([r['b'+l] for r in R]);u,w=B[:,1]-B[:,0],B[:,2]-B[:,1];f=np.degrees(np.arccos((u*w).sum(1)/np.linalg.norm(u,axis=1)/np.linalg.norm(w,axis=1)));e=np.degrees(np.arccos(-u[:,2]/np.linalg.norm(u,axis=1)));o.append(f"{l} codo {f.min():.0f}-{f.max():.0f} brazo {e.max():.0f} err")
    print(n,o,'tronco max',round(max((r['rp']+r['lum'][2])*57.3 for r in R)))
