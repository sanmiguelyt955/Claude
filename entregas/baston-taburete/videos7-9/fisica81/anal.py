import json,glob,numpy as np
for f in sorted(glob.glob('m_m_*.json')):
    d=json.load(open(f))
    for p in range(len(d[0])):
        P={k:np.array([x[p][k] for x in d]) for k in d[0][p]}
        o=[]
        for s in 'lr':
            h=P['hand_'+s][:,:3];v=np.linalg.norm(np.diff(h,axis=0),axis=1)*24;a=np.abs(np.diff(v))*24
            u=P['lowerarm_'+s][:,:3]-P['upperarm_'+s][:,:3];w=h-P['lowerarm_'+s][:,:3]
            an=np.degrees(np.arccos(np.clip((u*w).sum(1)/np.linalg.norm(u,axis=1)/np.linalg.norm(w,axis=1),-1,1)))
            ab=np.degrees(np.arccos(np.clip(-u[:,1]/np.linalg.norm(u,axis=1),-1,1)))
            q=P['hand_'+s][:,3:];qa=np.degrees(2*np.arccos(np.clip(np.abs(q[:,3]),-1,1)))
            da=lambda n:np.degrees(2*np.arccos(np.clip(np.abs((P[n][1:,3:]*P[n][:-1,3:]).sum(1)),-1,1)))*24
            o.append(f"{s}: mano {v.max():.2f} m/s@{v.argmax()/24:.1f} acel {a.max():.0f} codo {an.min():.0f}-{an.max():.0f} brazo {ab.max():.0f} muñeca {qa.max():.0f} giro/s hombro {da('upperarm_'+s).max():.0f} codo {da('lowerarm_'+s).max():.0f} mano {da('hand_'+s).max():.0f}")
        hv=np.linalg.norm(np.diff(P['head'][:,:3],axis=0),axis=1)*24;pv=np.linalg.norm(np.diff(P['pelvis'][:,:3],axis=0),axis=1)*24
        print(f[4:-5],'p',p,f"cabeza {hv.max():.2f}@{hv.argmax()/24:.1f} cadera {pv.max():.2f}@{pv.argmax()/24:.1f}");print('   ','\n    '.join(o))
