import json,subprocess,os,numpy as np,itertools,sys
from scipy.interpolate import CubicSpline
def cand(back,lm,kb,tb,l0):
    return dict(k=[[0,.40,.55],[.62,.75,.50],[.80,.75+(kb-.75)*.8,.28],[tb,kb,0],[tb+.42,kb-.36,-1.05],[1.75,.16,-.5],[2.1,.06,0]],
      oz=[[0,0,0],[.55,0,0],[.72,-back*.7,-back*2.5],[.86,-back,0],[1.25,.0,.12],[1.6,.02,0]],
      le=[[0,l0*.4,10],[.60,l0,14],[.80,l0+4,30],[1.02,lm,20],[1.18,lm,-15],[1.6,5,-25],[1.95,0,0]])
def cop(o):
    g=lambda n:np.array([d['A '+n] for d in o]);m=0;c=0;L=[]
    ne=(g('upperarm_l')+g('upperarm_r'))/2;hi=(g('thigh_l')+g('thigh_r'))/2;L+=[(g('head')+[0,.05,.03],6.94),(hi*.45+ne*.55+[0,0,.02],43.46)]
    for s in 'lr':
        S,E,W,H,K,F=[g(x+s) for x in('upperarm_','lowerarm_','hand_','thigh_','calf_','foot_')];L+=[(S+(E-S)*.577,2.71),(E+(W-E)*.457,1.62),(W+(W-E)*.25,.61),(H+(K-H)*.41,14.16),(K+(F-K)*.446,4.33),(F+[0,-.04,.06],1.37)]
    M=sum(w for _,w in L);c=sum(p*w for p,w in L)/M;t=np.arange(len(c))/12;cs=CubicSpline(t,c);a=cs(t,2);f=(g('foot_l')+g('foot_r'))[:,2]/2
    return c[:,2]-c[:,1]*a[:,2]/(9.81+a[:,1])-f,hi
if __name__=='__main__':
    Ls=[cand(*x) for x in eval(sys.argv[1])];P=[]
    for i in range(4):
        json.dump(Ls[i::4],open(f'kl{i}.json','w'));P.append(subprocess.Popen(['node','grab84.js','101','0','1','1','x'],env={**os.environ,'KL':f'kl{i}.json','OUT':f'ko{i}.json','W':'80','HH':'140'},stdout=subprocess.DEVNULL))
    [p.wait() for p in P];X=eval(sys.argv[1])
    for i in range(4):
        for j,o in enumerate(json.load(open(f'ko{i}.json'))):
            q,hi=cop(o);q=q[1:-1];print(X[i+4*j],'presion min %.0f@%.2f max %.0f@%.2f'%(q.min()*100,(q.argmin()+1)/12,q.max()*100,(q.argmax()+1)/12),'cadera min y %.2f z %.2f'%(hi[:,1].min(),hi[:,2].min()))
