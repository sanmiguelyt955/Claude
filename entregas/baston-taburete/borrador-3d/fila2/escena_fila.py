"""Prueba PAS «La fila», 8 s: P 0-2,1 · A 2,1-4,0 · S 4,0-8,0 (corte en 4 y en 6). Personas: mama, hija y 3 de la fila. Coordenadas locales: x derecha, y fondo."""
import sys,os,json,numpy as np
A=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(A));import escena as E
E.ABRE=(.9,1.42);E.SUELTA=(1.0,1.3);E.ATRAS=.07
from escena import *
G=rad(-34);ROT=np.array([[cos(G),-sin(G),0],[sin(G),cos(G),0],[0,0,1.]]);g=lambda *p:ROT@np.array(p,float);LG=dict(E.L)
def cu(k,*a):
    E.L.update({q:v*(k if q!='tob' else 1) for q,v in LG.items()});r=E.cuerpo(*a);E.L.update(LG);return r
def de_pie(k,x,y,yaw,t,fase,incl=3,manos=None,mira=None,dx=0.,hz=None,pies=None,polo=None):
    w=.008*np.sin(t*1.9+fase);hp=g(x+dx+w,y,hz or .885*k+.005);ya=G+yaw;f=np.array([cos(ya),sin(ya),0]);r=np.array([f[1],-f[0],0])
    pi=pies or [hp*[1,1,0]+r*.10-f*.02,hp*[1,1,0]-r*.10+f*.05]
    m0=[hp+r*.25*k+f*.06-Z*.05,hp-r*.25*k+f*.06-Z*.05];m=[(manos[i] if manos and manos[i] is not None else m0[i]) for i in (0,1)]
    mi=hp+f*3+Z*.35 if mira is None else mira
    J,fa=cu(k,hp,ya,rad(incl),pi,m,mi,(-f*.6-Z*.3) if polo is None else polo);de=[]
    for i,s in enumerate('di'):
        v=J['mun_'+s]-J['codo_'+s];v/=np.linalg.norm(v);de.append(J['mun_'+s]+v*.075)
    return J,de,fa
KM,KH=.93,.97
def fila(t):
    q=[]
    for i,(x,y) in enumerate(((-1.12,2.45),(.05,2.55),(1.10,2.40))):
        gira=ss(t,2.45+.12*i,2.9+.12*i) if t<4 else 0;ya=0;hp=g(x,y,.87);ad=hp+ROT@np.array([3,0,.5]);cae=g(-.4,.3,.8)
        q.append(de_pie((.99,.94,1.02)[i],x,y,0,t,i*2.1,mira=mix(ad,mix(ad,cae+ROT@np.array([.6,.6,0]),.75),gira)))
    return q
def cajon(t):
    u=max(0,t-2.0);a=min(90,90*(u/.46)**2);b=.28;alto=0
    if u>.46:a=90-11*abs(np.sin((u-.46)*13))*np.exp(-(u-.46)*7)
    return dict(x=-.60-.24*(1-np.exp(-max(0,t-2.05)*4.5)),a=a)
def cuadro_fila(t):
    P=fila(t);ver=True;caj=cajon(t)
    if t<4:
        ver=False;q=E.cuadro(0)
        hx=claves(t,[(0,(-.10,.3,.83)),(.7,(-.10,.3,.83)),(1.75,(-.44,.3,.535)),(2.02,(-.45,.3,.515)),(2.32,(-.51,.3,.455)),(2.72,(-.40,.3,.57)),(3.25,(-.20,.3,.80)),(4,(-.17,.3,.83))])
        inc=float(claves(t,[(0,[rad(7)]),(.7,[rad(12)]),(1.35,[rad(34)]),(2.02,[rad(4)]),(2.3,[rad(-10)]),(2.72,[rad(26)]),(3.2,[rad(18)]),(4,[rad(6)])])[0])
        sus=ss(t,2.06,2.32)*(1-ss(t,3.55,4.1));lev=.06*np.sin(np.pi*ss(t,2.1,2.8));hp=g(*hx)
        pies=[g(.02,.20,lev),g(-.03,.40,lev*.5)]
        esp=g(hx[0]-.10,hx[1]-.12,hx[2]+.12);mus=[g(hx[0]+.26,.20,hx[2]+.12),g(hx[0]+.26,.40,hx[2]+.12)]
        nor=[mix(esp,mus[0],ss(t,.9,1.5)),mix(g(-.02,.52,.76),mus[1],ss(t,.9,1.5))]
        ag=[g(hx[0]+.33,.17,hx[2]+.43),g(hx[0]+.35,.43,hx[2]+.47)];m=[mix(nor[i],ag[i],sus) for i in (0,1)]
        dh=claves(t,[(0,(.62,.34,0)),(2.08,(.60,.34,0)),(2.42,(.24,.34,0)),(2.95,(.28,.34,0)),(3.5,(.43,.34,0)),(4,(.47,.34,0))]);ih=float(claves(t,[(0,[3]),(2.05,[4]),(2.42,[33]),(2.95,[27]),(3.5,[14]),(4,[8])])[0])
        cara=g(hx[0]+.02,.3,hx[2]+.62)
        J,fa=cu(KM,hp,G,inc,pies,m,mix(g(2.5,.8,1.35),g(.5,.3,1.2),ss(t,2.1,2.4)),ROT@np.array([-.5,0,-.4]))
        de=[J['mun_'+s]+(J['mun_'+s]-J['codo_'+s])/np.linalg.norm(J['mun_'+s]-J['codo_'+s])*.07 for s in 'di'];mama=(J,de,fa)
        s2=ss(t,2.08,2.38);sj=[None,None]
        for i,o in ((0,'i'),(1,'d')):   # la hija mira a la mama: su derecha toma el brazo izquierdo de ella
            c=mix(J['mun_'+o],J['codo_'+o],.62);b=dh[0];n0=g(b-.06,.34+(.24 if i==0 else -.24),.80);sj[i]=mix(n0,c+Z*.03+ROT@np.array([.05,0,0]),s2)
        pas=ss(t,2.08,2.36);vu=ss(t,3.05,3.45);pi=[g(.64-.50*pas+.22*vu,.58,.08*np.sin(np.pi*pas)+.05*np.sin(np.pi*vu)),g(.60-.06*pas,.18,0)]
        hija=de_pie(KH,dh[0],dh[1],np.pi,t,1,incl=ih,manos=sj,mira=cara,hz=.86-.07*ss(t,2.1,2.4)*(1-ss(t,2.9,3.5)),pies=pi,polo=-Z*1.0+ROT@np.array([.12,0,0]))
        n=E.cam(t,g(*claves(t,[(0,(.10,.3,.86)),(2.0,(.04,.3,.82)),(2.45,(-.20,.3,.74)),(3.0,(-.16,.3,.76)),(4,(.0,.3,.84))])),rad(-124),2.6,1.42,49)
        cam=n
    elif t<6:
        ts=.60+(t-4)*1.06;q=E.cuadro(ts);hija=(q['J'],q['dedos'],q['falta']);cam=q['cam'];cam['fov']=49
        mama=de_pie(KM,-.36,1.12,rad(-66),t,.6,incl=9,mira=q['h']+Z*.3)
    else:
        s=.40+(t-6);E.L.update({k:v*(.95 if k!='tob' else 1) for k,v in LG.items()});q=E.cuadro(4+s);E.L.update(LG);mama=(q['J'],q['dedos'],q['falta']);cam=q['cam'];cam['fov']=50;cam['o']=cam['o']+g(-.10,0,.12)
        hom=q['J']['hom_i']+Z*.055;hija=de_pie(KH,-.50,.62,rad(-18),t,1,incl=14,manos=[hom+ROT@np.array([-.05,.02,.03]),None],mira=q['J']['cabeza'])
    return dict(q,t=t,ver=ver,caj=caj,cam=cam,gente=[mama,hija,*P],falta=max(mama[2],hija[2]))
def todos_f():return [cuadro_fila(i/24) for i in range(192)]
if __name__=='__main__':
    Q=todos_f()
    print('estirado cm',' '.join(f"{q['t']:.1f}:m{q['gente'][0][2]*100:.0f}/h{q['gente'][1][2]*100:.0f}" for q in Q[::6] if q['falta']>.02))
    b=json.load(open(A+'/../datos.json'));r=lambda a:np.round(np.asarray(a,float),4).tolist()
    b['cuadros']=[dict(th=r(q['th']),M=r(q['M']),h=r(q['h']),patas=[[r(a),r(c)] for a,c in q['patas']],peso=r(q['peso']),ver=q['ver'],caj={k:r(v) for k,v in q['caj'].items()},gente=[dict(J={k:r(v) for k,v in J.items()},dedos=[r(d) for d in de]) for J,de,_ in q['gente']],cam={k:r(v) for k,v in q['cam'].items()}) for q in Q]
    json.dump(b,open(A+'/datos.json','w'),separators=(',',':'))
