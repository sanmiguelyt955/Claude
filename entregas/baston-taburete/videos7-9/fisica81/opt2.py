import sys,time,numpy as np,mujoco,cma,json
from multiprocessing import Pool
from cuerpo import *
J=['tob','rod','cad','lum','hom','cod'];TB=np.array([0,.25,.6,1.1,1.75,2.4,3.0]);NB=5
DE=np.array([5,11,6,0,6,18.]);REAC=.20   # tarda 0,2 s en reaccionar (brazos y piernas de mayores: ~0,16-0,28 s)
ESC=np.array([10,22,24,14,16,16.])
XF=float(sys.argv[2]) if len(sys.argv)>2 else -.30
import os;MU=float(os.environ.get('MU','.35'));MC=float(os.environ.get('MC','3.5'));PR=int(os.environ.get('PR','4'));model=mujoco.MjModel.from_xml_string(xml(XF,MU,MC));NA=5;TA=np.array([0,.35,.7,1.05,1.4]);T=5.3;DT=model.opt.timestep
act=[mujoco.mj_id2name(model,mujoco.mjtObj.mjOBJ_ACTUATOR,i) for i in range(model.nu)]
qa=np.array([model.joint(a).qposadr[0] for a in act]);va=np.array([model.joint(a).dofadr[0] for a in act])
b=[a if a in KP else a[:3] for a in act];kp=np.array([KP[x] for x in b],float);kd=np.array([KD[x] for x in b],float);tm=np.array([TAU[x] for x in b],float)
par=np.array([x in('tob','rod','cad') for x in b]);kp[par]/=2;kd[par]/=2;tm[par]/=2
idx=np.array([J.index(a[:3]) if a!='cue' else -1 for a in act])
ASI=np.array([{'hom_i':5.,'cod_i':9.}.get(a,0.) for a in act]);iz,ip=model.joint('rz').dofadr[0],model.joint('rp').dofadr[0];il=model.joint('lum').dofadr[0]
g=lambda n:model.geom(n).id;GL=[g('gl_d'),g('gl_i')];CB=model.body('caja').id;PI=model.body('pie_d').id
hu=lambda x:x*x*(3-2*x)
def interp(tk,V,t):
    i=np.clip(np.searchsorted(tk,t)-1,0,len(tk)-2);u=np.clip((t-tk[i])/(tk[i+1]-tk[i]),0,1);return V[i]+(V[i+1]-V[i])*hu(u)
def corre(p,rec=False):
    A=np.vstack([np.zeros(3),p[:NA*3-3].reshape(NA-1,3)*np.array([5,8,8.])]);B=p[NA*3-3:].reshape(NB,6)*ESC
    base=np.array([[20,75,95,20,14,24],[24,70,100,25,14,26],[20,50,72,18,12,24],[12,28,35,8,9,20],[7,14,12,2,7,18.]])
    B=np.vstack([base+B,DE])
    d=mujoco.MjData(model);r=ref(0)
    for n,v in (('tob',5),('rod',11),('cad',6)):
        for s in 'di':d.joint(f'{n}_{s}').qpos[0]=np.radians(v)
    for s in 'di':d.joint('hom_'+s).qpos[0]=np.radians(5);d.joint('cod_'+s).qpos[0]=np.radians(18)
    mujoco.mj_forward(model,d);d.joint('rz').qpos[0]-=d.geom('suela_d').xpos[2]-.0145;mujoco.mj_forward(model,d)
    tc=None;c=0;out=[];zmin=9;ta=0;tq=0;u0=None;sat=0;vel=0;arm=0;n=int(T/DT);x0=d.body('pie_d').xpos[0];w=0
    for k in range(n):
        t=k*DT
        if k%5==0:
            t1=max(0,t-.5);a=interp(TA,A,t1) if t1<1.4 else A[-1];q=ref(t1);obj=np.array([q[0]+a[0],q[1]+a[1],q[2]+a[2],q[3],8+10*min(1,t1),20+14*min(1,t1)])
            if tc is not None and t>tc+REAC:
                if w==0:ob0=ult.copy();w=1
                obj=interp(np.r_[0,TB[1:]],np.vstack([ob0,B]),t-tc-REAC)
            ult=obj
            tg=np.radians(np.where(idx>=0,obj[idx],-4.)+ASI);
        tau=np.clip(kp*(tg-d.qpos[qa])-kd*d.qvel[va],-tm,tm)
        # gravedad de los brazos la sostiene el musculo solo en parte: cuelgan
        d.ctrl[:]=tau;mujoco.mj_step(model,d)
        if tc is None:
            for i in range(d.ncon):
                e=d.contact[i];bb={model.geom_bodyid[e.geom1],model.geom_bodyid[e.geom2]}
                if CB in bb and not (0 in bb):tc=t;break
        zp=d.qpos[model.joint('rz').qposadr[0]]+.888;zmin=min(zmin,zp)
        if not np.isfinite(zp) or zp<.30:return (900-100*t if not rec else (900,out,tc))
        if rec and k%int(round(1/60/DT))==0:pass
        if k%5==0:
            tq+=np.mean((tau/tm)**2);sat+=np.mean(np.abs(tau)>=tm*.99)
            hv=0
            for s in 'di':
                v=np.zeros(6);mujoco.mj_objectVelocity(model,d,mujoco.mjtObj.mjOBJ_SITE,d.site('mano_'+s).id,v,0);hv=max(hv,np.linalg.norm(v[3:]))
                arm+=max(0,d.site('mano_'+s).xpos[2]-(d.body('bra_'+s).xpos[2]-.18))*8
            vel+=max(0,hv-1.0)**2*4+max(0,d.qvel[iz]-.50)**2*60+max(0,abs(d.qvel[ip]+d.qvel[il])-1.5)**2*2;c+=max(0,abs(d.body('pie_d').xpos[0]-x0)-.02)*20
            c+=max(0,abs(d.qvel[va[idx==1][0]])-3.2)**2*.4
        if rec and k%1==0 and len(out)<=t*48:
            out.append(dict(t=t,q={n:float(d.joint(n).qpos[0]) for n in ['rx','rz','rp','lum','cue']+[f'{a}_{s}' for a in('tob','rod','cad','hom','cod') for s in 'di']},caja=[*map(float,d.body('caja').xpos),*map(float,d.body('caja').xquat)],pel=float(zp),mano=float(hv)))
    fin=d.qpos;rp=np.degrees(d.joint('rp').qpos[0]);N=n/5
    if tc is None:return 700 if not rec else (700,out,tc)
    cx=XF-.15-d.body('caja').xpos[0]
    c=c/N*30+tq/N*25+sat/N*40+arm/N*25+vel/N*20+abs(zp-.888)*300+abs(rp)*1.2+np.abs(d.qvel[6:]).sum()*3
    c+=2.2*60*max(0,.16-cx)*5+30*max(0,cx-.32)*5       # que la caja deslice 13-32 cm, por el empujon
    c+=900*max(0,zmin-.455)+500*max(0,.40-zmin)      # se hunde un poco por su peso al quedarse sin asiento
    vu=d.body('caja').xmat[8];c+=25*max(0,vu-.2)        # se busca que la caja termine volcada, siempre por el empujon
    c+=np.sum(p**2)*.15
    return c if not rec else (c,out,tc,zmin,cx)
if __name__=='__main__':
    seg=float(sys.argv[1]);import os
    n=(NA-1)*3+NB*6;f=f'v2_{abs(XF):.2f}_{MU}_{MC}.json';x=np.array(json.load(open(f))) if os.path.exists(f) else np.array(json.load(open('sol_0.33_0.3_2.5.json')))
    es=cma.CMAEvolutionStrategy(x,.35 if not os.path.exists(f) else .15,dict(popsize=24,verbose=-9,seed=3));t0=time.time();it=0
    with Pool(PR) as P:
        while time.time()-t0<seg:
            X=es.ask();es.tell(X,P.map(corre,X,chunksize=2));it+=1
    x=es.result.xbest;json.dump(list(x),open(f,'w'));r=corre(x,True);print('iter',it,'costo',round(r[0],1),'contacto',r[2],'zmin',r[3:] )
    json.dump(r[1],open('tray_'+f,'w'))
