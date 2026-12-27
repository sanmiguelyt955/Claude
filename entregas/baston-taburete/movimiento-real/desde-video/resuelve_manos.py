"""Inclinacion del tronco que mantiene el peso sobre los pies: resuelve z - y/(g+ay)*z'' = presion deseada, y ajusta la inclinacion cuadro a cuadro."""
import json,subprocess,os,sys,numpy as np
from scipy.interpolate import CubicSpline
from scipy.ndimage import gaussian_filter1d as gf
import prueba
T=np.arange(31)/12
def com(o):
    g=lambda n:np.array([d['A '+n] for d in o]);ne=(g('upperarm_l')+g('upperarm_r'))/2;hi=(g('thigh_l')+g('thigh_r'))/2;L=[(g('head')+[0,.05,.03],6.94),(hi*.45+ne*.55+[0,0,.02],43.46)]
    for s in 'lr':
        S,E,W,H,K,F=[g(x+s) for x in('upperarm_','lowerarm_','hand_','thigh_','calf_','foot_')];L+=[(S+(E-S)*.577,2.71),(E+(W-E)*.457,1.62),(W+(W-E)*.25,.61),(H+(K-H)*.41,14.16),(K+(F-K)*.446,4.33),(F+[0,-.04,.06],1.37)]
    M=sum(w for _,w in L);return sum(p*w for p,w in L)/M,(g('foot_l')+g('foot_r'))[:,2].mean()/2
def meta(c,ref):
    y=gf(c[:,1],.8);ay=CubicSpline(T,y)(T,2);w=y/(9.81+ay)*144;n=len(T);A=np.zeros((n,n))
    for i in range(1,n-1):A[i,i-1:i+2]=[-w[i],1+2*w[i],-w[i]]
    A[0,0]=A[-1,-1]=1;return np.linalg.solve(A,ref)
def corre(L):
    P=[]
    for i,k in enumerate(L):json.dump([k],open(f'kl{i}.json','w'));P.append(subprocess.Popen(['node','grab84.js','101','0','1','1','x'],env={**os.environ,'KL':f'kl{i}.json','OUT':f'ko{i}.json','W':'80','HH':'140'},stdout=subprocess.DEVNULL))
    [p.wait() for p in P];return [json.load(open(f'ko{i}.json'))[0] for i in range(len(L))]
def tabla(le):s=CubicSpline(T,le);return [[float(t),float(s(t)),float(s(t,1))] for t in T]
if __name__=='__main__':
    n=int(sys.argv[1]);E='estado.json'
    if os.path.exists(E):S=json.load(open(E))
    else:
        k0=json.loads(open('esc_caja.js').read().split('/*KK0*/')[1].split('/*KK1*/')[0]);S=[]
        for km in(.01,.01):
            k=json.loads(json.dumps(k0))
            for q in k['k'][1:5]:q[1]+=km-.01
            S.append(dict(kk=k,le=[a[1] for a in k0['le']]))
    pass
    REFS=[[-.03,-.06,-.07,-.04,.0,.06,.065,.06],[-.05,-.085,-.095,-.05,.0,.06,.065,.06]];F=[np.interp(T,[0,.35,.6,.8,1.0,1.3,1.8,2.5],x) for x in REFS]
    for it in range(n):
        for s in S:s['kk']['le']=tabla(s['le'])
        R=corre([s['kk'] for s in S])
        for j,(s,o) in enumerate(zip(S,R)):
            q,hi=prueba.cop(o);c,f=com(o);z=meta(c,F[j]);e=z-(c[:,2]-f);print(it,j,'presion %.0f..%.0f cm'%(q[2:-2].min()*100,q[2:-2].max()*100),'incl %.0f..%.0f'%(min(s['le']),max(s['le'])),'error %.1f cm'%(abs(e).max()*100),'cadera y %.2f z %.2f'%(hi[:,1].min(),hi[:,2].min()),flush=True)
            s['le']=list(gf(np.array(s['le'])+np.clip(e/.0045,-14,14),.6))
        json.dump(S,open(E,'w'))
