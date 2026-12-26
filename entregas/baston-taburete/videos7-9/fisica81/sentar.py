from gente import *
D=json.load(open('../ph/med.json'))['o']
def camino():
    """camino normal de la cadera y del tronco al sentarse (papa, 1,62 m)"""
    o=[]
    for f in D:
        a=np.degrees(np.arctan2(f['neck_01'][2]-f['pelvis'][2],f['neck_01'][1]-f['pelvis'][1]))-5;o.append([f['thigh_l'][2],f['thigh_l'][1],a])
    o=np.array(o)[2:19];return o-o[0]
C=camino()
def corre(q,clip,dur=2.1,T=4.05,t0=.0):
    esc=DIM[q]['thigh_l'][1]/DIM['papa']['thigh_l'][1];H=.495;fx=float(__import__('os').environ.get('FX','.86'));hx=C[-1,0]*esc*fx
    s=P(q,f'''<body name="tela" pos="{hx-.02} 0 {H-.012}"><joint name="tela" type="slide" axis="0 0 1" stiffness="11000" damping="420"/><geom type="box" size=".17 .17 .012" mass=".5" contype="2" conaffinity="2" friction=".5 .005 .001"/></body>''')
    zf=H+.09-.035-s.H0[2];MA=np.array([hx+.334,0,.672]);sent=lambda t:mj(np.clip((t-t0)/dur,0,1))
    def cad(t):
        u=np.clip((t-t0)/dur,0,1);u=np.clip(.45*u+.55*mj(u),0,1)*(len(C)-1);i=min(int(u),len(C)-2);c=C[i]*(1-u+i)+C[i+1]*(u-i);return np.array([c[0]*esc*fx,c[1]/C[-1,1]*zf,c[2]])
    s.post['l']=np.array([22,10,5,38])*RD;s.post['r']=np.array([30,-2,35,45])*RD;s.obj['r']=MA+[0,0,.0];s.obj['l']=None
    s.ini([-.035,-.055,11*RD],[0,0,8*RD],{'l':[10,8,0,20],'r':[25,0,20,40]});e=s.alcanzar();s.gan['r']=(900,70);toca=xt=None;eq=0.;k0=lambda t:ram(t,t0,t0+dur);n=int(T/DT);pal0=s.site('ma_l');lib=1
    pes=s.d.subtree_com
    for i in range(n):
        t=i*DT;c=cad(t);k=ram(t,t0+dur,t0+dur+.7);res=.018*np.sin(np.pi*ram(t,2.15,3.25));tr=c[2]
        ob=.075 if toca is None else -.02
        eq=eq+DT*2.2*(np.clip((ob-s.comx())*5,-.05,.42)*(1 if toca is None else 0)-eq)*3
        a0=1-k0(t);s.rd[:]=[c[0]-.035*a0,c[1]*(1-.055/abs(zf))-.055,(tr*.62+11*a0)*RD+eq*.7];s.ld[2]=(3+tr*.38+5*a0)*RD-res*2.2+eq*.3
        if toca is None and s.d.ncon and any(min(a.geom1,a.geom2)>0 for a in s.d.contact):toca=t
        if toca is not None:s.apoyo=1-.90*ram(t,toca,toca+.7)
        if toca is not None:
            if xt is None:xt=float(s.d.qpos[s.qa('rx')])
            s.rd[0]=xt+(s.rd[0]-xt)*.25
        # mano izquierda: baja al muslo y se queda con su peso encima
        h,r=s.d.body('mus_l').xpos,s.d.body('pan_l').xpos;ej=(r-h)/np.linalg.norm(r-h);nn=np.cross(ej,[0,1,0]);nn*=np.sign(nn[2]+1e-6);mus=h+ej*s.mus*.62+nn*.095;k2=ram(t,.45,1.75);s.obj['l']=pal0*(1-k2)+mus*k2;s.gan['l']=(260,34)
        s.paso()
        if i%20==0 and len(s.reg)<195:s.foto(i*DT)
    # a 48 por segundo exactos
    guarda(rem(s.reg),clip,seat=[hx-.02,0],toca=toca);print('  mano inicial a',e,'toca asiento',toca,'hunde',round(float(s.d.qpos[s.qa('tela')]),3),'fuerza al limite',s.sat)
def rem(R):
    """de 50 a 48 cuadros por segundo"""
    def mez(a,b,u):
        if isinstance(a,dict):return {k:mez(a[k],b[k],u) for k in a}
        if isinstance(a,list):return [mez(x,y,u) for x,y in zip(a,b)]
        return a if isinstance(a,(str,type(None),bool)) else a+(b-a)*u
    o=[]
    for i in range(195):
        x=i/48*50;j=int(x)
        if j+1>=len(R):break
        o.append(mez(R[j],R[j+1],x-j))
    return o
if __name__=='__main__':
    {'3':lambda:corre('mama',3),'83':lambda:corre('papa',83),'93':lambda:corre('mama',93)}[sys.argv[1]]()
