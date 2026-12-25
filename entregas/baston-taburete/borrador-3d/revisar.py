"""Comprueba numeros del borrador: patas contra piernas y pies, manos sobre el mango, puntas en el suelo."""
from escena import *
def dseg(p1,q1,p2,q2,n=24):
    u=np.linspace(0,1,n)[:,None];a=p1+(q1-p1)*u;b=p2+(q2-p2)*u;return np.linalg.norm(a[:,None]-b[None],axis=2).min()
Q=todos();peor={}
for q in Q:
    J=q['J'];esc='A' if q['t']<4 else 'B'
    for j,(p,u) in enumerate(q['patas']):
        for k in 'di':
            for a,b,r in (('rod_'+k,'tob_'+k,.047),('tob_'+k,'pie_'+k,.038),('cad_'+k,'rod_'+k,.066)):
                d=dseg(p,p+u*(LARGO-.06 if j==0 else PATA),J[a],J[b])-r-R
                key=(esc,a[:3]);peor[key]=min(peor.get(key,(9,))[0:1]+(d,)) if False else min(peor.get(key,(9,0,0)),(d,round(q['t'],2),j))
for k,v in sorted(peor.items()):print(k,'holgura cm',round(v[0]*100,1),'en',v[1],'pata',v[2])
print('puntas',{t:[round(p[0][2]*100,1) for p in Q[int(t*24)]['patas']] for t in (0,1,2,2.7,5)},'| brazo estirado de mas cm:',round(max(q['falta'] for q in Q)*100,1))
print('mango: altura cerrada/abierta',round(punto(Q[0]['patas'][0],LARGO)[2]*100,1),round(punto(Q[-1]['patas'][0],LARGO)[2]*100,1))
