import json,sys,numpy as np
D=json.load(open(sys.argv[1]));o0=int(sys.argv[2]) if len(sys.argv)>2 else 0
for n in D[0]:
    A=np.array([d[n] for d in D]);v=np.linalg.norm(np.diff(A[:,:3],axis=0),axis=1)*24
    q=A[:,3:];w=np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1)))*24
    ac=np.linalg.norm(np.diff(A[:,:3],2,axis=0),axis=1)*576
    i,j,k=v.argmax(),w.argmax(),ac.argmax()
    print(f'{n:14s} vel {v[i]:.2f} m/s @{i+o0} | giro {w[j]:.0f} gr/s @{j+o0} | acel {ac[k]:.0f} m/s2 @{k+o0+1} | giros>200:',[(x+o0,int(w[x])) for x in np.where(w>200)[0]][:12])
