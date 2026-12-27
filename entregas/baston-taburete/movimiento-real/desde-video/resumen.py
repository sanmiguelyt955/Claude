import json,sys,numpy as np
for f in sys.argv[1:]:
    D=json.load(open(f));print('==',f,len(D))
    for p in 'AB':
        if p+' head' not in D[0]:continue
        g=lambda n:np.array([d[p+' '+n] for d in D]);o=[]
        for n in ['head','pelvis']+[x+s for s in 'lr' for x in('lowerarm_','hand_')]:
            A=g(n);v=np.linalg.norm(np.diff(A[:,:3],axis=0),axis=1)*24;q=A[:,3:];w=np.degrees(2*np.arccos(np.clip(np.abs((q[1:]*q[:-1]).sum(1)),0,1)))*24;ac=np.linalg.norm(np.diff(A[:,:3],2,axis=0),axis=1)*576;o.append(f'{n} v{v.max():.2f}@{v.argmax()} g{w.max():.0f}@{w.argmax()} a{ac.max():.0f}@{ac.argmax()+1}')
        for s in 'lr':
            S,E,W=g('upperarm_'+s)[:,:3],g('lowerarm_'+s)[:,:3],g('hand_'+s)[:,:3];a,b=E-S,W-E;c=np.degrees(np.arccos((a*b).sum(1)/np.linalg.norm(a,axis=1)/np.linalg.norm(b,axis=1)));o.append(f'codo_{s} {c.min():.0f}-{c.max():.0f}')
        F=np.abs(np.diff(g('foot_l')[:,:3],axis=0)).max()*1000;o.append(f'pie {F:.1f}mm');print(p,' | '.join(o))
