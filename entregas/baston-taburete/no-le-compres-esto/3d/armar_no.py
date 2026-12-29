import re
t=open('grab84.html').read();e=open('silla_esc.js').read()
c0=t.index(" /* persona en su propio marco");c1=t.index(" const P5=()=>papa(",c0)
e=e.replace('CL>=201&&CL<=208','CL>=201').replace(' if(PER[0])window.H=PER[0]}',(open('papa_esc.js').read()+open('no_esc.js').read()).replace('/* =====','/*')+' if(PER[0]&&CL!=303&&CL!=410)window.H=PER[0]}').replace('window.RB=r;return()','window.RB=r;window.RB3=b;return()')
e=e.replace('//CU//\n',t[c0:c1])
def r(a,b,n=1):
    global t
    assert t.count(a)>=1,a[:60];t=t.replace(a,b,n)
MR="{skinHex:'#c48f6c',hair:{id:'chignon',color:'#8f8a84'},wardrobe:[{id:'pintuck_blouse',color:'#3f6f73'},{id:'pleated_trousers',color:'#8b7b66'},{id:'penny_loafer',color:'#4a3022'}]}"
r("const EXP=CL<90","const PSI_=[202,204,207].includes(CL)?0:CL==201?10:CL>300?([305,306,405].includes(CL)?14:0):14,PR3={hair:{id:'short',color:'#8d8a86'},wardrobe:[{id:'camp_shirt',color:'#b4552f'},{id:'chinos',color:'#4a5160'},{id:'derby',color:'#3a2a20'}]},AR={skinHex:'#a06d4c',asymmetry:{seed:23,face:1},hair:{id:'short',color:'#d5d2cc'},wardrobe:[{id:'pique_polo',color:'#2f4f74'},{id:'chinos',color:'#8a7a63'},{id:'derby',color:'#2f2721'}]},ES3=c=>[307,308].includes(c)?AR:PR3,MR="+MR+";const EXP=CL<90")
r("if(CL==84){","if([84,203,301,305,307,310,401].includes(CL)){");r("if(CL==85){","if([85,205,302,306,308].includes(CL)){")
r("LEN=+(QS.get('l')||1.35)","LEN=+(QS.get('l')||(CL==203||CL>300?.78:1.35))");r("T1=1.96","T1=CL==203||CL>300?+(QS.get('t1')||1.13):1.96");r("QS.get('d2')||1.55","QS.get('d2')||(CL==203||CL>300?1.30:1.55)")
i=t.index("const h=persona('Papa',{hair",t.index("203,301,305,307,310,401].includes(CL)){"));t=t[:i]+"const h=CL==203?persona('Mama',MR):CL>300?persona('Papa',ES3(CL)):persona('Papa',{hair"+t[i+len("const h=persona('Papa',{hair"):]
r("LEN=+(QS.get('l')||1.55),h=papa({id:'pique_polo',color:'#7a3f38'})","LEN=+(QS.get('l')||(CL==205||CL>300?1.4:1.55)),h=CL==205?persona('Mama',MR):CL>300?persona('Papa',ES3(CL)):papa({id:'pique_polo',color:'#7a3f38'})")
# el giro del fondo acompana al de la mama
r("const GIRO=+(new URLSearchParams(location.search).get('g')||0);","const GIRO=+(QS.get('g')||0)-({201:10,203:14,205:14,206:14,208:14,305:14,306:14,405:14}[+QS.get('c')]||0)*Math.PI/180;")
r("sk.rotation.y=GIRO;","sk.rotation.y=GIRO;if(+QS.get('c')>200)sk.position.z=1.3;")
r("let PP=null;","let PP=null;window.rPP=()=>{PP=null;for(const k in GI)delete GI[k];for(const k in DQ)delete DQ[k]};")
r("-(f.lat-A0.lat)/.5/3);h.gira(n,1,0,0,.055)","-(f.lat-A0.lat)/.5/3+(PR.la||0));h.gira(n,1,0,0,.055+(PR.le||0))")
r("const sA=apo('s',t),lA=apo('l',t);","const SUA=CL==203||CL>300?ram(t,T1-.02,T1+.45):1,sA=apo('s',t)*SUA,lA=apo('l',t)*SUA;")
r("QS.get('zc')||.60","QS.get('zc')||(CL==203?.74:.60)")
r("HR.clone().add(v3(-.10,-.46,.10))","HR.clone().add(CL==205||CL>300?v3(-.13,-.375,.13):v3(-.10,-.46,.10))")
r("//FIN5",e+"\n//FIN5")
r("{left:-3,right:3,top:3,bottom:-3","{left:-5,right:5,top:4,bottom:-4")
r("new T.PlaneGeometry(14,14)","new T.PlaneGeometry(26,26)")
r("(+(QS.get('c')||0)<90||+(QS.get('c')||0)>100)","(+(QS.get('c')||0)<90||(+(QS.get('c')||0)>100&&+(QS.get('c')||0)<300)||[305,306,405].includes(+QS.get('c')))")
r("?'red_wall':","?'red_wall':QS.get('c')=='404'?'palermo_sidewalk':")
open('no.html','w').write(t)
j=open('grab84.js').read().replace('grab84.html','no.html');j=j.replace("if(process.env.C5)","if(process.env.J){for(const x of JSON.parse(process.env.J))console.log(JSON.stringify((await p.evaluate(l=>{window.RAP=1;return window.prueba([l])[0]},x))));await b.close();sv.close();return}\nif(process.env.C5)",1);open('no.js','w').write(j)
