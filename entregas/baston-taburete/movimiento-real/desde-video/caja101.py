"""Caja de madera (3,5 kg) empujada SOLO por la cadera del papa (recorrido real del cuerpo 101). y arriba, z adelante."""
import json,sys,numpy as np,mujoco
c=np.array(json.load(open('cad101.json')))
ram=lambda t,a,b:(lambda x:x*x*(3-2*x))(min(1,max(0,(t-a)/(b-a))))
def corre(zf,mu,ug,T=2.5,hz=60,oy=-.015,oz=-.03,r=.105,ju=-9,ex=0,t0=.58,t1=.95):
    ta=[(0,0,.144),(0,0,-.144)];g=''
    for z in(.156,-.156):g+=f'<geom type="box" pos="0 0 {z}" size=".20 .21 .006" mass=".7" friction="{mu} .005 .001"/>'
    for x in(.2,-.2):g+=f'<geom type="box" pos="{x} 0 0" size=".006 .21 .15" mass=".7" friction="{mu} .005 .001"/>'
    g+=f'<geom type="box" pos="0 .216 0" size=".205 .006 .155" mass=".7" friction="{mu} .005 .001"/>'
    m=mujoco.MjModel.from_xml_string(f'''<mujoco><option timestep=".001" gravity="0 -9.81 0" integrator="implicitfast" cone="elliptic"/><worldbody>
<geom type="plane" size="9 9 .1" zaxis="0 1 0" friction=".05 .005 .001"/><body name="c" pos="0 .21 {zf-.156}"><freejoint/>{g}</body>
<geom name="junta" type="box" pos="0 .0075 {ju-.03}" size=".6 .0075 .03" friction=".6 .005 .001"/><body name="gl" mocap="true" pos="0 0 0"><geom type="sphere" size="{r}" pos=".075 0 0" friction="{ug} .005 .001" solref=".02 1"/><geom type="sphere" size="{r}" pos="-.075 0 0" friction="{ug} .005 .001" solref=".02 1"/></body></worldbody></mujoco>''')
    d=mujoco.MjData(m);o=[];toca=None;pen=0;P=lambda t:np.array([np.interp(t,np.arange(len(c))/60,c[:,k]) for k in range(3)])+[0,oy,oz-ex*(ram(t,t0,t1)-ram(t,1.05,1.9))]
    d.mocap_pos[0]=P(0);mujoco.mj_forward(m,d);Fm=0;f=np.zeros(6)
    for i in range(int(T/.001)):
        t=i*.001;d.mocap_pos[0]=P(t)
        if i%int(1000/hz)==0:pass
        if len(o)<=t*hz:o.append([*map(float,d.qpos[:7])])
        mujoco.mj_step(m,d)
        for j in range(d.ncon):
            e=d.contact[j]
            if max(e.geom1,e.geom2)>=7:
                toca=toca or t;pen=min(pen,e.dist);mujoco.mj_contactForce(m,d,j,f);Fm=max(Fm,f[0])
    q=np.array(o);up=np.degrees(np.arccos(np.clip([1-2*(a[4]**2+a[6]**2) for a in q],-1,1)))
    return dict(fps=hz,f=o),toca,pen,Fm,up,q
if len(sys.argv)<2:
    for zf in(-.26,-.29,-.32,-.35):
        for mu in(.4,.55,.7):
            for ug in(.3,.5):
                s,t,p,F,up,q=corre(zf,mu,ug);print(zf,mu,ug,'toca',t,'hunde %.1f cm'%(p*100),'F %.0f N'%F,'inclina max %.0f fin %.0f'%(up.max(),up[-1]),'retrocede %.0f cm'%(100*(q[0,2]-q[-1,2])),'x %.1f'%(100*abs(q[:,0]).max()))
else:
    a=list(map(float,sys.argv[1:5]));s,t,p,F,up,q=corre(a[0],a[1],.35,ju=a[0]-.312-a[2],oy=-.015+a[3]);json.dump(s,open('caja101.json','w'));print('toca',t,'hunde',round(p*100,1),'cm F',round(F));print(up[::12].round(),(q[::12,2]).round(2))
