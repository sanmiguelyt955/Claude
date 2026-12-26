from gente import *
from sentar import rem
def corre(T=4.05,va=.35,reac=.25):
    """carrito de 9 kg con mandado; un borde de la banqueta frena las ruedas hasta que ella se recarga de mas"""
    s=P('mama');H=.90;x,v=.33,0.;M=9.;W={'l':np.array([0,.13,0]),'r':np.array([0,-.13,0])};pos=lambda:np.array([x,0,H]);s.gan={'l':(700,60),'r':(700,60)}
    for l in 'lr':s.post[l]=np.array([42,8,12,38])*RD;s.obj[l]=pos()+W[l]
    s.ini([-.05,-.018,15*RD],[0,0,12*RD],{l:[42,8,12,38] for l in 'lr'});e=s.alcanzar();n=int(T/DT);ido=None;xm=x;eq=0;xs=x
    for i in range(n):
        t=i*DT;Ft=0.
        for l in 'lr':
            p=pos()+W[l];_,vh=s.vel('ma_'+l);F=2500*(s.site('ma_'+l)-p)+45*(vh-np.array([v,0,0]));nf=np.linalg.norm(F);F*=min(1,150/max(nf,1e-6));s.ext[l][:]=-F;Ft+=F[0]
        if ido is None and abs(Ft)>30:ido=t
        if ido is None:v=0.
        else:v+=DT*(Ft-3.*np.tanh(v/.02)-2*v)/M;x+=DT*v
        xm=max(xm,x)
        r=0 if ido is None else ram(t,ido+reac,ido+reac+.55);fin=0 if ido is None else ram(t,ido+1.45,ido+3.1)
        # se recarga cada vez mas; al irse el carrito sus brazos van detras 0,25 s tarde y luego lo frena y lo trae
        emp=(9+15*ram(t,0,.32))*(1-r) ;bajo=24*(1-.7*r)
        for l in 'lr':
            if ido is None or t<ido+reac:s.gan[l]=(160,26);tx=.33 if ido is None else x-.02
            else:s.gan[l]=(520,55);tx=xs+(.40-xs)*fin
            s.obj[l]=np.array([tx,W[l][1],H]);s.F[l][:]=[emp,0,-bajo]
        if ido is not None and t<ido+reac+.35:xs=x+v*.10
        c=(0 if ido is None else ram(t,ido+.10,ido+.95))*(1-fin)
        s.rd[:]=[-.05-.055*c+.03*fin,-.018-.035*c,(15+15*c-9*fin)*RD];s.ld[2]=(12+9*c-6*fin)*RD;eq+=DT*6*(np.clip((s.comx()-.075)*4,-.3,.3)-eq);s.rd[0]-=eq*.05
        s.paso()
        if i%20==0:s.foto(t,o=[round(x,3),round(Ft)],carro=float(x))
    guarda(rem(s.reg),1,ido=ido);print('  inicio',e,'se va en',ido,'recorre',round(xm-.33,2),'m, saturado',s.sat)
if __name__=='__main__':corre()
