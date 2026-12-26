"""Pasa un movimiento grabado (BVH, CC BY 4.0 CeTI-Age-Kinematics) a un json para el 3D. Sin inventar: solo recorta y reajusta el tiempo por tramos."""
import numpy as np,json,sys
from fk import *
def quat(M):
    o=[]
    for m in M:
        w=np.sqrt(max(0,1+m[0,0]+m[1,1]+m[2,2]))/2
        if w>1e-4:q=[(m[2,1]-m[1,2])/4/w,(m[0,2]-m[2,0])/4/w,(m[1,0]-m[0,1])/4/w,w]
        else:q=[1,0,0,0]
        if o and np.dot(o[-1],q)<0:q=[-x for x in q]
        o.append(q)
    return np.array(o)
def cargar(f):
    J,D=leer(f);N,P,G=fk(J,D,1);k={n:P[N[n]]/100 for n in N};g={n:G[N[n]] for n in N};return k,g
sm=lambda x,n=11:np.apply_along_axis(lambda v:np.convolve(np.pad(v,n//2,'edge'),np.ones(n)/n,'valid'),0,x)
def lean(k):
    t=k['Neck']-k['Hips'];return sm(np.degrees(np.arccos(t[:,1]/np.linalg.norm(t,axis=1)))[:,None],21)[:,0]
def sale(f,claves,out,fps=48):
    """claves: [(t_nuevo, t_grabado)...]; interpolacion monotona suave (PCHIP) del tiempo"""
    from scipy.interpolate import PchipInterpolator
    k,g=cargar(f);T=np.arange(0,claves[-1][0]+1e-6,1/fps);x=np.clip(PchipInterpolator(*zip(*claves))(T)*100,0,len(k['Hips'])-1.001)
    i0=int(claves[0][1]*100);h=g['Hips'][i0][:,2];y=np.arctan2(h[0],h[2]);Y=np.array([[np.cos(-y),0,np.sin(-y)],[0,1,0],[-np.sin(-y),0,np.cos(-y)]])
    i=x.astype(int);u=(x-i)[:,None];I=lambda a:a[i]*(1-u)+a[i+1]*u
    pos={n:I(sm(k[n]))@Y.T for n in ['Hips','LeftUpLeg','LeftLeg','LeftFoot','RightUpLeg','RightLeg','RightFoot','LeftArm','LeftForeArm','LeftHand','RightArm','RightForeArm','RightHand']}
    q={n:sm(I(quat(np.einsum('ij,njk->nik',Y,g[n])))) for n in ['Hips','Spine','Spine1','Spine2','Neck']}
    m=(pos['LeftFoot']+pos['RightFoot'])/2;alto=float(np.percentile((k['Hips']-(k['LeftFoot']+k['RightFoot'])/2)[:,1],97))
    F=[dict(q={n:[round(float(v),5) for v in q[n][j]/np.linalg.norm(q[n][j])] for n in q},hip=[round(float(v),4) for v in pos['Hips'][j]-m[j]],p={n:[round(float(v),4) for v in pos[n][j]-m[j]] for n in pos}) for j in range(len(T))]
    json.dump(dict(fps=fps,alto=alto,f=F),open(out,'w'));return pos,m
if __name__=='__main__':
    for f in sys.argv[1:]:
        k,_=cargar(f);l=lean(k);y=k['Hips'][:,1]-(k['LeftFoot'][:,1]+k['RightFoot'][:,1])/2
        print(f,len(l)/100);print(' lean',np.round(l[::20]).astype(int)[:70].tolist());print(' cad',np.round(y[::10],2)[:110].tolist())
