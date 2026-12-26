"""Personas y objetos con fisica (MuJoCo) para los clips del Nitorelo. x adelante, y izquierda, z arriba.
Los musculos tienen fuerza limitada; los objetos solo se mueven por las manos, el peso, el roce o el suelo.
Los pies van fijos: por eso se comprueba en cada paso que el centro de presion cae dentro de la suela (si no, se caeria)."""
import json,sys,numpy as np,mujoco
G=9.81;DT=.001;RD=np.pi/180
DIM=json.load(open('../ph/dim.json'));KG=dict(mama=66,papa=71,hija=68,hijo=78)
SEG=dict(m=dict(cab=6.94,tro=43.46,bra=2.71,ant=1.62,man=.61,mus=14.16,pan=4.33,pie=1.37),f=dict(cab=6.68,tro=42.58,bra=2.55,ant=1.38,man=.56,mus=14.78,pan=4.81,pie=1.29))
PALMA=.075
mj=lambda u:u**3*(10+u*(6*u-15))
def ram(t,a,b):return float(mj(np.clip((t-a)/(b-a),0,1)))
class P:
    def __init__(s,q,extra='',edad=72):
        D=DIM[q];M=KG[q];sg={k:v/100*M for k,v in SEG['m' if q in('papa','hijo') else 'f'].items()};s.M=M
        p=lambda n:np.array([D[n][2],D[n][0],D[n][1]]);n=np.linalg.norm
        H=p('thigh_l');H0=np.array([H[0],0,H[2]]);s.mus=n(p('calf_l')-H);s.pan=n(p('foot_l')-p('calf_l'));s.tob=p('foot_l')[2];s.cad_y=H[1];s.H0=H0
        s.bra=n(p('lowerarm_l')-p('upperarm_l'));s.ant=n(p('hand_l')-p('lowerarm_l'));LU=np.array([0,0,.09]);sh=p('upperarm_l')-H0-LU;ca=p('head')-H0-LU
        fu=1. if edad>65 else 1.35;s.TAU=dict(leg=np.array([150,190,210])*fu,lum=150*fu,brazo=np.array([38,34,16,28])*fu);s.Fmax=95*fu
        def pierna(l,y):return f'''<body name="mus_{l}" pos="0 {y} 0"><joint name="cad_{l}" axis="0 -1 0" damping="6"/><geom type="capsule" fromto="0 0 0 0 0 -{s.mus}" size=".06" mass="{sg['mus']}"/><geom name="mu_{l}" type="sphere" size=".072" pos="-.01 0 -.17" mass=".01" contype="2" conaffinity="2" friction=".5 .005 .001"/><body name="pan_{l}" pos="0 0 -{s.mus}"><joint name="rod_{l}" axis="0 1 0" damping="6" range="0 145" limited="true"/><geom type="capsule" fromto="0 0 0 0 0 -{s.pan}" size=".045" mass="{sg['pan']}"/>
<body name="pie_{l}" pos="0 0 -{s.pan}"><joint name="tob_{l}" axis="0 -1 0" damping="6"/><geom type="box" pos=".055 0 -{s.tob-.015}" size=".125 .045 .015" mass="{sg['pie']}"/></body></body></body>'''
        def brazo(l,g):return f'''<body name="bra_{l}" pos="{sh[0]} {g*sh[1]} {sh[2]}"><joint name="hf_{l}" axis="0 -1 0" range="-50 150"/><joint name="ha_{l}" axis="{g} 0 0" range="-25 110"/><joint name="ht_{l}" axis="0 0 {-g}" range="-60 90"/><geom type="capsule" fromto="0 0 0 0 0 -{s.bra}" size=".04" mass="{sg['bra']}"/>
<body name="ant_{l}" pos="0 0 -{s.bra}"><joint name="co_{l}" axis="0 -1 0" range="10 140"/><geom type="capsule" fromto="0 0 0 0 0 -{s.ant}" size=".032" mass="{sg['ant']}"/><geom type="sphere" pos="0 0 -{s.ant+PALMA}" size=".035" mass="{sg['man']}"/><site name="wr_{l}" pos="0 0 -{s.ant}"/><site name="ma_{l}" pos="0 0 -{s.ant+PALMA}"/></body></body>'''
        X=f'''<mujoco><compiler angle="degree"/><option timestep="{DT}" gravity="0 0 -{G}" integrator="implicitfast" cone="elliptic"/><default><geom contype="0" conaffinity="0"/><joint armature=".01"/></default><worldbody>
<geom name="piso" type="plane" size="9 9 .1" contype="1" conaffinity="1" friction=".5 .005 .001"/>
<body name="pelvis" pos="{H0[0]} 0 {H0[2]}"><joint name="rx" type="slide" axis="1 0 0"/><joint name="rz" type="slide" axis="0 0 1"/><joint name="rp" axis="0 1 0"/><geom type="box" size=".08 .13 .07" pos="0 0 .05" mass="{sg['tro']*.33}"/>
<geom name="gl_l" type="sphere" size=".09" pos="-.03 .07 0" mass=".01" contype="2" conaffinity="2" friction=".5 .005 .001"/><geom name="gl_r" type="sphere" size=".09" pos="-.03 -.07 0" mass=".01" contype="2" conaffinity="2" friction=".5 .005 .001"/>
{pierna('l',s.cad_y)}{pierna('r',-s.cad_y)}<body name="torax" pos="0 0 .09"><joint name="ly" axis="0 0 1" range="-45 45" damping="22"/><joint name="lr" axis="1 0 0" range="-25 25" damping="22"/><joint name="lp" axis="0 1 0" range="-20 65" damping="34"/><geom type="capsule" fromto="0 0 .10 0 0 .28" size=".11" mass="{sg['tro']*.67}"/><geom type="sphere" pos="{ca[0]+.03} 0 {ca[2]+.07}" size=".09" mass="{sg['cab']}"/><site name="cab" pos="{ca[0]} 0 {ca[2]}"/>{brazo('l',1)}{brazo('r',-1)}</body></body>{extra}
</worldbody><equality><weld body1="pie_l" solref=".012 1"/><weld body1="pie_r" solref=".012 1"/></equality></mujoco>'''
        s.m=m=mujoco.MjModel.from_xml_string(X);s.d=mujoco.MjData(m);dv=lambda n:m.joint(n).dofadr[0]
        s.root=[dv('rx'),dv('rz'),dv('rp')];s.leg={l:[dv('tob_'+l),dv('rod_'+l),dv('cad_'+l)] for l in 'lr'};s.lu=[dv('ly'),dv('lr'),dv('lp')];s.br={l:[dv(k+'_'+l) for k in('hf','ha','ht','co')] for l in 'lr'}
        s.qa=lambda n:m.joint(n).qposadr[0];s.lib=np.zeros(m.nv,bool);s.lib[:]=False
        s.rd=np.zeros(3);s.ld=np.zeros(3);s.apoyo=1.;s.K=np.array([9000,14000,1400.]);s.B=np.array([900,1200,45.]);s.Klu=np.array([260,260,420.]);s.Blu=np.zeros(3)
        s.obj={'l':None,'r':None};s.gan={'l':(420,48),'r':(420,48)};s.post={'l':np.array([8,8,0,20])*RD,'r':np.array([8,8,0,20])*RD};s.kpost={'l':14.,'r':14.};s.ext={'l':np.zeros(3),'r':np.zeros(3)};s.F={'l':np.zeros(3),'r':np.zeros(3)};s.cop=[];s.reg=[];s.sat=0
    def site(s,n):return s.d.site(n).xpos.copy()
    def vel(s,n):
        J=np.zeros((3,s.m.nv));mujoco.mj_jacSite(s.m,s.d,J,None,s.m.site(n).id);return J,J@s.d.qvel
    def ini(s,rd,ld,arms):
        """coloca en la pose de partida (piernas por geometria)"""
        s.rd[:]=rd;s.ld[:]=ld;q=s.d.qpos;q[s.qa('rx')],q[s.qa('rz')],q[s.qa('rp')]=rd;q[s.qa('ly')],q[s.qa('lr')],q[s.qa('lp')]=ld
        a=s.rodilla(rd)
        for l in 'lr':
            q[s.qa('tob_'+l)],q[s.qa('rod_'+l)],q[s.qa('cad_'+l)]=a
            for k,v in zip(('hf','ha','ht','co'),arms[l]):q[s.qa(k+'_'+l)]=v*RD
        mujoco.mj_forward(s.m,s.d)
    def rodilla(s,rd):
        x,z=s.H0[0]+rd[0],s.H0[2]+rd[1]-s.tob;L=min(np.hypot(x,z),s.mus+s.pan-1e-5);k=np.pi-np.arccos((s.mus**2+s.pan**2-L*L)/2/s.mus/s.pan);b=np.arctan2(x,z);g=np.arcsin(np.clip(s.mus*np.sin(k)/L,-1,1))
        # pantorrilla inclinada adelante g+b, muslo atras k-(g+b)
        pan=g+b;mus=k-pan
        return [pan,k,mus+rd[2]]   # tobillo, rodilla, cadera (signos de los ejes)
    def alcanzar(s,it=400):
        """lleva las manos a su objetivo inicial sin mover el tronco"""
        for _ in range(it):
            mujoco.mj_forward(s.m,s.d)
            for l in 'lr':
                if s.obj[l] is None:continue
                J,_v=s.vel('ma_'+l);J=J[:,s.br[l]];e=s.obj[l]-s.site('ma_'+l);qa=[s.qa(k+'_'+l) for k in('hf','ha','ht','co')];q=s.d.qpos[qa]
                dq=J.T@np.linalg.solve(J@J.T+1e-3*np.eye(3),e);N=np.eye(4)-np.linalg.pinv(J)@J;dq+=.05*N@(s.post[l]-q);R=s.m.jnt_range[[s.m.joint(k+'_'+l).id for k in('hf','ha','ht','co')]];s.d.qpos[qa]=np.clip(q+.3*dq,R[:,0],R[:,1])
        mujoco.mj_forward(s.m,s.d);return {l:None if s.obj[l] is None else round(float(np.linalg.norm(s.obj[l]-s.site('ma_'+l))),3) for l in 'lr'}
    def paso(s):
        m,d=s.m,s.d;s.np=getattr(s,'np',0)+1;mujoco.mj_step1(m,d);b=d.qfrc_bias;f=np.zeros(m.nv);v=d.qvel;q=d.qpos
        r=np.array([q[s.qa('rx')],q[s.qa('rz')],q[s.qa('rp')]]);w=b[s.root]*np.array([1,1,1])*s.apoyo+s.K*np.array([1,s.apoyo,1])*(s.rd-r)-s.B*v[s.root]
        Msen=w[2]*(1-s.apoyo);w[2]*=s.apoyo   # sentado: el tronco se sostiene con la cadera contra el asiento
        s.dbg=(s.rd-r,w.copy())
        # brazos: fuerza de la mano limitada
        for l in 'lr':
            ix=s.br[l];tau=b[ix].copy()-np.array([1.4,1.4,.5,.9])*v[ix];qa=[s.qa(k+'_'+l) for k in('hf','ha','ht','co')]
            if s.obj[l] is not None:
                J,ve=s.vel('ma_'+l);kp,kd=s.gan[l];F=kp*(s.obj[l]-s.site('ma_'+l))-kd*ve;nF=np.linalg.norm(F);F*=min(1,s.Fmax/max(nF,1e-6));F=F+s.F[l];tau+=J[:,ix].T@F
                N=np.eye(4)-np.linalg.pinv(J[:,ix],rcond=.05)@J[:,ix];tau+=N@(s.kpost[l]*(s.post[l]-q[qa]))
            else:tau+=s.kpost[l]*(s.post[l]-q[qa])
            lim=s.TAU['brazo'];s.sat+=int((abs(tau)>lim).any());f[ix]=np.clip(tau,-lim,lim)
            if np.any(s.ext[l]):J,_=s.vel('ma_'+l);f+=J.T@s.ext[l]   # lo que el objeto le devuelve a la mano (3.a ley)
        ql=np.array([q[s.qa('ly')],q[s.qa('lr')],q[s.qa('lp')]]);f[s.lu]+=np.clip(b[s.lu]+s.Klu*(s.ld-ql)-s.Blu*v[s.lu],-s.TAU['lum'],s.TAU['lum'])
        # piernas: empujan el suelo para llevar la cadera a su sitio
        for l in 'lr':
            Jp=np.zeros((3,m.nv));Jr=np.zeros((3,m.nv));mujoco.mj_jacBody(m,d,Jp,Jr,m.body('pie_'+l).id);J=np.vstack([Jp[0],Jp[2],Jr[1]]);fc=np.linalg.solve(J[:,s.root].T,w/2);t=b[s.leg[l]]-J[:,s.leg[l]].T@fc;t[2]+=Msen/2;s.tl=t;lim=s.TAU['leg']/2*1.0
            s.sat+=int((abs(t)>lim).any());f[s.leg[l]]+=np.clip(t,-lim,lim)
        d.qfrc_applied[:]=f;mujoco.mj_step2(m,d);(s.np-1)%4 or s.cop.append(s.presion())
    def presion(s):
        """centro de presion (x) y roce que piden los pies, con las fuerzas reales de la simulacion"""
        m,d=s.m,s.d;mujoco.mj_rnePostConstraint(m,d);Fz=Mx=Fx=0.
        for l in 'lr':
            i=m.body('pie_'+l).id;t,f=d.cfrc_ext[i][:3],d.cfrc_ext[i][3:];c=d.subtree_com[m.body_rootid[i]];Mo=t+np.cross(c,f);Fz+=f[2];Fx+=np.hypot(f[0],f[1]);Mx+=Mo[1]
        return (-Mx/Fz if Fz>20 else 0.),Fx/max(Fz,20),Fz
    def media(s):
        c=np.array(s.cop[-12:]);s.cop=s.cop[-12:];fz=c[:,2].sum();return (c[:,0]*c[:,2]).sum()/max(fz,1),(c[:,1]*c[:,2]).sum()/max(fz,1),c[:,2].mean()
    def comx(s):return float(s.d.subtree_com[s.m.body('pelvis').id][0])
    def foto(s,t,**k):
        d=s.d;o=dict(t=round(t,4),rp=float(d.qpos[s.qa('rp')]),lum=[float(d.qpos[s.qa(n)]) for n in('ly','lr','lp')],cadera=[float(s.d.body('pelvis').xpos[i]) for i in range(3)])
        for l in 'lr':
            o['p'+l]=[d.body(n+l).xpos.round(5).tolist() for n in('mus_','pan_','pie_')];o['b'+l]=[d.body('bra_'+l).xpos.round(5).tolist(),d.body('ant_'+l).xpos.round(5).tolist(),s.site('wr_'+l).round(5).tolist(),s.site('ma_'+l).round(5).tolist()]
        c=s.media();o['cop']=[round(float(x),4) for x in c];o.update(k);s.reg.append(o)
def informe(R,n):
    t=np.array([r['t'] for r in R]);h=t[1]-t[0];o=[str(n)]
    for l in 'lr':
        w=np.array([r['b'+l][2] for r in R]);e=np.array([r['b'+l][1] for r in R]);sh=np.array([r['b'+l][0] for r in R]);v=np.linalg.norm(np.diff(w,axis=0),axis=1)/h;a,b=e-sh,w-e
        an=180-np.degrees(np.arccos(np.clip((a*b).sum(1)/np.linalg.norm(a,axis=1)/np.linalg.norm(b,axis=1),-1,1)));o.append(f"mano {l} {v.max():.2f} m/s@{t[v.argmax()]:.2f} codo {180-an.max():.0f}-{180-an.min():.0f} giro codo {np.abs(np.diff(an)).max()/h:.0f}/s")
    c=np.array([r['cop'] for r in R]);z=np.array([r['cadera'] for r in R]);vz=np.linalg.norm(np.diff(z,axis=0),axis=1)/h
    o.append(f"presion en suela {c[:,0].min():.3f}..{c[:,0].max():.3f} (vale -.07..+.18) roce pedido {c[:,1].max():.2f} (hay .8) cadera {vz.max():.2f} m/s");print(' | '.join(o))
def guarda(R,n,**k):json.dump(dict(fps=48,f=R,**k),open(f'../ph/tray{n}.json','w'));informe(R,n)
