import json,numpy as np
D=json.load(open('hp101.json'));Q=json.load(open('caja101.json'));g=lambda n:np.array([d['A '+n][:3] for d in D]);T=np.arange(len(D))/24
def quat(q,v):
    w,x,y,z=q;u=np.array([x,y,z]);return v+2*np.cross(u,np.cross(u,v)+w*v)
print('reflejo',round(Q['reflejo'],2))
for s in 'lr':
    P=(g('hand_'+s)+g('middle_02_'+s))/2;H=[]
    for i,t in enumerate(T):
        x=min(len(Q['f'])-1,int(t*60));f=Q['f'][x];q=np.array(f[3:7]);p=quat(q*[1,-1,-1,-1],P[i]-np.array(f[:3]));d=np.maximum(abs(p)-[.205,.21,.162],0);out=np.linalg.norm(d);H.append(out if out>0 else -min(np.array([.205,.21,.162])-abs(p)))
    a=g('thigh_'+s);b=g('calf_'+s);u=np.clip(((P-a)*(b-a)).sum(1)/((b-a)**2).sum(1),0,1);m=np.linalg.norm(P-a-(b-a)*u[:,None],axis=1)
    v=np.linalg.norm(np.diff(g('hand_'+s),axis=0),axis=1)*24
    print(s,'cm a la caja',(np.array(H)*100).round().astype(int)[::3].tolist(),'\n  cm al eje del muslo',(m*100).round().astype(int)[::3].tolist(),'\n  vel m/s max %.1f en %.2f'%(v.max(),T[v.argmax()]))
    E=[np.linalg.norm(g(x+s)-g(y+s),axis=1) for x,y in(('upperarm_','lowerarm_'),('lowerarm_','hand_'),('upperarm_','hand_'))];c=np.degrees(np.arccos(np.clip((E[0]**2+E[1]**2-E[2]**2)/(2*E[0]*E[1]),-1,1)));print('  codo flexion',(180-c).round().astype(int)[::3].tolist())
h=g('head');v=np.linalg.norm(np.diff(h,axis=0),axis=1)*24;print('cabeza m/s',v.round(2)[::3].tolist())
