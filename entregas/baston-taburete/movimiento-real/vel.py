import json,numpy as np,os
for k in ['81','82','72','92']:
    f=f'z{k}/med0.json'
    if not os.path.exists(f):print(k,'pendiente');continue
    m=json.load(open(f));P=np.array([x[1] for x in m]);V=np.linalg.norm(np.diff(P,axis=0),axis=2)*24;A=np.linalg.norm(np.diff(P,2,axis=0),axis=2)*576
    print(k,{n:f'{V[:,i].max():.2f} m/s a {V[:,i].argmax()/24:.1f}s, salto {A[:,i].max():.0f}' for i,n in enumerate(['izq','der','cadera','cabeza'])})
