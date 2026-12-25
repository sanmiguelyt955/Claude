"""Accion del borrador: calcula cada cuadro (baston, tela, muneco, camara) y lo guarda en datos.json. 24 fps, 8 s, corte en 4,0 s."""
import json,sys,numpy as np
sys.path.insert(0,__file__.rsplit('/',1)[0]);from geometria import *
FPS=24;DUR=8.0
def ss(t,a,b):u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)
def mix(a,b,u):return np.array(a,float)*(1-u)+np.array(b,float)*u
def claves(t,ks):
    for (a,p),(b,q) in zip(ks,ks[1:]):
        if t<=b:return mix(p,q,ss(t,a,b))
    return np.array(ks[-1][1],float)
def ik(a,c,l1,l2,polo):
    d=c-a;n=np.linalg.norm(d);falta=max(0,n-(l1+l2)*.999);n2=min(n,(l1+l2)*.999);u=d/n;c=a+u*n2
    x=(l1*l1-l2*l2+n2*n2)/(2*n2);h=max(0,l1*l1-x*x)**.5;p=np.array(polo,float);p-=u*(p@u);p/=np.linalg.norm(p)
    return a+u*x+p*h,c,falta
L=dict(torso=.47,hombro=.18,cad=.095,muslo=.42,pierna=.39,tob=.075,brazo=.29,ante=.265)
def cuerpo(hip,yaw,incl,pies,manos,mira,polocodo):
    """hip=centro de cadera; yaw=hacia donde mira el cuerpo; incl=inclinacion del torso; manos [der,izq] en la muneca."""
    f=np.array([cos(yaw),sin(yaw),0]);r=np.array([f[1],-f[0],0]);up=f*sin(incl)+Z*cos(incl);fr=f*cos(incl)-Z*sin(incl)
    ch=hip+up*L['torso'];cue=ch+up*.05;hd=cue+up*.13+fr*.035;J=dict(hip=hip,pecho=ch,cuello=cue,cabeza=hd);fal=0
    m=mira-hd;m/=np.linalg.norm(m);J['nariz']=hd+m*.118
    for k,s in (('d',1),('i',-1)):
        i=0 if s==1 else 1
        c=hip+r*s*L['cad'];tb=np.array(pies[i],float)+Z*L['tob'];ro,tb,e=ik(c,tb,L['muslo'],L['pierna'],f+r*s*.25);fal=max(fal,e)
        J['cad_'+k]=c;J['rod_'+k]=ro;J['tob_'+k]=tb;J['pie_'+k]=np.array([tb[0],tb[1],.035])+(f*cos(.2)+r*s*sin(.2))*.15
        h=ch+r*s*L['hombro']-up*.03;co,mu,e=ik(h,np.array(manos[i],float),L['brazo'],L['ante'],polocodo+r*s*.8);fal=max(fal,e)
        J['hom_'+k]=h;J['codo_'+k]=co;J['mun_'+k]=mu
    return J,fal
def cam(t,obj,az,dist,alt,fov):
    # pulso de quien graba: suma de vaivenes, sin patron visible
    n=lambda a,b,c:sum(w*np.sin(2*np.pi*q*t+p) for w,q,p in ((.6,.37,a),(.3,1.13,b),(.12,2.9,c)))
    p=np.array([obj[0]*0+dist*cos(az),dist*sin(az),alt])+.012*np.array([n(0,1,2),n(3,4,5),n(6,7,8)])
    return dict(p=p,o=obj+.02*np.array([n(1,5,2),n(2,0,7),n(4,8,3)]),giro=rad(-2.2)+rad(.7)*n(5,2,1),fov=fov)
AZ=rad(-124)
ABRE=(.9,1.8);SUELTA=(1.02,1.5);ATRAS=0.   # la fila usa otros tiempos
def cuadro(t):
    if t<4.0:   # ESCENA A: abrirlo
        th=TH*ss(t,*ABRE)**.9;al=TH*ss(t,1.45,2.6)
        hub=claves(t,[(0,(.20,.15)),(.7,(.10,.04)),(1.3,(-.02,.02)),(2.6,(0,0))])
        alza=.27*ss(t,.15,.75)*(1-ss(t,1.8,2.6))
        P,M,h=pose(th,al,hub,alza);agar=punto(P[0],LARGO-.012)
        hip=claves(t,[(0,(.60,0,.875)),(1.8,(.60,0,.87)),(2.6,(.60,0,.79)),(3.1,(.56,0,.735)),(4,(.56,0,.735))]);hip=hip+np.array([ATRAS*.4,0,0]);incl=float(claves(t,[(0,[rad(4)]),(.7,[rad(14)]),(1.7,[rad(24)]),(2.6,[rad(46)]),(3.1,[rad(60)]),(4,[rad(56)])])[0])
        e2=punto(P[2],ESQ)+np.array([0,-.01,.02]);reposo=np.array([.50,-.27,.83]);aire=np.array([.26,-.24,.88])
        cen=np.array([.045,0,.525-.018*np.sin(np.pi*ss(t,3.2,3.75))])
        iz=mix(reposo,e2,ss(t,.35,.88));iz=mix(iz,aire,ss(t,*SUELTA));iz=mix(iz,cen+np.array([.05,-.02,.05]),ss(t,2.55,3.15))
        de=agar+np.array([.03,.03,.035])
        J,fal=cuerpo(hip,np.pi,incl,[(.56+ATRAS,.15,0),(.53+ATRAS,-.17,0)],[de,iz],mix(agar,h+np.array([0,0,.25]),ss(t,.3,.9)),np.array([.5,0,-.2]))
        dedos=[agar+np.array([0,.02,.012]),mix(iz+np.array([-.05,.01,-.05]),cen,ss(t,2.6,3.15))]
        peso=.25*np.sin(np.pi*ss(t,3.2,3.75))
        obj=mix((.36,0,.93),(.20,0,.62),ss(t,1.0,1.9));c=cam(t,obj,AZ,1.95,1.42,47)
    else:       # ESCENA B: sentarse mirando al mango
        s=t-4;th=al=TH;P,M,h=pose(TH,TH,(0,0),0);agar=punto(P[0],LARGO-.012);b=ss(s,.45,1.75)
        hip=claves(s,[(0,(.17,0,.80)),(.45,(.17,0,.80)),(1.1,(.09,0,.70)),(1.75,(.015,0,.548)),(1.95,(.01,0,.541)),(2.3,(.01,0,.548)),(4,(.01,0,.548))])
        incl=float(claves(s,[(0,[rad(20)]),(.45,[rad(24)]),(1.15,[rad(38)]),(1.9,[rad(20)]),(2.9,[rad(6)]),(4,[rad(5)])])[0])
        de=agar+np.array([-.05,-.03,.04]);iz=agar+np.array([-.055,.055,.055])
        far=np.array([3,-1.2,1.1]);J,fal=cuerpo(hip,0,incl,[(.33,-.19,0),(.33,.19,0)],[de,iz],mix(agar,far,ss(s,2.1,2.8)),np.array([-.6,0,-.5]))
        dedos=[agar+np.array([.01,-.015,.012]),agar+np.array([.0,.045,.025])]
        peso=ss(s,1.45,1.9);obj=claves(s,[(0,(.12,0,.80)),(.8,(.12,0,.80)),(1.7,(.14,0,.62)),(4,(.14,0,.66))]);c=cam(t+3,obj,AZ+rad(8),2.0,1.25,45)
    return dict(t=t,th=th,M=M,h=h,patas=P,peso=float(peso),J=J,dedos=dedos,cam=c,falta=fal)
def todos():return [cuadro(i/FPS) for i in range(int(DUR*FPS))]
if __name__=='__main__':
    Q=todos();f=max(Q,key=lambda q:q['falta']);print('estiramiento maximo cm',round(f['falta']*100,1),'en',round(f['t'],2))
    print('punta mas baja cm',round(min(p[0][2] for q in Q for p in q['patas'])*100,2))
    z=np.load(sys.argv[1]);r=lambda a:np.round(np.asarray(a,float),4).tolist()
    ia=[int(np.argmin(abs(z['th']-TH*k/24))) for k in range(25)];ip=np.linspace(20,len(z['peso'])-1,16).astype(int)
    def ciñe(v,k):   # correa: la lona cerrada queda pegada a los tubos
        u=(1-k/6)**1.5 if k<6 else 0;w=v.copy();q=np.linalg.norm(w[:,:2],axis=1);n=np.where(q>.028,.028+(q-.028)*(1-.78*u),q);w[:,:2]*=(n/np.maximum(q,1e-6))[:,None];return w
    json.dump(dict(fps=FPS,TH=TH,caras=z['F'].tolist(),abrir=[r(ciñe(z['abrir'][i],k)) for k,i in enumerate(ia)],peso=[r(z['peso'][i]) for i in ip],
      cuadros=[dict(th=r(q['th']),M=r(q['M']),h=r(q['h']),patas=[[r(a),r(b)] for a,b in q['patas']],peso=r(q['peso']),J={k:r(v) for k,v in q['J'].items()},dedos=[r(d) for d in q['dedos']],cam={k:r(v) for k,v in q['cam'].items()}) for q in Q]),open(sys.argv[2],'w'),separators=(',',':'))
