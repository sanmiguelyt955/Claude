"""Papa y caja se empujan de verdad (accion y reaccion). Cadera: 45 kg que siguen el recorrido 101 con fuerza de piernas LIMITADA; caja: 3,5 kg de madera sobre piedra.
Sale la caja y cuanto se desvia la cadera, que se devuelve al cuerpo dibujado. y arriba, z adelante."""
import json,sys,numpy as np,mujoco
from scipy.interpolate import CubicSpline
c=np.array(json.load(open('cad101.json')));TT=np.arange(len(c))/60;SP=CubicSpline(TT,c)
R=.105;OY,OZ=-.015,-.03
HB=.07
def corre(zf,mu,ug,j,fm=300,T=2.4,hz=60):
    g=''
    for z in(.156,-.156):g+=f'<geom type="box" pos="0 0 {z}" size=".20 .21 .006" mass=".7" friction="{mu} .005 .001"/>'
    for x in(.2,-.2):g+=f'<geom type="box" pos="{x} 0 0" size=".006 .21 .15" mass=".7" friction="{mu} .005 .001"/>'
    g+=f'<geom type="box" pos="0 .216 0" size=".205 .006 .155" mass=".7" friction="{mu} .005 .001"/>'
    g+=f'<geom type="box" pos="0 -.204 0" size=".20 .006 .15" mass=".5" friction="{mu} .005 .001"/>'
    m=mujoco.MjModel.from_xml_string(f'''<mujoco><option timestep=".001" gravity="0 -9.81 0" integrator="implicitfast" cone="elliptic"/><worldbody>
<geom type="plane" size="9 9 .1" zaxis="0 1 0" friction=".05 .005 .001"/><geom type="box" pos="0 {HB/2} {zf-j}" size=".17 {HB/2} .08" friction="{mu} .005 .001"/>
<body name="c" pos="0 {.2101+HB} {zf-.156}"><freejoint/>{g}</body>
<geom type="capsule" fromto=".18 .09 .0 .20 .49 .19" size=".058" friction=".4 .005 .001"/><geom type="capsule" fromto="-.18 .09 .02 -.20 .49 .19" size=".058" friction=".4 .005 .001"/><body name="gl" gravcomp="1"><joint name="hy" type="slide" axis="0 1 0"/><joint name="hz" type="slide" axis="0 0 1"/><geom type="sphere" size="{R}" pos=".075 0 0" mass="22.5" friction="{ug} .005 .001" solref=".03 1"/><geom type="sphere" size="{R}" pos="-.075 0 0" mass="22.5" friction="{ug} .005 .001" solref=".03 1"/></body></worldbody></mujoco>''')
    d=mujoco.MjData(m);of=np.array([OY,OZ]);p0=SP(0)[1:]+of;d.qpos[7:9]=p0;d.qvel[6:8]=SP(0,1)[1:];o=[];h=[];toca=None;Fm=0;f=np.zeros(6);gb=m.body('gl').id;mujoco.mj_forward(m,d)
    for i in range(int(T*1000)):
        t=i*.001;x,v,a=SP(t)[1:]+of,SP(t,1)[1:],SP(t,2)[1:]
        d.qfrc_applied[6:8]=45*a+np.clip(6000*(x-d.qpos[7:9])+700*(v-d.qvel[6:8]),-fm,fm)
        if len(o)<=t*hz:o.append([*map(float,d.qpos[:7])]);h.append([*map(float,d.qpos[7:9]-x)])
        mujoco.mj_step(m,d);S=0
        for k in range(d.ncon):
            e=d.contact[k]
            if gb in(m.geom_bodyid[e.geom1],m.geom_bodyid[e.geom2]):toca=toca or t;mujoco.mj_contactForce(m,d,k,f);S+=np.linalg.norm(f[:3])
        Fm=max(Fm,S)
    q=np.array(o);h=np.array(h);up=np.degrees(np.arccos(np.clip([1-2*(a[4]**2+a[6]**2) for a in q],-1,1)));return dict(fps=hz,f=o,h=h.tolist()),toca,Fm,up,q,h
def f(a):return a,corre(*a)
def di(a,r):s,t,F,up,q,h=r;print(a,'parada antes: %.0f gr'%up[30],'toca',t and round(t,2),'F %.0f N'%F,'max %.0f fin %.0f'%(up.max(),up[-1]),'z %.0f'%(100*(q[-1,2]-q[0,2])),'desvio cadera %.1f cm'%(100*abs(h).max()),up[36::9].round())
if __name__=='__main__':
    if len(sys.argv)>1:
        a=tuple(map(float,sys.argv[1:]));r=corre(*a);di(a,r);json.dump(r[0],open('caja101.json','w'))
    else:
        from multiprocessing import Pool
        L=[(zf,mu,.35,j,fm) for zf in(-.22,-.24,-.26,-.28,-.30) for mu in(.4,) for j in(.10,.12,.19,.21,.225) for fm in(250,)]
        with Pool(4) as P:
            for a,r in P.map(f,L):di(a,r)
