import re
t=open('grab84.html').read();e=open('silla_esc.js').read()
c0=t.index(" /* persona en su propio marco");c1=t.index(" const P5=()=>papa(",c0)
e=e.replace('//CU//\n',t[c0:c1])
def r(a,b,n=1):
    global t
    assert t.count(a)>=1,a[:60];t=t.replace(a,b,n)
MR="{skinHex:'#c48f6c',hair:{id:'chignon',color:'#8f8a84'},wardrobe:[{id:'pintuck_blouse',color:'#3f6f73'},{id:'pleated_trousers',color:'#8b7b66'},{id:'penny_loafer',color:'#4a3022'}]}"
r("const EXP=CL<90","const PSI_=[202,204,207].includes(CL)?0:CL==201?10:14,MR="+MR+";const EXP=CL<90")
r("if(CL==84){","if(CL==84||CL==203){");r("if(CL==85){","if(CL==85||CL==205){")
r("LEN=+(QS.get('l')||1.35)","LEN=+(QS.get('l')||(CL==203?.78:1.35))");r("T1=1.96","T1=CL==203?+(QS.get('t1')||1.13):1.96");r("QS.get('d2')||1.55","QS.get('d2')||(CL==203?1.30:1.55)")
i=t.index("const h=persona('Papa',{hair",t.index("CL==203){"));t=t[:i]+"const h=CL==203?persona('Mama',MR):persona('Papa',{hair"+t[i+len("const h=persona('Papa',{hair"):]
r("LEN=+(QS.get('l')||1.55),h=papa({id:'pique_polo',color:'#7a3f38'})","LEN=+(QS.get('l')||(CL==205?1.4:1.55)),h=CL==205?persona('Mama',MR):papa({id:'pique_polo',color:'#7a3f38'})")
# el giro del fondo acompana al de la mama
r("const GIRO=+(new URLSearchParams(location.search).get('g')||0);","const GIRO=+(QS.get('g')||0)-({201:10,203:14,205:14,206:14,208:14}[+QS.get('c')]||0)*Math.PI/180;")
r("sk.rotation.y=GIRO;","sk.rotation.y=GIRO;if(+QS.get('c')>200)sk.position.z=1.3;")
r("let PP=null;","let PP=null;window.rPP=()=>{PP=null;for(const k in GI)delete GI[k];for(const k in DQ)delete DQ[k]};")
r("-(f.lat-A0.lat)/.5/3);h.gira(n,1,0,0,.055)","-(f.lat-A0.lat)/.5/3+(PR.la||0));h.gira(n,1,0,0,.055+(PR.le||0))")
r("const sA=apo('s',t),lA=apo('l',t);","const SUA=CL==203?ram(t,T1-.02,T1+.45):1,sA=apo('s',t)*SUA,lA=apo('l',t)*SUA;")
r("QS.get('zc')||.60","QS.get('zc')||(CL==203?.74:.60)")
r("HR.clone().add(v3(-.10,-.46,.10))","HR.clone().add(CL==205?v3(-.13,-.375,.13):v3(-.10,-.46,.10))")
r("//FIN5",e+"\n//FIN5")
r("{left:-3,right:3,top:3,bottom:-3","{left:-5,right:5,top:4,bottom:-4")
r("new T.PlaneGeometry(14,14)","new T.PlaneGeometry(26,26)")
open('silla.html','w').write(t)
j=open('grab84.js').read().replace('grab84.html','silla.html');j=j.replace("if(process.env.C5)","if(process.env.J){for(const x of JSON.parse(process.env.J))console.log(JSON.stringify((await p.evaluate(l=>{window.RAP=1;return window.prueba([l])[0]},x))));await b.close();sv.close();return}\nif(process.env.C5)",1);open('silla.js','w').write(j)
