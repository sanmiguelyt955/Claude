"""Las manos del papa se apoyan en la caja y la vuelcan de verdad. Caja 3,5 kg sobre un ladrillo real (24x10x7 cm). Manos: 2,3 kg cada una, fuerza limitada.
z adelante, y arriba. Escribe caja101.json: f caja, m manos (izq y,z; der y,z), reflejo, izq, lad."""
import json,sys,numpy as np,mujoco
from scipy.interpolate import CubicSpline
c=np.array(json.load(open('cad101.json')));SP=CubicSpline(np.arange(len(c))/60,c);HB=.10;R=.105;TOP=.42+.07+.003;rm=.028
def corre(zf=-.25,j=.115,hz_=-.375,w=.026,bk=.018,t0=.42,mu=.45,T=2.7,izq=.36,um=3,R2=0,hg=.035):
    g=''
    for z in(.156,-.156):g+=f'<geom type="box" pos="0 0 {z}" size=".20 .21 .006" mass=".7" friction="{mu} .005 .001"/>'
    for x in(.2,-.2):g+=f'<geom type="box" pos="{x} 0 0" size=".006 .21 .15" mass=".7" friction="{mu} .005 .001"/>'
    g+=f'<geom type="box" pos="0 .216 0" size=".205 .006 .155" mass=".7" friction="{mu} .005 .001"/><geom type="box" pos="0 -.204 0" size=".20 .006 .15" mass=".5" friction="{mu} .005 .001"/>'
    H=''.join(f'<body name="m{n}" gravcomp="1"><joint type="slide" axis="0 1 0"/><joint type="slide" axis="0 0 1"/><geom type="sphere" size="{rm}" pos="{x} 0 0" mass="2.3" friction=".6 .005 .001" solref=".02 1"/></body>' for n,x in(('l',.192),('r',-.192)))
    m=mujoco.MjModel.from_xml_string(f'''<mujoco><option timestep=".001" gravity="0 -9.81 0" integrator="implicitfast" cone="elliptic"/><worldbody>
<geom type="plane" size="9 9 .1" zaxis="0 1 0" friction="{mu} .005 .001"/><geom type="box" pos="0 {HB/2} {zf-j}" size=".12 {HB/2} {hg}" friction="{mu} .005 .001"/>
<body name="c" pos="0 {.2101+HB} {zf-.156}"><freejoint/>{g}</body>
<body name="gl" gravcomp="1"><joint type="slide" axis="0 1 0"/><joint type="slide" axis="0 0 1"/><geom type="sphere" contype="1" conaffinity="1" size="{R}" pos=".075 0 0" mass="22.5" friction=".35 .005 .001" solref=".03 1"/><geom type="sphere" size="{R}" pos="-.075 0 0" mass="22.5" friction=".35 .005 .001" solref=".03 1"/></body>{H}</worldbody><contact><exclude body1="ml" body2="gl"/><exclude body1="mr" body2="gl"/></contact></mujoco>''')
    d=mujoco.MjData(m);of=np.array([-.015,-.03]);d.qpos[7:9]=SP(0)[1:]+of;d.qvel[6:8]=SP(0,1)[1:];y0=HB+.42+.009+rm
    for k in(9,11):d.qpos[k:k+2]=[y0+(.10 if k==9 else .001),hz_]
    mujoco.mj_forward(m,d);o=[];M=[];h=[];ts=None;Fm=[0,0];f=np.zeros(6);ids=[m.body('ml').id,m.body('mr').id];gl=m.body('gl').id;ram=lambda t,a,b:(lambda u:u*u*(3-2*u))(min(1,max(0,(t-a)/(b-a))))
    for i in range(int(T*1000)):
        t=i*.001;x,v,a=SP(t)[1:]+of,SP(t,1)[1:],SP(t,2)[1:];d.qfrc_applied[6:8]=45*a+np.clip(6000*(x-d.qpos[7:9])+700*(v-d.qvel[6:8]),-300,300)
        ang=np.degrees(np.arccos(np.clip(1-2*(d.qpos[4]**2+d.qpos[6]**2),-1,1)))
        if ts is None and ang>um:ts=t
        for n,q in((0,9),(1,11)):
            ap=ram(t,0,izq) if n==0 else 1;carga=w*ram(t,(t0+.05 if n==0 else t0-.25),t0+.30);tg=np.array([y0+.10*(1-ap)-carga,hz_-bk*ram(t,t0,t0+.35)])
            if ts and t>ts+.17:tg=np.array([y0+.12,hz_+.45])
            d.qfrc_applied[q:q+2] if 0 else None
            d.qfrc_applied[q-1:q+1]=np.clip(2600*(tg-d.qpos[q:q+2])-110*d.qvel[q-1:q+1],-85,85)
        if len(o)<=t*60:o.append([*map(float,d.qpos[:7])]);M.append([*map(float,[d.qpos[9],d.qpos[10],d.qpos[11],d.qpos[12]])]);h.append(d.qpos[7:9]-x)
        mujoco.mj_step(m,d);S=[0,0]
        for k in range(d.ncon):
            e=d.contact[k];b={m.geom_bodyid[e.geom1],m.geom_bodyid[e.geom2]};mujoco.mj_contactForce(m,d,k,f)
            if b&set(ids):S[0]+=np.linalg.norm(f[:3])
            if gl in b:S[1]+=np.linalg.norm(f[:3])
        Fm=[max(p,s) for p,s in zip(Fm,S)]
    q=np.array(o);up=np.degrees(np.arccos(np.clip(1-2*(q[:,4]**2+q[:,6]**2),-1,1)));M=np.array(M);M[:,[0,2]]-=rm
    return dict(fps=60,f=o,m=M.tolist(),reflejo=(ts or 9)+.17,izq=izq,lad=zf-j),ts,Fm,up,np.array(h)
if __name__=='__main__':
    kw=eval('dict('+(sys.argv[1] if len(sys.argv)>1 else '')+')');s,ts,F,up,h=corre(**kw);print('se va en',ts,'fuerza manos %.0f N, cadera %.0f N'%tuple(F),'desvio cadera %.1f cm'%(100*abs(h).max()),'angulo cada .15 s',up[::9].round());print('mano der z,y',np.array(s['m'])[::6,[3,2]].round(2).tolist()[:14]);json.dump(s,open('caja101.json','w'))
