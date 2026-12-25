"""«El carrito», 8 s. P 0-1,9: espera de pie y se recarga en el carrito · A 1,9-3,6: el carrito rueda y casi se va · S 3,6-6 abre el baston · 6-8 se sienta.
Un solo movimiento para Three.js y Blender. Reglas: nadie se estira (falta=0), codo 0-150 grados, pies clavados cuando pisan."""
import sys,os,json,numpy as np
A=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(A));import escena as E
from escena import *
G=rad(-34);ROT=np.array([[cos(G),-sin(G),0],[sin(G),cos(G),0],[0,0,1.]]);g=lambda *p:ROT@np.array(p,float);LG=dict(E.L);KM=.95
def cu(k,*a):
    E.L.update({q:v*(k if q!='tob' else 1) for q,v in LG.items()});r=E.cuerpo(*a);E.L.update(LG);return r
def dedos(J,l=.072):
    o=[]
    for s in 'di':
        v=J['mun_'+s]-J['codo_'+s];o.append(J['mun_'+s]+v/np.linalg.norm(v)*l)
    return o
def de_pie(k,x,y,t,fase,mira):
    w=.008*np.sin(t*1.9+fase);hp=g(x+w,y,.885*k-.004);f=g(1,0,0);r=np.array([f[1],-f[0],0])
    J,fa=cu(k,hp,G,rad(3),[hp*[1,1,0]+r*.10-f*.02,hp*[1,1,0]-r*.10+f*.05],[hp+r*.25*k+f*.06-Z*.03,hp-r*.25*k+f*.06-Z*.03],mira,-f*.6-Z*.3);return J,dedos(J),fa
def fila(t):
    q=[]
    for i,(x,y) in enumerate(((-1.15,2.45),(.10,2.6),(1.30,2.4))):
        gira=ss(t,2.35+.14*i,2.8+.14*i) if t<3.6 else 0;hp=g(x,y,1.35)
        q.append(de_pie((.99,.94,1.02)[i],x,y,t,i*2.1,mix(hp+g(3,.1,0),hp+g(1.7,-1.6,-.35),gira)))
    return q
# carrito: quieto; se va cuando le cae el peso (acelera), ella lo frena con las manos
V=np.zeros(200)
for i in range(1,200):
    t=i/24;V[i]=max(0,V[i-1]+(1.9 if 1.9<t<2.28 else 0-.62 if t>=2.28 else 0)/24)
XC=.42+np.cumsum(V)/24
def carro(t):return float(np.interp(t*24,range(200),XC))
def paso(t,a,b,x0,x1,alto=.07):u=ss(t,a,b);return x0+(x1-x0)*u,alto*np.sin(np.pi*u)
ALTO=.93   # barra del carrito
def cuadro_c(t):
    P=fila(t);ver=True;car=dict(x=.05,y=1.02,a=0.)
    if t<3.6:
        x=carro(t);car=dict(x=x,y=.30,a=0.);q=E.cuadro(0);bar=x-.20
        # baston cerrado, de pie dentro del carrito
        M=np.eye(3);pa,M,h=pose(.012,0,g(x+.10,.17,0)[:2],.17);q=dict(q,patas=pa,M=M,h=h,th=.012,peso=0.)
        ap=ss(t,.75,1.5);ini=XC[0]-.20
        # cadera: se recarga; al irse el carrito el tronco cae hacia delante y los pies la alcanzan
        hx=claves(t,[(0,(ini-.40,.30,.832)),(.75,(ini-.42,.30,.830)),(1.55,(ini-.50,.30,.795)),(1.9,(ini-.50,.30,.792)),(2.3,(ini-.27,.30,.735)),(2.75,(ini+.02,.30,.752)),(3.2,(ini+.17,.30,.800)),(3.6,(ini+.20,.30,.822))])
        inc=float(claves(t,[(0,[rad(5)]),(.75,[rad(7)]),(1.55,[rad(27)]),(1.9,[rad(29)]),(2.35,[rad(46)]),(2.8,[rad(34)]),(3.3,[rad(14)]),(3.6,[rad(9)])])[0])
        p1=paso(t,2.05,2.38,ini-.46,ini+.16);p2=paso(t,2.45,2.85,ini-.52,ini+.30);p1b=paso(t,2.95,3.3,ini+.16,ini+.24,.04)
        a=p1 if t<2.9 else p1b
        lum=g(hx[0]-.13,.13,hx[2]+.13);bd=g(bar,.17,ALTO+.03);bi=g(bar,.43,ALTO+.03)
        m=[mix(lum,bd,ss(t,.75,1.25)),mix(g(bar,.43,ALTO+.03),bi,1)]
        hp=g(*hx);J,fa=cu(KM,hp,G,inc,[g(a[0],.20,a[1]),g(p2[0],.40,p2[1])],m,mix(g(3,.4,1.35),g(x+.1,.3,.55),ss(t,1.95,2.2)*(1-ss(t,2.9,3.4))),ROT@np.array([-.45,0,-.9]))
        d=dedos(J)
        for i in (0,1):
            z=g(bar+.045,(.17,.43)[i],ALTO-.02);d[i]=mix(d[i],z,ss(t,.95,1.25) if i==0 else 1)
        c=E.cam(t,g(*claves(t,[(0,(-.02,.3,.86)),(1.9,(-.02,.3,.84)),(2.15,(.02,.3,.82)),(2.9,(.42,.3,.80)),(3.6,(.46,.3,.84))])),rad(-124),2.75,1.42,49);cam=c
    elif t<6:
        s=.55+(t-3.6);th=TH*ss(s,.95,1.55)**.95;al=TH*ss(s,1.6,2.55)
        hub=claves(s,[(0,(.16,.10)),(.7,(.08,.03)),(1.4,(-.02,.02)),(2.55,(0,0))]);alza=.24*ss(s,.0,.6)*(1-ss(s,1.75,2.5))
        pa,M,h=pose(th,al,hub,alza);ag=punto(pa[0],LARGO-.012)
        hip=claves(s,[(0,(.60,0,.825)),(.6,(.565,0,.81)),(1.0,(.565,0,.81)),(1.7,(.63,0,.815)),(2.5,(.66,0,.745)),(3.2,(.66,0,.735))]);inc=float(claves(s,[(0,[rad(8)]),(.55,[rad(27)]),(1.0,[rad(30)]),(1.6,[rad(25)]),(2.5,[rad(42)]),(3.2,[rad(40)])])[0])
        e2=punto(pa[2],ESQ)+np.array([.02,-.01,.03]);mus=np.array([hip[0]-.16,-.13,hip[2]-.02])
        iz=mix(np.array([.46,-.22,.80]),e2,ss(s,.35,.85));iz=mix(iz,mus+np.array([-.10,-.03,.14]),ss(s,1.08,1.5));iz=mix(iz,mus,ss(s,1.6,2.1))
        de=ag+np.array([.035,.02,.035]);J,fa=cu(KM,hip,np.pi,inc,[(.66,.15,0),(.60,-.17,0)],[de,iz],mix(ag,h+Z*.25,ss(s,.3,.9)),np.array([.25,0,-1.]))
        d=dedos(J);d[0]=ag+np.array([-.01,.01,.008])
        q=dict(patas=pa,M=M,h=h,th=th,peso=0.);cam=E.cam(t,mix((.34,0,.88),(.24,0,.64),ss(s,1.4,2.3)),AZ,2.15,1.42,48)
    else:
        s=.40+(t-6);E.L.update({k:v*(KM if k!='tob' else 1) for k,v in LG.items()});q=E.cuadro(4+s);E.L.update(LG);J,d,fa=dict(q['J']),q['dedos'],q['falta'];cam=q['cam'];v=np.array([1,-.12,-.02]);n=J['nariz']-J['cabeza'];n=mix(n/np.linalg.norm(n),v/np.linalg.norm(v),ss(s,1.55,2.05));J['nariz']=J['cabeza']+n/np.linalg.norm(n)*.118;cam['fov']=52;cam['o']=cam['o']+g(.10,0,.12);cam['p']=cam['p']+g(.10,-.12,0)
    return dict(q,t=t,ver=ver,caj=car,cam=cam,gente=[(J,d,fa),*P],falta=fa)
def todos_c():return [cuadro_c(i/24) for i in range(192)]
def girar(q,a,c=(0,0,0)):   # escena 3: todo el grupo mira mas hacia la camara, para que se vea la cara
    R=np.array([[cos(a),-sin(a),0],[sin(a),cos(a),0],[0,0,1.]]);q=dict(q);q['patas']=[(R@p,R@u) for p,u in q['patas']];q['M']=R@q['M'];q['h']=R@np.asarray(q['h']);return q,R
def con_fisica(Q):
    import fisica;TR=[(0,3.6,86),(3.6,6,None),(6,8,None)];INF=[]
    for i,(a,b) in enumerate(((0,87),(87,144),(144,192))):
        J0=[q['gente'][0] for q in Q[a:b]];sal,inf=fisica.simular(lambda t:cuadro_c(min(t,b/24-1e-4))['gente'][0][0],a/24,b/24,KM);INF+=inf
        for q,K,(J,d,fa) in zip(Q[a:b],sal,J0):
            dd=[]
            for j,s in enumerate('di'):
                v=d[j]-J['mun_'+s];v=v/np.linalg.norm(v)*.072;dd.append(K['mun_'+s]+v)
            q['gente'][0]=(K,dd,0.)
            if a==87:   # la mano lleva el baston: mientras esta en el aire, el baston sigue a la mano
                s_=.55+(q['t']-3.6);e=(K['mun_d']-J['mun_d'])*(1-ss(s_,1.75,2.4));q['patas']=[(p+e,u) for p,u in q['patas']];q['h']=np.asarray(q['h'])+e
            if a==144:
                g2,R=girar(q,rad(-50));q.update(patas=g2['patas'],M=g2['M'],h=g2['h']);q['gente'][0]=({k:R@v for k,v in K.items()},[R@x for x in dd],0.)
    return INF
def flex(J):
    o=[]
    for s in 'di':
        a=J['codo_'+s]-J['hom_'+s];b=J['mun_'+s]-J['codo_'+s];o.append(np.degrees(np.arccos(np.clip(a@b/np.linalg.norm(a)/np.linalg.norm(b),-1,1))))
    return o
if __name__=='__main__':
    Q=todos_c();INF=con_fisica(Q);print('estirado cm',' '.join(f"{q['t']:.2f}:{q['falta']*100:.0f}" for q in Q[::3] if q['falta']>.004) or 'nada')
    f=np.array([flex(q['gente'][0][0]) for q in Q]);print('codo grados max',f.max(0).round(),'min',f.min(0).round());c=lambda k:np.array([i[k] for i in INF])
    print('mano lejos de donde debe, cm: max',(c('mano').max(0)*100).round(1),'en',(c('mano').argmax(0)/24).round(2),'media',(c('mano').mean(0)*100).round(1),'| hombro atras max',c('hom').min(0).round(),'| rodilla',c('rod').min(0).round(),c('rod').max(0).round(),'| pie bajo el piso cm',(c('pie').min()*100).round(1))
    w=np.array([[q['gente'][0][0][k] for k in ('mun_d','mun_i','cabeza','codo_d','codo_i')] for q in Q]);v=np.linalg.norm(np.diff(w,axis=0),axis=2)*24
    for i in (86,87,143,144):v[i-1 if i in(87,144) else i]=0
    print('velocidad max m/s (muñecas, cabeza, codos)',v.max(0).round(1),'en',(v.argmax(0)/24).round(2))
    b=json.load(open(A+'/../datos.json'));r=lambda a:np.round(np.asarray(a,float),4).tolist()
    b['cuadros']=[dict(th=r(q['th']),M=r(q['M']),h=r(q['h']),patas=[[r(a),r(c)] for a,c in q['patas']],peso=r(q['peso']),ver=q['ver'],caj={k:r(v) for k,v in q['caj'].items()},nar=[0,0,-1],gente=[dict(J={k:r(v) for k,v in J.items()},dedos=[r(x) for x in de]) for J,de,_ in q['gente']],cam={k:r(v) for k,v in q['cam'].items()}) for q in Q]
    json.dump(b,open(A+'/datos.json','w'),separators=(',',':'))
