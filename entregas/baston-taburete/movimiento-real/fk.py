import numpy as np,re
def leer(f):
    L=open(f,errors='ignore').read().split('MOTION');J=[];st=[];last=None
    for l in L[0].splitlines():
        w=l.split()
        if not w:continue
        if w[0] in('ROOT','JOINT'):J.append(dict(n=w[1].replace('Character1_',''),p=st[-1] if st else -1,o=None,c=[]));last=len(J)-1
        elif w[0]=='End':last='e'
        elif w[0]=='{':st.append(last)
        elif w[0]=='}':st.pop();last=st[-1] if st else None
        elif w[0]=='OFFSET' and st[-1]!='e':J[st[-1]]['o']=np.array([float(x) for x in w[1:]])
        elif w[0]=='CHANNELS':J[st[-1]]['c']=w[2:]
    M=L[1].strip().splitlines();D=np.array([np.fromstring(x,sep=' ') for x in M[2:] if x.strip()])
    return J,D
def R(ax,a):
    a=np.radians(a);c,s=np.cos(a),np.sin(a);o=np.ones_like(a);z=np.zeros_like(a)
    m={'X':[[o,z,z],[z,c,-s],[z,s,c]],'Y':[[c,z,s],[z,o,z],[-s,z,c]],'Z':[[c,-s,z],[s,c,z],[z,z,o]]}[ax]
    return np.array(m).transpose(2,0,1)
def fk(J,D,paso=1):
    D=D[::paso];k=0;P={};G={};N={}
    for i,j in enumerate(J):
        t=np.tile(j['o'],(len(D),1)).astype(float);r=np.tile(np.eye(3),(len(D),1,1))
        for c in j['c']:
            v=D[:,k];k+=1
            if c.endswith('position'):t[:,'XYZ'.index(c[0])]=v
            else:r=r@R(c[0],v)
        if j['p']<0:G[i]=r;P[i]=t
        else:G[i]=G[j['p']]@r;P[i]=P[j['p']]+np.einsum('nij,nj->ni',G[j['p']],t)
        N[j['n']]=i
    return N,P,G
