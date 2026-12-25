"""Fisica del cuerpo con MuJoCo. El guion (escena_carrito) solo dice a donde quiere ir cada parte; aqui un cuerpo de 62 kg, con gravedad,
huesos de largo fijo, articulaciones con tope y musculos blandos, lo intenta. Los codos y hombros no se dictan: salen de la fisica."""
import mujoco,numpy as np
def xml(k):
    b=lambda n,p,hijo='',**a:f'<body name="{n}" pos="{p[0]} {p[1]} {p[2]}">{hijo}</body>'
    def jt(n,ax,lo,hi,st,da):return f'<joint name="{n}" type="hinge" axis="{ax}" range="{lo} {hi}" stiffness="{st}" damping="{da}"/>'
    def brazo(s,sg):   # sg=-1 derecha
        ab='-1 0 0' if sg<0 else '1 0 0';ro=f'0 0 {-sg}'
        return f'''<body name="br_{s}" pos="0 {sg*.18*k} {(.47-.03)*k if 0 else .47*k-.03}">{jt('hf_'+s,'0 -1 0',-35,150,1.5,1.6)}{jt('ha_'+s,ab,-8,80,4,1.6)}{jt('hr_'+s,ro,-35,70,1.5,.8)}
<geom type="capsule" fromto="0 0 0 0 0 {-.29*k}" size=".045" mass="1.7"/><site name="hom_{s}"/>
<body name="an_{s}" pos="0 0 {-.29*k}">{jt('co_'+s,'0 -1 0',6,142,.6,.9)}<geom type="capsule" fromto="0 0 0 0 0 {-.265*k}" size=".035" mass="1.1"/><geom type="sphere" pos="0 0 {-.265*k-.05}" size=".035" mass=".4"/><site name="codo_{s}"/><site name="mun_{s}" pos="0 0 {-.265*k}"/></body></body>'''
    def pierna(s,sg):
        ab='-1 0 0' if sg<0 else '1 0 0'
        return f'''<body name="mu_{s}" pos="0 {sg*.095*k} 0">{jt('cf_'+s,'0 -1 0',-25,125,2,5)}{jt('ca_'+s,ab,-20,45,6,5)}{jt('cr_'+s,'0 0 1',-40,40,4,3)}
<geom type="capsule" fromto="0 0 0 0 0 {-.42*k}" size=".065" mass="7"/><site name="cad_{s}"/>
<body name="pn_{s}" pos="0 0 {-.42*k}">{jt('ro_'+s,'0 1 0',2,140,1,4)}<geom type="capsule" fromto="0 0 0 0 0 {-.39*k}" size=".045" mass="2.8"/><site name="rod_{s}"/>
<body name="pie_{s}" pos="0 0 {-.39*k}">{jt('ty_'+s,'0 1 0',-50,40,2,1.5)}{jt('tx_'+s,'1 0 0',-20,20,4,1.5)}<geom name="suela_{s}" type="box" pos=".05 0 -.055" size=".115 .042 .02" mass=".8" contype="1" conaffinity="1" friction="1 .01 .001"/><site name="tob_{s}"/><site name="punta_{s}" pos=".15 0 -.04"/></body></body></body>'''
    mo=''.join(f'<body name="t_{n}" mocap="true"><site name="t_{n}"/></body>' for n in ('pelvis','torso','cabeza','mun_d','mun_i','pie_d','pie_i'))
    # solref = tiempo de respuesta del musculo (s) y amortiguacion: la cadera manda, el tronco y la cabeza llegan despues
    w=lambda n,b_,tc,ts,z=1:f'<weld name="w_{n}" body1="t_{n}" body2="{b_}" relpose="0 0 0 1 0 0 0" torquescale="{ts}" solref="{tc} {z}" solimp=".85 .97 .02"/>'
    return f'''<mujoco><compiler angle="degree"/><option timestep=".002" gravity="0 0 -9.81" integrator="implicitfast" iterations="60"/>
<default><geom contype="0" conaffinity="0"/><site size=".005"/></default>
<worldbody><geom name="piso" type="plane" size="20 20 .1" contype="1" conaffinity="1" friction="1 .01 .001"/>{mo}
<body name="pelvis" pos="0 0 1"><freejoint/><geom type="box" size=".08 .13 .07" mass="9"/><site name="hip"/>{pierna('d',-1)}{pierna('i',1)}
<body name="torso" pos="0 0 0">{jt('ly','0 1 0',-15,75,30,9)}{jt('lx','1 0 0',-20,20,60,9)}{jt('lz','0 0 1',-25,25,60,9)}<geom type="capsule" fromto="0 0 .08 0 0 {.40*k}" size=".11" mass="22"/><site name="pecho" pos="0 0 {.47*k}"/><site name="cuello" pos="0 0 {.47*k+.05}"/>
{brazo('d',-1)}{brazo('i',1)}<body name="cabeza" pos="0 0 {.47*k+.05}">{jt('ny','0 1 0',-45,45,6,1.4)}{jt('nx','1 0 0',-20,20,8,1.4)}{jt('nz','0 0 1',-65,65,3,1.2)}<geom type="sphere" pos=".035 0 .13" size=".09" mass="4.6"/><site name="cabeza" pos=".035 0 .13"/><site name="nariz" pos=".153 0 .13"/></body></body></body></worldbody>
<equality>{w('pelvis','pelvis',.045,.35)}{w('torso','torso',.07,2.5)}{w('cabeza','cabeza',.09,1.5)}{w('pie_d','pie_d',.016,.4)}{w('pie_i','pie_i',.016,.4)}
<connect name="w_mun_d" site1="t_mun_d" site2="mun_d" solref=".03 1" solimp=".9 .98 .01"/><connect name="w_mun_i" site1="t_mun_i" site2="mun_i" solref=".03 1" solimp=".9 .98 .01"/></equality></mujoco>'''
def q_(M):
    o=np.zeros(4);mujoco.mju_mat2Quat(o,np.asarray(M,float).flatten());return o
u_=lambda v:v/np.linalg.norm(v)
def ejes(x,z=None,y=None):
    if z is not None:z=u_(z);y=u_(np.cross(z,x));return np.column_stack([np.cross(y,z),y,z])
    x=u_(x);z=u_(np.cross(x,y));return np.column_stack([x,np.cross(z,x),z])
def simular(guion,t0,t1,k,fps=24,previo=1.6):
    """guion(t) -> dict J de posiciones deseadas. Devuelve lista de J simulados, uno por cuadro, y un informe."""
    m=mujoco.MjModel.from_xml_string(xml(k));d=mujoco.MjData(m);mid={n:m.body('t_'+n).mocapid[0] for n in ('pelvis','torso','cabeza','mun_d','mun_i','pie_d','pie_i')}
    def meta(t):
        J=guion(t);izq=u_(J['cad_i']-J['cad_d']);up=u_(J['pecho']-J['hip']);fw=np.cross(izq,[0,0,1.]);fw=u_(fw);o={}
        inc=np.arctan2(up@fw,up[2]);R=lambda a:ejes(fw*np.cos(a)-np.array([0,0,1.])*np.sin(a),fw*np.sin(a)+np.array([0,0,1.])*np.cos(a))
        o['pelvis']=(J['hip'],q_(R(inc*.45)));o['torso']=(J['hip'],q_(R(inc)))
        n=u_(J['nariz']-J['cabeza']);z=np.array([0,0,1.]);hz=np.hypot(n[0],n[1])   # cuello con tope: gira hasta 35 grados e inclina hasta 38
        gi=np.clip(np.arctan2(n@izq,n@fw),-.61,.61)*min(1,max(0,(hz-.45)/.3));ba=np.clip(np.arctan2(n[2],hz),-.66,.3);x=(fw*np.cos(gi)+izq*np.sin(gi))*np.cos(ba)+z*np.sin(ba);o['cabeza']=(J['cuello'],q_(ejes(x,z-x*(z@x))))
        for s in 'di':
            o['mun_'+s]=(J['mun_'+s],np.array([1.,0,0,0]));p=J['pie_'+s]-J['tob_'+s];p=np.array([p[0],p[1],0]);lev=max(0,J['tob_'+s][2]-.075);a=-min(.45,lev*5);p=u_(p);o['pie_'+s]=(J['tob_'+s],q_(ejes(p*np.cos(a)-np.array([0,0,1.])*np.sin(a)*-1*-1,p*np.sin(a)+np.array([0,0,1.])*np.cos(a))))
        return o,J
    def pon(t):
        o,J=meta(t)
        for n,(p,q) in o.items():d.mocap_pos[mid[n]]=p;d.mocap_quat[mid[n]]=q
        return J
    pon(t0);d.qpos[:3]=d.mocap_pos[mid['pelvis']];d.qpos[3:7]=d.mocap_quat[mid['pelvis']]
    for s in 'di':
        for n,v in (('cf_',12),('ro_',22),('hf_',15),('co_',40)):d.qpos[m.joint(n+s).qposadr[0]]=np.radians(v)
    for _ in range(int(previo/m.opt.timestep)):mujoco.mj_step(m,d)
    N=['hip','pecho','cuello','cabeza','nariz']+[a+'_'+s for a in ('cad','rod','tob','hom','codo','mun') for s in 'di'];sal=[];inf=[]
    nf=int(round((t1-t0)*fps));d.time=0
    for f in range(nf):
        while d.time<f/fps-1e-6:
            pon(t0+d.time);mujoco.mj_step(m,d)
        J=pon(t0+f/fps);K={n:d.site(n).xpos.copy() for n in N}
        for s in 'di':K['pie_'+s]=d.site('punta_'+s).xpos.copy()
        sal.append(K);inf.append(dict(mano=[np.linalg.norm(K['mun_'+s]-J['mun_'+s]) for s in 'di'],codo=[np.degrees(d.joint('co_'+s).qpos[0]) for s in 'di'],hom=[np.degrees(d.joint('hf_'+s).qpos[0]) for s in 'di'],rod=[np.degrees(d.joint('ro_'+s).qpos[0]) for s in 'di'],pie=[min(K['tob_'+s][2]-.075,9) for s in 'di']))
    return sal,inf
