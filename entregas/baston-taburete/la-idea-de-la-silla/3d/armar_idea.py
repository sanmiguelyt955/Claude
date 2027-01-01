t=open('silla.html').read()
def r(a,b,n=1):
    global t
    assert t.count(a)>=1,a[:70];t=t.replace(a,b,n)
r("CL>=201&&CL<=208","CL>=201&&CL<=212")
r("[202,204,207].includes(CL)","[202,204,207,209,210].includes(CL)")
r("'red_wall':'palermo_park'","'palermo_park':'palermo_park'")
r("color:'#3f6f73'","color:'#8a3f5c'")
r("color:'#b9583a'","color:'#2f6690'")
r("'CHURROS'","'FUNNEL CAKES'");r("bold 88px","bold 62px")
r("ro=mat('#b5382c',.7)","ro=mat('#2b4f9e',.7)");r("c.fillStyle='#b5382c'","c.fillStyle='#2b4f9e'")
N=r'''
 /* ===== «THE IDEA: BRING MOM A CHAIR»: 209 casi se sienta y la fila avanza; 210 las dos avanzan cargando la silla ===== */
 const lleva=(zf,v,seed)=>{seed=seed&&seed.seed||seed;const h=preparar(HIJA2()),g=new T.Group();g.add(h.root);M.add(g);const c=SillaC();g.add(c);const bw=n=>h.b(n).getWorldPosition(v3()),W=camina(h,zf,v,46,'female',seed);
  const f=(tt,x,z,ry,s={})=>{g.position.set(0,0,0);g.rotation.y=0;g.updateMatrixWorld(true);h.root.position.copy(h.r0);h.setPose({surfaceY:0,morphs:s.cara||{}});S.evaluateLocomotionPose(h.skeleton,W,Math.min(W.duration-.001,Math.max(0,tt)));h.root.updateMatrixWorld(true);
   const ln=(s.lean||0)*RD;h.gira('pelvis',1,0,0,ln*.5);for(const n of ['spine_01','spine_02','spine_03']){h.gira(n,1,0,0,ln*.5/3)}h.gira('thigh_l',1,0,0,-ln*.5);h.gira('thigh_r',1,0,0,-ln*.5);h.gira('neck_01',1,0,0,(s.baja||0)*.45*RD-ln*.4);h.gira('head',1,0,0,(s.baja||0)*.55*RD-ln*.4);h.gira('neck_01',0,1,0,(s.mira||0)*.45*RD);h.gira('head',0,1,0,(s.mira||0)*.55*RD);h.root.updateMatrixWorld(true);
   const pe=bw('pelvis');c.rotation.set((s.inc??-8)*RD,Math.PI,0,'YXZ');c.position.set(pe.x,.4505+(s.alto??.20),pe.z+(s.sep??.56));c.updateMatrixWorld(true);f.m=c;
   for(const l of ['l','r']){const s1=sg(l),bo=v3(-s1*.17,.385,.20).applyMatrix4(c.matrixWorld),ho=bw('upperarm_'+l),fd=bo.clone().sub(ho).setY(0).normalize().add(v3(0,-.30,0)).normalize();mano(h,l=='l'?'left':'right',{position:bo.clone().addScaledVector(fd,-.078).add(v3(s1*.028,.012,0)),palmNormal:v3(-s1,-.35,0).normalize(),fingerDir:fd,grasp:{type:'cylinder',radius:.018,amount:.9},elbowPole:ho.clone().add(v3(s1*.15,-.27,-.10))},{spine:false})}
   if(!window.RAP)h.ay();g.position.set(x,0,z);g.rotation.y=ry;g.updateMatrixWorld(true)};f.h=h;f.g=g;f.W=W;return f};
 const cX=(f,p,l)=>{C.fov=f;C.position.set(...p);C.lookAt(...l)};
 const temb=(t,a=1)=>[a*(.020*Math.sin(t*2.1)+.011*Math.sin(t*3.7+1)),a*(.014*Math.sin(t*2.9+.5))];
 if(CL==209){const h=cu(MAMA(),{an:.115,yp:.985,ys:.545,sz:-.22,base:3,l0:2,ab:.22,le:.9});M.attach(h.g);PER.push(h);const D=lleva(4,1.0,5),A=paseante('a',5,1.05,'male',6),B2=paseante('b',5,1.05,'female',9),p=Puesto();p.position.set(4.3,0,0);M.add(p);const V=quieto('v',4.95,.1,-X90,{t0:.2,br:['frente','frente'],baja:22}),K2=quieto('c',-2.15,-.02,X90,{t0:1.1,br:['cuelga','cintura'],mira:-10,baja:6});
  window.H=h;anim=t=>{recto();V(t);K2(t);const go=Math.max(0,t-.95);A(go,.74,-.02,X90);B2(Math.max(0,t-.72),1.42,-.10,X90);
   const baj=ram(t,.10,.85),sub=ram(t,1.20,1.80),k=.02+.70*baj*(1-sub),ve=ram(t,1.02,1.25),vu=ram(t,1.85,2.2);
   const LB9=23*ram(k,.15,.70);h.pose({k,real:REAL.mayor_m,tr:t+.6,am:.7,baja:mz(14,-2,ve),mira:-8*ve-44*vu,giro:-14*vu,lean:LB9+3*Math.sin(Math.PI*sub),cara:{expr_smile_duchenne:.35*(1-ve),expr_brow_raise:.65*ve,expr_lip_part:.35*ve,expr_brow_furrow:.35*sub}});
   for(const l of ['l','r']){const m=ram(t,.10,.50)*(1-ram(t,1.35,1.85)),cu9=h.T.cuelga(l);cu9.p.add(v3(0,.05,.05));h.brazo(l,h.mez(cu9,h.T.muslo(l,mz(.34,.60,ram(k,.1,.6))),m))}h.va(0,0,X90);
   const le=1-ram(t,0,.28),al=ram(t,1.95,2.35);D(Math.max(0,t-2.15),-.96-.09*ram(t,1.9,2.2),0,X90,{alto:.17*le+.20*al,inc:-6*al,lean:13*(1-.6*le)*(1-.7*al),baja:16-18*ram(t,1.05,1.3)+6*al,mira:0,cara:{expr_lip_part:.3*ve,expr_brow_raise:.5*ve,expr_brow_furrow:.3*al}});
   const u=ram(t,0,2.5),[a,b]=temb(t);cX(47,[mz(1.75,1.45,u)+a,mz(1.34,1.26,u)+b,mz(3.45,2.15,u)],[mz(.02,-.20,u)+a,mz(.84,.90,u)+b*.5,0])}}
 if(CL==210){const D=lleva(5,1.05,7),hm=preparar(MAMA()),g=new T.Group();g.add(hm.root);M.add(g);const W=camina(hm,5,1.0,72,'female',4),A=paseante('a',6,1.0,'male',6),K2=paseante('c',5,1.0,'male',8);PER.push(hm);window.H=hm;hm.bw=n=>hm.b(n).getWorldPosition(v3());
  anim=t=>{recto();const tt=t+.9;A(tt,1.0,.55,X90);K2(tt,-2.6,-.25,X90);g.position.set(0,0,0);g.rotation.y=0;g.updateMatrixWorld(true);hm.root.position.copy(hm.r0);const q=ram(t,.35,.7);hm.setPose({surfaceY:0,morphs:{expr_brow_furrow:.4,expr_lip_part:.25,expr_brow_raise:.3}});S.evaluateLocomotionPose(hm.skeleton,W,tt);hm.gira('spine_02',0,1,0,.22*q);hm.gira('neck_01',0,1,0,.42*q);hm.gira('head',0,1,0,.45*q);hm.gira('head',1,0,0,.12);hm.root.updateMatrixWorld(true);hm.ay();g.position.set(0,0,.12);g.rotation.y=X90;g.updateMatrixWorld(true);
   const gp=.5+.5*Math.sin(t*12);D(tt,-1.15,-.02,X90,{alto:.20+.02*gp,inc:-8,lean:5,baja:14,sep:.55,cara:{expr_brow_furrow:.5,expr_lip_part:.45}});const x=hm.b('pelvis').getWorldPosition(v3()).x,[a,b]=temb(t,1.4);cX(50,[x+mz(1.75,1.55,t)+a,1.30+b,2.15],[x-.42+a,.90+b*.5,-.02])}}
'''
H_,N=N.split(' if(CL==209)',1);N=' if(CL==209)'+N;q=t.index(' if(CL==201){const h=cu(MAMA()');t=t[:q]+H_.strip('\n')+'\n'+t[q:]
z=t.index(' if(CL==206)');t=t[:z]+t[z:].replace('cargada(','lleva(').replace(',-4.25,',',-4.42,').replace(',-3.66,',',-3.80,')
i=t.index("\n//FIN5");j=t.rindex(" if(PER[0])window.H=PER[0]}",0,i);t=t[:j]+N.strip('\n')+"\n"+t[j:]
# camaras mas cerca y siguiendo la accion (celular en mano)
r("if(CL==203)camW(47,[mz(-1.15,-1.0,t/2.2),1.28,mz(3.25,2.95,t/2.2)],[.27,.78,.05]);","if(CL==203&&QS.get('v2'))camW(40,[mz(-.55,-.75,t),.98,mz(1.95,2.15,t)],[.26,.66,.10]);else if(CL==203)camW(43,[mz(-1.25,-.60,ram(t,0,1.9))+temb(t)[0],1.30+temb(t)[1],mz(2.70,3.0,ram(t,.5,1.6))],[.25,mz(.98,.68,ram(t,.5,1.5)),.08]);")
r("else camW(41,[mz(-.95,-.80,t/1.4),1.18,mz(3.0,2.6,t/1.4)],[.18,.80,.02])","else camW(43,[mz(-.60,-1.35,t/1.3)+temb(t)[0],mz(1.25,1.10,t/1.3),mz(2.85,2.35,t/1.3)],[.14,mz(.92,.74,t/1.3),.02])")
r("camW(46,[px-1.20,1.32,4.05],[px-.43,.88,0])","camW(48,[px+mz(1.0,.35,t/1.5)+temb(t,1.4)[0],1.26+temb(t,1.4)[1],3.05],[px-.50,.86,0])")
r("camW(45,[mz(-1.55,-1.30,t/1.6),1.26,mz(3.95,3.45,t/1.6)],[mz(-.56,-.48,t/1.6),mz(.88,.82,t/1.6),0])","{const u=ram(t,0,2.5);camW(46,[mz(-1.75,-1.15,u)+temb(t)[0],1.24+temb(t)[1],mz(3.65,2.95,u)],[mz(-.56,-.44,u),mz(.88,.84,u),0])}")
r("{mira:-4,baja:14,y:-.01-.03*u,","{mira:-4,baja:14,alto:.20*(1-ram(t,.45,.80)),inc:-8*(1-ram(t,.45,.80)),lean:14*ram(t,.45,.85),")
FO=""" {const Q={209:[-2.3,-4.3,[-1.15,-2.3],[-2.25,-2.5]],210:[-2.6,-4.6,[-2.9,-2.6],[-1.7,-2.7]],203:[2.9,-4.0,[1.25,-2.0],[2.35,-2.2]],205:[2.9,-4.0,[1.25,-2.0],[2.35,-2.2]],206:[1.5,-4.4,[.15,-2.2],[1.15,-2.4]],208:[1.5,-4.4,[.15,-2.2],[1.15,-2.4]],207:[.6,-4.6,[-.9,-2.3],[.9,-2.5]]}[CL];if(Q){const p=Puesto(),dx=(CL<207&&CL>202||CL==208?-1.8:CL==207?0:1.6)-Q[0],dz=3-Q[1];p.position.set(Q[0],0,Q[1]);p.rotation.y=Math.atan2(dz,-dx);M.add(p);const a=quieto('b',Q[2][0],Q[2][1],-X90+.2,{f:1,t0:.9,br:['frente','cuelga'],baja:10}),b=quieto('v',Q[3][0],Q[3][1],-X90-.15,{t0:.3,br:['cintura','cuelga'],baja:2}),b0=anim;anim=t=>{const m=M.rotation.y;recto();a(t+1);b(t+2);M.rotation.y=m;M.updateMatrixWorld(true);b0(t)}}}
"""
j=t.rindex(" if(PER[0])window.H=PER[0]}",0,t.index("\n//FIN5"));t=t[:j]+FO+t[j:]
open('idea.html','w').write(t)
open('idea.js','w').write(open('silla.js').read().replace('silla.html','idea.html'))
