import json,numpy as np,sys
D=np.array(json.load(open(sys.argv[1] if len(sys.argv)>1 else 'brazo.json')));G=json.load(open('abre84.json'));f=G['f']
S,E,W=D[:,0,:3],D[:,1,:3],D[:,2,:3];e=E-S;w=W-S
u=w/np.linalg.norm(w,axis=1)[:,None];p=e-(e*u).sum(1)[:,None]*u;p/=np.linalg.norm(p,axis=1)[:,None]
ang=np.degrees(np.unwrap(np.arctan2(p[:,0],p[:,2])))
tw=[0]+[np.degrees(np.arccos(np.clip((D[i,2,3:6]@D[i-1,2,3:6])/np.linalg.norm(D[i,2,3:6])/np.linalg.norm(D[i-1,2,3:6]),-1,1))) for i in range(1,48)]
print('cuadro | codo 3D rel hombro | codo REAL | muneca rel | giro codo | giro mano/cuadro')
for i in range(0,48,2):
    x=min(44,i/24/1.35*G['fps']);c=f[int(x)]['cr'];print(i,e[i].round(3),np.round(c,3),w[i].round(3),ang[i].round(),round(tw[i],1))
def rango(a):return (a.max(0)-a.min(0)).round(3)
for n,o in(('der',0),('izq',3)):
    S,E,W=D[:,o,:3],D[:,o+1,:3],D[:,o+2,:3];e=E-S;X=D[:,o+2,3:6];fa=(W-E)/np.linalg.norm(W-E,axis=1)[:,None];X=X/np.linalg.norm(X,axis=1)[:,None]
    m=np.degrees(np.arccos(np.clip(abs((X*fa).sum(1)),0,1)));fl=np.degrees(np.arccos(np.clip(((E-S)*(W-E)).sum(1)/np.linalg.norm(E-S,axis=1)/np.linalg.norm(W-E,axis=1),-1,1)))
    print(n,'codo recorre x,y,z',rango(e),'mayor salto/cuadro mm',round(1000*np.linalg.norm(np.diff(e,axis=0),axis=1).max(),1),'| muneca doblada',m.min().round(),m.max().round(),'| codo',fl.min().round(),fl.max().round())
