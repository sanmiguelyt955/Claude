// Biblioteca de anuncios de Meta (publica, sin cuenta).
// node buscar.js salida.json "regex" activos|todos PAIS:termino ...   (4-5 busquedas por minuto; no lanzar mas de 2 a la vez)
const {chromium}=require('playwright'),fs=require('fs');
const [out,filtro,estado,...qs]=process.argv.slice(2);const re=new RegExp(filtro,'i');
const M={ene:0,feb:1,mar:2,abr:3,may:4,jun:5,jul:6,ago:7,sep:8,sept:8,oct:9,nov:10,dic:11};
const F=(d,m,a)=>new Date(+a,M[m]??0,+d);
(async()=>{const b=await chromium.launch();const R={};
for(const s of qs){const i=s.indexOf(':'),c=s.slice(0,i),q=s.slice(i+1);let tot='SIN RESPUESTA (puede ser bloqueo: NO significa que no haya)',n=0;
for(let v=0;v<2;v++){const x=await b.newContext({viewport:{width:1300,height:2200},locale:'es-MX'});const p=await x.newPage();
try{await p.goto(`https://www.facebook.com/ads/library/?active_status=${estado=='todos'?'all':'active'}&ad_type=all&country=${c}&q=${encodeURIComponent(q)}&search_type=keyword_unordered&media_type=all`,{timeout:20000});
await p.waitForTimeout(3500);let t=await p.evaluate(()=>document.body.innerText);
if(/[\d.,]+ resultados?/.test(t)){for(let k=0;k<3;k++){await p.mouse.wheel(0,5000);await p.waitForTimeout(900)}t=await p.evaluate(()=>document.body.innerText);
tot=t.match(/~?[\d.,]+ resultados?/)[0];
for(const z of t.split('Identificador de la biblioteca:').slice(1)){const y=z.replace(/[\u200b\s]+/g,' ').trim(),id=y.match(/^\d+/)?.[0];if(!id||!re.test(y))continue;n++;
let f=y.match(/desde el (\d+) (\w+) (\d{4})/),dias=null;if(f)dias=Math.round((Date.now()-F(f[1],f[2],f[3]))/864e5);else if(f=y.match(/(\d+) (\w+) (\d{4}) - (\d+) (\w+) (\d{4})/))dias=Math.round((F(f[4],f[5],f[6])-F(f[1],f[2],f[3]))/864e5);
R[id]=R[id]||{id,dias,activo:/desde el/.test(y),paises:[],texto:y.slice(0,900)};R[id].paises.includes(c)||R[id].paises.push(c)}
await x.close();break}}catch(e){tot='ERROR '+e.message.slice(0,60)}await x.close();await new Promise(r=>setTimeout(r,1500))}
console.log(c,'|',q,'|',tot,'| del producto:',n);fs.writeFileSync(out,JSON.stringify(Object.values(R).sort((a,z)=>(z.dias||0)-(a.dias||0)),null,1))}
await b.close()})()
