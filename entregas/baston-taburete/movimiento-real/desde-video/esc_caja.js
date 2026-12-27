/* ===== VIDEO 5 «LA CAJA»: 101 caja que se va, 102 la hija voltea, 105 palma, 106 risa ===== */
if(CL>=101&&CL<=106){
 const G=await (await fetch('/sienta85.json')).json(),mzz=(a,b,u)=>Array.isArray(a)?a.map((x,i)=>mzz(x,b[i],u)):a+(b-a)*u;
 const fk=k=>{const F=G.f;let i=0;while(i<F.length-2&&F[i+1].k<k)i++;const u=Math.min(1,Math.max(0,(k-F[i].k)/Math.max(1e-4,F[i+1].k-F[i].k))),o={};for(const n in F[i])o[n]=mzz(F[i][n],F[i+1][n],u);return o};
 /* persona en su propio marco (g la coloca). c: an yp ys sz base l0 */
 const cu=(h,c)=>{preparar(h);const g=new T.Group();E.add(g);g.add(h.root);h.g=g;const bw=n=>h.b(n).getWorldPosition(v3());h.bw=bw;const PH={l:bw('foot_l'),r:bw('foot_r')},yA=PH.l.y,H0=bw('thigh_l'),LE=H0.distanceTo(bw('calf_l'))+bw('calf_l').distanceTo(PH.l),wH=Math.abs(H0.x),A={l:v3(c.an,yA,c.az||0),r:v3(-c.an,yA,.02)},yP=yA+Math.sqrt(LE*LE*c.yp-(c.an-wH)**2-.03**2),pn=(n,ax,d)=>h.gira(n,...ax,d*RD);
  h.pose=(s)=>{const k=s.k,f=fk(k);g.position.set(0,0,0);g.rotation.set(0,0,0);g.updateMatrixWorld(true);h.root.position.copy(h.r0);h.setPose({surfaceY:0,morphs:s.cara||{}});h.root.updateMatrixWorld(true);
   const lean=(f.lean*.55+22*Math.sin(Math.PI*Math.min(1,k*.92+.04)))*(c.le??1)+c.base+c.l0*(1-k)**2+(s.lean||0);pn('pelvis',[1,0,0],lean*.45-16*k);for(const n of ['spine_01','spine_02','spine_03']){pn(n,[1,0,0],(lean*.55+16*k)/3*.8+(s.ris||0));pn(n,[0,0,1],-f.lat*.5/3+(s.lado||0)/3);pn(n,[0,1,0],(s.giro||0)/3)}
   const cc=bw('thigh_l').add(bw('thigh_r')).multiplyScalar(.5);h.root.position.add(v3(f.x*.35*(1-k)+(s.ox||0),mz(yP,c.ys,k),mz(-.03,c.sz,k)+(s.oz||0)).sub(cc));h.root.updateMatrixWorld(true);
   for(const l of ['l','r']){const q=l=='l'?1:-1,Hh=bw('thigh_'+l),K0=bw('calf_'+l),F0=bw('foot_'+l),L1=K0.distanceTo(Hh),L2=F0.distanceTo(K0),d=A[l].clone().sub(Hh),D=Math.min(d.length(),(L1+L2)*.999),w=d.clone().normalize(),n=v3(q*(c.ab??.3)+f['k'+l][0]*1.2*(c.le??1),0,1);n.addScaledVector(w,-n.dot(w)).normalize();const x=(L1*L1-L2*L2+D*D)/2/D,K=Hh.clone().addScaledVector(w,x).addScaledVector(n,Math.sqrt(Math.max(0,L1*L1-x*x)));
    h.hacia('thigh_'+l,'calf_'+l,K.clone().sub(Hh));h.hacia('calf_'+l,'foot_'+l,A[l].clone().sub(bw('calf_'+l)));const o=h.b('foot_'+l),pq=o.parent.getWorldQuaternion(new T.Quaternion());o.quaternion.copy(pq.invert().multiply(new T.Quaternion().setFromAxisAngle(v3(0,1,0),q*.2)).multiply(h.pie[l]));o.updateWorldMatrix(false,true)}
   const inc=(s.baja??10)-lean*.75;h.gira('neck_01',1,0,0,inc*.45*RD);h.gira('head',1,0,0,inc*.55*RD);h.gira('neck_01',0,1,0,(s.mira||0)*.45*RD);h.gira('head',0,1,0,(s.mira||0)*.55*RD);h.root.updateMatrixWorld(true)};
  const HO=l=>bw('upperarm_'+l),sg=l=>l=='l'?1:-1;
  const LB=HO('l').distanceTo(bw('lowerarm_l'))+bw('lowerarm_l').distanceTo(bw('hand_l'));h.LB=LB;h.T={cuelga:l=>({p:HO(l).add(v3(sg(l)*.075,-LB*.92,.115)),n:v3(-sg(l),0,-.25),d:v3(0,-1,.14),e:v3(sg(l)*.13,-.27,-.10)}),
   muslo:(l,a=.5)=>{const Q=bw('thigh_'+l),mu=bw('calf_'+l).sub(Q),n=mu.clone().normalize(),nn=v3(0,1,.25).addScaledVector(n,-v3(0,1,.25).dot(n)).normalize();return{p:Q.addScaledVector(mu,a).addScaledVector(nn,.092).add(v3(-sg(l)*-.015,0,0)),n:nn.clone().negate(),d:n.add(v3(-sg(l)*.10,0,0)),e:v3(sg(l)*.16,-.26,-.10)}},
   cintura:l=>({p:bw('spine_01').add(v3(sg(l)*.155,.0,-.055)),n:v3(-sg(l)*.75,0,.65),d:v3(-sg(l)*.55,-.35,-.75),e:v3(sg(l)*.22,-.17,-.16)}),
   susto:l=>({p:HO(l).add(v3(sg(l)*.22,-.33,.26)),n:v3(-sg(l)*.25,-1,.1),d:v3(sg(l)*.25,-.25,1),e:v3(sg(l)*.17,-.25,-.02)}),
   palma:l=>({p:HO(l).add(v3(sg(l)*.27,-.05,.25)),n:v3(sg(l)*.95,-.02,.32),d:v3(sg(l)*.06,1,.08),e:v3(sg(l)*.17,-.24,.05)})};
  h.mez=(a,b,k)=>({p:a.p.clone().lerp(b.p,k),n:a.n.clone().normalize().lerp(b.n.clone().normalize(),k),d:a.d.clone().normalize().lerp(b.d.clone().normalize(),k),e:a.e.clone().lerp(b.e,k)});
  h.brazo=(l,q)=>mano(h,l=='l'?'left':'right',{position:q.p,palmNormal:q.n.clone().normalize(),fingerDir:q.d.clone().normalize(),grasp:q.g||{type:'relaxed'},elbowPole:HO(l).add(q.e)},{spine:false});
  h.va=(x,z,r)=>{if(!window.RAP)h.ay();g.position.set(x,0,z);g.rotation.y=r||0;g.updateMatrixWorld(true)};return h};
 const P5=()=>papa({id:'pique_polo',color:'#7a3f38'}),H5=()=>persona('Hija',HIJA);const PER=window.PER=[];
 const tirada=c=>{/* la caja como quedo al final de la escena 1 */c.rotation.set(-Math.PI/2,0,0);c.position.set(-.95,.02,-1.15)};
 if(CL==101){const h=cu(P5(),{an:.17,yp:.93,ys:.435,sz:-.20,base:6,l0:6,ab:.18});PER.push(h);const c=Caja(),QC=await (await fetch('/caja101.json')).json();
  const K=window.K101=t=>({k:.30+.62*ram(t,-.15,.80)-.66*ram(t,1.05,2.15),oz:-.145*ram(t,.58,.95)+.145*ram(t,1.05,1.9)});
  anim=t=>{const q=K(t),su=ram(t,.90,1.20)-ram(t,1.45,2.1);h.pose({...q,baja:26+10*ram(t,1.2,1.8),mira:-44*ram(t,1.25,2.0),giro:-14*ram(t,1.25,2.0),lean:6*su,cara:{expr_brow_raise:.45*su,expr_lip_part:.12*su}});
   for(const l of ['l','r']){const a=h.mez(h.T.cuelga(l),h.T.muslo(l,.55),ram(t,-.1,.55));h.brazo(l,h.mez(h.mez(a,h.T.susto(l),su*.8),h.T.cuelga(l),ram(t,1.5,2.2)))}
   window.CAD=h.bw('thigh_l').add(h.bw('thigh_r')).multiplyScalar(.5).toArray();h.va(0,0,0);
   const R=QC&&QC.f;if(R){const x=Math.min(R.length-1.001,Math.max(0,t*QC.fps)),i=Math.floor(x),u=x-i,a=R[i],b=R[i+1];c.quaternion.set(a[4],a[5],a[6],a[3]).slerp(new T.Quaternion(b[4],b[5],b[6],b[3]),u);c.position.set(mz(a[0],b[0],u),mz(a[1],b[1],u),mz(a[2],b[2],u)).add(v3(0,-.21,-.15).applyQuaternion(c.quaternion))}else c.position.set(0,0,-.65);
   C.fov=40;C.position.set(2.05,1.15,2.55);C.lookAt(-.02,.74,-.16)}}
 if(CL==102){const p=cu(P5(),{an:.13,yp:.975,ys:.5,sz:-.2,base:7,l0:6,ab:.12}),d=cu(H5(),{an:.11,yp:.99,ys:.5,sz:-.2,base:1,l0:1,ab:.08,le:.3});PER.push(d,p);const c=Caja();tirada(c);c.position.set(-1.0,.02,-2.35);
  anim=t=>{const re=Math.sin(t*2*Math.PI/1.7);p.pose({k:0,baja:26-12*ram(t,1.0,1.7),lean:4+1.6*re,mira:0,cara:{expr_lip_part:.10+.05*re}});p.brazo('r',p.T.cintura('r'));p.brazo('l',p.mez(p.T.cuelga('l'),p.T.muslo('l',.45),.55));p.va(-.40,-1.95,.16);
   const v=ram(t,.15,.95);d.pose({k:0,baja:4+4*v,mira:-50*v,giro:-32*v,ox:-.012*v,cara:{expr_inner_brow_raise:.5*v,expr_brow_furrow:.35*v}});for(const l of ['l','r'])d.brazo(l,d.T.cuelga(l));d.va(.25,-.05,-1.25);
   C.fov=42;C.position.set(-.05,1.45,2.75);C.lookAt(-.03,1.10,-.6)}}
 if(CL==105||CL==106){const p=cu(P5(),{an:.25,yp:.90,ys:.585,sz:-.20,base:6,l0:9,ab:.35}),d=cu(H5(),{an:.13,yp:.97,ys:.50,sz:-.20,base:3,l0:3,ab:.10,le:.9});PER.push(p,d);const b=Baston();let r=b.poner(TH,TH,.07);const as=r.asiento.clone();b.position.set(-as.x,0,-.20-as.z+.03);r=b.poner(TH,TH,.07);const c=Caja();
  const mango=()=>{const HL=p.bw('upperarm_l'),ej=v3(0,0,1),EL=HL.clone().add(v3(.13,-.25,-.06)),an=r.mango.clone().sub(EL).setY(0).normalize(),pp=v3(ej.z,0,-ej.x);if(pp.dot(an)<0)pp.negate();const fd=pp.add(an).normalize().add(v3(0,-.35,0)).normalize();p.brazo('l',{p:r.mango.clone().add(v3(0,.040,0)).addScaledVector(fd,-.078),n:v3(0,-1,0).addScaledVector(fd,fd.y),d:fd,e:v3(.13,-.25,-.06),g:{type:'cylinder',radius:.017,amount:.9}})};
  if(CL==105)anim=t=>{const u=ram(t,.28,1.08),m=ram(t,.10,.60);p.pose({k:1,baja:4,mira:-52*m,giro:-10*m,lean:2*u,cara:{expr_smile_duchenne:.12+.35*ram(t,1.0,1.7)}});mango();p.brazo('r',p.mez(p.T.muslo('r'),p.T.palma('r'),u));p.va(0,0,0);
    const k=.15+.57*ram(t,-.35,.95)-.35*ram(t,1.15,2.1),v=ram(t,.65,1.15);d.pose({k,baja:24-16*v,mira:50*v,giro:8*v,cara:{expr_brow_raise:.35*(v-ram(t,1.5,2.0)),expr_smile_duchenne:.4*ram(t,1.5,2.1)}});for(const l of ['l','r'])d.brazo(l,d.mez(d.T.cuelga(l),d.T.muslo(l,.5),ram(t,-.3,.6)));d.va(-.90,-.04,.10);c.position.set(-.92,0,-.70);c.rotation.y=.08;
    C.fov=42;C.position.set(-.10,1.18,3.95);C.lookAt(-.43,.80,-.1)};
  else anim=t=>{const e=ram(t,0,.35),ri=.45*e*Math.sin(2*Math.PI*3.2*t),r2=.45*e*Math.sin(2*Math.PI*3.0*t+1.1);p.pose({k:1,baja:0-3*e,mira:-44,giro:-8,ris:ri,cara:{expr_smile_duchenne:.8,expr_laugh:.5,jaw_open:.22+.08*Math.sin(2*Math.PI*3.2*t)}});mango();p.brazo('r',p.T.muslo('r'));const so=p.bw('upperarm_r').add(v3(.03,.045,-.01));p.va(0,0,0);
    const X=-.60,Z=-.16,R=.30;d.pose({k:.05,baja:20,mira:26,giro:10,lean:9,ris:r2,cara:{expr_smile_duchenne:.8,expr_laugh:.5,jaw_open:.22+.08*Math.sin(2*Math.PI*3*t+1.1)}});const w=so.clone().sub(v3(X,0,Z)).applyAxisAngle(v3(0,1,0),-R);d.brazo('l',{p:w.add(v3(-.045,.045,.0)),n:v3(.1,-1,0),d:v3(1,-.25,.25),e:v3(.12,-.20,.02)});d.brazo('r',d.T.cuelga('r'));d.va(X,Z,R);c.position.set(-1.0,0,-.95);c.rotation.y=.08;
    C.fov=38;C.position.set(.05,1.20,2.75);C.lookAt(-.27,.98,-.1)}}
 window.H=PER[0]}
