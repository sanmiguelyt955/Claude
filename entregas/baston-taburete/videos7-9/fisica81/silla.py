from gente import *
from sentar import rem
# silla plegable cerrada, 3,2 kg, de pie frente a el: x adelante, ancho .42 en y
Y,X=.17,.30
barra=lambda a,b,r,m:f'<geom type="capsule" fromto="{a[0]} {a[1]} {a[2]} {b[0]} {b[1]} {b[2]}" size="{r}" mass="{m}" contype="1" conaffinity="1" friction=".5 .005 .001" solref=".006 1"/>'
SI=f'<body name="silla" pos="{X} {Y} .075"><freejoint name="silla"/>'+barra((0,-.21,.012),(0,-.21,.86),.011,.55)+barra((0,.21,.012),(0,.21,.86),.011,.55)+barra((.045,-.19,.012),(.03,-.19,.62),.011,.35)+barra((.045,.19,.012),(.03,.19,.62),.011,.35)+barra((0,-.21,.86),(0,.21,.86),.012,.2)+'<geom type="box" pos=".004 0 .72" size=".011 .19 .095" mass=".4"/><geom type="box" pos=".034 0 .40" size=".011 .19 .18" mass=".8"/><site name="bar" pos="0 .02 .86"/></body>'
def corre(T=4.05,suelta=.35,reac=.22):
    s=P('hijo',SI,48);m,d=s.m,s.d;s.Fmax=150;qs=m.joint('silla').qposadr[0];vs=m.joint('silla').dofadr[0];bi=m.body('silla').id;a0=float(__import__('os').environ.get('A0','6'))*RD
    d.qpos[qs:qs+7]=[X-.09,Y,.004,np.cos(a0/2),0,np.sin(a0/2),0];s.post['l']=np.array([35,8,20,60])*RD;s.post['r']=np.array([6,9,0,22])*RD
    mujoco.mj_forward(m,d);s.obj['l']=s.site('bar').copy();s.ini([0,-.012,3*RD],[0,0,4*RD],{'l':[35,8,20,60],'r':[6,9,0,22]});e=s.alcanzar();n=int(T/DT);asido=True;co=None;ko=None;caida=0;eq=0;hg=None;ini=s.site('ma_l');piso=None
    for i in range(n):
        t=i*DT;s.ext['l'][:]=0;d.xfrc_applied[bi]=0;b=s.site('bar').copy();_,vb=s.vel('bar');h=s.site('ma_l');_,vh=s.vel('ma_l');gi=np.arctan2(d.xmat.reshape(-1,3,3)[bi][0,2],d.xmat.reshape(-1,3,3)[bi][2,2])
        if asido and co is None and t>=suelta:asido=False;ko=t
        if not asido and co is None and t>ko+reac and np.linalg.norm(b-h)<.06 and gi>28*RD:asido=True;co=t;hg=h.copy();cg=gi
        if asido:
            k=1 if co is None else ram(t,co,co+.06);F=(3500*(h-b)+60*(vh-vb))*k;nf=np.linalg.norm(F);F*=min(1,150/max(nf,1e-6));s.ext['l'][:]=-F;d.xfrc_applied[bi,:3]=F;d.xfrc_applied[bi,3:]=np.cross(b-d.xipos[bi],F);caida=max(caida,nf if co else 0)
        # intencion: seguir la barra 0,22 s tarde, agarrarla, enderezarla
        A=ram(t,(ko or 9)+reac-.04,(ko or 9)+reac+float(__import__('os').environ.get('TR','.65')))
        V=0 if co is None else ram(t,co+.25,co+1.75);c=A*(1-V)
        s.rd[:]=[-.13*c,-.012-.07*c,(3+29*c)*RD];s.ld[:]=[-13*c*RD*0,0,(4+20*c)*RD];eq+=DT*6*(np.clip((s.comx()-.06)*4,-.3,.3)-eq);s.rd[0]-=eq*.05;s.rd[2]-=eq*.15
        if ko is None:s.obj['l']=ini;s.gan['l']=(900,80)
        elif co is None:
            if t<ko+reac:s.gan['l']=(120,24);s.obj['l']=ini+[0,0,-.02]
            else:g0=ram(t,ko+reac-.01,ko+reac+.22);s.gan['l']=(120+440*g0,24+24*g0);u=min(1,(t-ko-reac)/.5);s.obj['l']=(b+vb*.10)*u+(1-u)*np.array([.62,.19,.80])
        else:
            u=ram(t,co+.12,co+1.55);g=cg*(1-u)+a0*.55*u;pie=np.array([d.xpos[bi][0],0,0]);r=.86;fr=np.array([X0(d,bi)+r*np.sin(g),hg[1],.012+r*np.cos(g)]);s.obj['l']=fr;s.gan['l']=(800,80)
        s.obj['r']=None;s.post['r']=np.array([6-22*c,9+14*c,0,22+16*c])*RD;s.kpost['r']=16
        s.paso()
        if i%20==0:s.foto(t,o=round(gi/RD,1),silla=[*map(float,d.xpos[bi]),*map(float,d.xquat[bi])])
    guarda(rem(s.reg),91,suelta=ko,agarra=co);print('  inicio',e,'suelta',ko,'agarra',co,'a',None if co is None else round(cg/RD),'grados, fuerza',round(caida),'N saturado',s.sat)
def X0(d,bi):return float(d.xpos[bi][0])
if __name__=='__main__':corre()
