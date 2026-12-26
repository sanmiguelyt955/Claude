from gente import *
TH=36.65*RD;HUB,LAR,OFF=.30,.86,.0155;A=[0,120*RD,-120*RD];T0=2.2*RD
def baston(th,base,fi):
    """mismas medidas que Baston() en escenas.html: devuelve mango, punto de la pata 2 donde agarra y altura del centro"""
    k=(th-T0)/(TH-T0);al=th*k;g=al-th;c,sn=np.cos(g),np.sin(g)
    Rx=lambda v:np.array([v[0],v[1]*c-v[2]*sn,v[1]*sn+v[2]*c])
    d=[Rx(np.array([np.sin(a)*np.sin(th),np.cos(th),np.cos(a)*np.sin(th)])) for a in A];o=[Rx(OFF*np.array([-np.cos(a),0,np.sin(a)])) for a in A]
    t=[p-q*HUB for p,q in zip(o,d)];y=-min(p[1] for p in t);t=[p+[0,y,0] for p in t]
    di=np.array([0,-np.sin(al)*.35,np.cos(al*.35)]);di/=np.linalg.norm(di);mg=t[0]+d[0]*LAR-di*.022;pa=t[2]+d[2]*SP;cg=np.mean([p+q*.36 for p,q in zip(t,d)],0)
    def w(p):X=np.cos(fi)*p[0]+np.sin(fi)*p[2];Z=-np.sin(fi)*p[0]+np.cos(fi)*p[2];return np.array([Z+base[0],X+base[1],p[1]])
    return w(mg),w(pa),cg[1]+0
SP=.56
_e=__import__('os').environ.get;BX,BY,LE,BJ,FI=[float(_e(k,v)) for k,v in (('BX','.42'),('BY','-.06'),('LE','22'),('BJ','.20'),('FI','-130'))]
def corre(q,clip,edad=72,fi=FI*RD,base=(BX,BY),T=4.05,k0=.35,k1=2.55,obs=None):
    s=P(q,edad=edad);H=DIM[q];esc=(H['upperarm_l'][1])/1.313
    B=lambda th:baston(th,base,fi);J=lambda th:tuple((a-b)/2e-4 for a,b in zip(B(th+1e-4),B(th-1e-4)))
    # el cuerpo baja lo justo para alcanzar la pata
    baja=max(.10,BJ*esc**3.5);pos=lambda c:(np.array([-.10*c,-.012-baja*c,(4+LE*c)*RD]),np.array([(2+8*c)*RD,-3*c*RD,(4+15*c)*RD]))
    c0=.72;s.post['r']=np.array([30,14,20,55])*RD;s.post['l']=np.array([35,12,15,45])*RD;s.obj['r'],s.obj['l'],_=B(T0);s.obj['l']=s.obj['l']+[-.05,.09,.05]
    s.ini(*pos(c0),{'l':[35,12,15,45],'r':[30,14,20,55]});e=s.alcanzar();th,w=T0,0.;I=.10;n=int(T/DT);tomo=None;p0=s.site('ma_l');fuerza=0;eq=0
    for i in range(n):
        t=i*DT;c=c0+(1-c0)*ram(t,.1,1.0)-1.0*ram(t,2.75,4.0)*.93;s.rd[:],s.ld[:]=pos(c);eq+=DT*6*(np.clip((s.comx()-.055)*4,-.3,.3)-eq);s.rd[0]-=eq*.06;s.rd[2]-=eq*.25
        ref=T0+(TH+.03-T0)*(.25*np.clip((t-k0)/(k1-k0),0,1)+.75*ram(t,k0,k1));m,p,h=B(th);dm,dp,dh=J(th);mr,pr,_=B(min(ref,TH))
        # mano derecha: sostiene el mango. mano izquierda: llega a la pata, la jala y la suelta
        s.obj['r']=mr;s.gan['r']=(700,60);Q=0.;s.ext['r'][:]=0;s.ext['l'][:]=0
        def une(l,pt,vt,k,b):
            nonlocal Q,fuerza
            _,v=s.vel('ma_'+l);F=k*(s.site('ma_'+l)-pt)+b*(v-vt);nf=np.linalg.norm(F);F*=min(1,160/max(nf,1e-6));s.ext[l][:]=-F;fuerza=max(fuerza,nf);return F
        Q+=une('r',m,dm*w,2500,45)@dm
        if t<k0:s.obj['l']=p0+(p-p0)*ram(t,.0,k0);s.gan['l']=(700,60)
        elif t<k1+.12:
            s.obj['l']=pr+(pr-p)*.5;s.gan['l']=(700,60);Q+=une('l',p,dp*w,2500*ram(t,k0-.02,k0+.12),45)@dp
        else:
            if tomo is None:tomo=s.site('ma_l')
            u=ram(t,k1+.12,k1+1.35);sh=s.site('ma_l');hb=s.d.body('bra_l').xpos;lib=np.array([hb[0]*.6+.06,H['hand_l'][0]+.02,hb[2]-s.bra-s.ant-PALMA+.045]);s.obj['l']=tomo*(1-u)+lib*u+np.array([.02,.05,.03])*np.sin(np.pi*u);s.gan['l']=(300,38)
        # bisagra: roce, tela que se estira al final y peso del baston (1,1 kg)
        Q+=-.35*np.tanh(w/.05)-1.1*w-1.1*G*dh-(420*max(0,th-(TH-.02))+9*w*(th>TH-.02))+200*max(0,T0-th)
        w+=DT*Q/I;th+=DT*w;s.paso()
        if i%20==0:s.foto(t,th=float(th),o=round(th/RD,1))
    from sentar import rem
    guarda(rem(s.reg),clip,base=list(base),fi=fi);print('  inicio a',e,'fuerza de mano max',round(fuerza),'N; abre a',round(th/RD,1),'saturado',s.sat)
if __name__=='__main__':{'2':lambda:corre('hija',2,46),'82':lambda:corre('papa',82,75),'92':lambda:corre('hijo',92,48)}[sys.argv[1]]()
