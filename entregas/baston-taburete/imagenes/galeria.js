// Compone la galería de Nitorelo: foto (GPT Image 2.6) + textos en Quicksand. Uso: node galeria.js
const {chromium}=require('playwright');const fs=require('fs'),P=__dirname+'/fuentes/';
const b=(f,t='image/png')=>`data:${t};base64,`+fs.readFileSync(f).toString('base64');
const im=n=>b(P+'g_'+n+'.png');const G='#4F772D',C='#F0EAD6',K='#1f2a16';
const css=`@font-face{font-family:Q;font-weight:500;src:url(${b(P+'quicksand-latin-500-normal.woff2','font/woff2')})}
@font-face{font-family:Q;font-weight:700;src:url(${b(P+'quicksand-latin-700-normal.woff2','font/woff2')})}
*{box-sizing:border-box;margin:0}body{width:1254px;height:1254px;position:relative;overflow:hidden;font-family:Q;font-weight:700;color:${K};background:${C}}
.a{position:absolute}.ph{background-size:1254px 1254px;background-repeat:no-repeat}
h1{font-size:76px;line-height:1.06;color:${G}}.p{background:${G};color:#fff;border-radius:60px;padding:14px 34px;font-size:42px;white-space:nowrap}
.b{display:flex;align-items:center;gap:20px;font-size:41px;line-height:1.15;margin-bottom:42px}.b svg,.ic{flex:none}
.m{color:${G};font-size:46px;white-space:nowrap}.d{border:0 dashed ${G}}`;
const ck=(s=64,c=G)=>`<svg width=${s} height=${s} viewBox="0 0 24 24"><circle cx=12 cy=12 r=12 fill="${c}"/><path d="M6.5 12.5l3.6 3.6 7.4-8" fill=none stroke=#fff stroke-width=2.6 stroke-linecap=round stroke-linejoin=round /></svg>`;
const xx=(s=64)=>`<svg width=${s} height=${s} viewBox="0 0 24 24"><circle cx=12 cy=12 r=12 fill="#b3402e"/><path d="M8 8l8 8M16 8l-8 8" stroke=#fff stroke-width=2.6 stroke-linecap=round /></svg>`;
const hd=(x,y,w)=>`<div class=a style="left:${x}px;top:${y}px;width:${w}px;border-top:5px dashed ${G}"></div>`;
const vd=(x,y,h)=>`<div class=a style="left:${x}px;top:${y}px;height:${h}px;border-left:5px dashed ${G}"></div>`;
const row=(i,t,s)=>`<div class=a style="left:665px;top:${i*418}px;width:560px;height:410px;display:flex;flex-direction:column;justify-content:center"><div><span class=p style="font-size:34px;padding:8px 26px">Paso ${i+1}</span></div><div style="font-size:52px;line-height:1.1;margin:22px 0 12px">${t}</div><div style="font-size:36px;font-weight:500;line-height:1.2">${s}</div></div>`;
const tl=(x,y,t)=>`<div class="a p" style="left:${x}px;top:${y}px;font-size:38px;padding:9px 26px">${t}</div>`;
const pg={
'2-beneficios':`<div class="a ph" style="right:0;top:0;width:760px;height:1254px;background-image:url(${im('camina')});background-position:-252px 0"></div>
<div class=a style="left:46px;top:90px;width:440px"><h1>Vuelvan a salir juntos</h1></div>
<div class=a style="left:46px;top:450px;width:425px"><div class=b>${ck()}<span>Bastón para caminar</span></div><div class=b>${ck()}<span>Asiento cuando se cansa</span></div><div class=b>${ck()}<span>Se pliega en segundos</span></div></div>
<div class="a p" style="left:46px;top:1085px;font-size:34px">90 días de garantía</div>`,
'3-antes-con':`<div class="a ph" style="inset:0;background-image:url(${im('antes')})"></div>
<div class=a style="left:0;top:0;width:623px;display:flex;justify-content:center;padding-top:20px"><div class=p style="background:#fff;color:#b3402e;display:flex;gap:14px;align-items:center;padding:8px 28px 8px 10px;font-size:36px">${xx(46)}ANTES</div></div>
<div class=a style="left:631px;top:0;width:623px;display:flex;justify-content:center;padding-top:20px"><div class=p style="background:#fff;color:${G};display:flex;gap:14px;align-items:center;padding:8px 28px 8px 10px;font-size:36px">${ck(46)}CON NITORELO</div></div>
`,
'4-momentos':`<div class="a ph" style="inset:0;background-image:url(${im('grid')})"></div>${tl(24,548,'En la fila')}${tl(654,548,'En el mercado')}${tl(24,1176,'Con los nietos')}${tl(654,1176,'En la fiesta')}`,
'5-como-se-usa':`<div class="a ph" style="inset:0;background-image:url(${im('uso')})"></div><div class=a style="left:627px;top:0;width:627px;height:1254px;background:${C}"></div><div class=a style="left:0;top:414px;width:1254px;height:5px;background:#fff"></div><div class=a style="left:0;top:832px;width:1254px;height:5px;background:#fff"></div>${row(0,'Suelta la correa','y abre las patas')}${row(1,'Apoya las tres patas','en suelo firme y plano')}${row(2,'Siéntate con calma','con una mano en el mango')}`,
'6-medidas':`<style>body{background:#fff}</style><div class=a style="left:0;top:0;width:1254px;text-align:center;padding-top:44px"><h1>Medidas</h1></div>
<img class=a src="${b(__dirname+'/../nitorelo-foto-principal.png')}" style="left:60px;top:285px;width:800px;mix-blend-mode:multiply">
<img class=a src="${im('cerrado')}" style="left:740px;top:148px;width:915px;clip-path:inset(0 40% 0 42%);filter:brightness(1.015);mix-blend-mode:multiply;transform:translateX(-140px)">
<!--cotas abierto: escala .638-->${vd(178,535,495)}${hd(163,535,34)}${hd(163,1030,34)}<div class="a m" style="left:18px;top:755px">50 cm</div>
${vd(745,306,724)}${hd(730,306,34)}${hd(730,1030,34)}<div class="a m" style="left:765px;top:640px">69 cm</div>
${hd(245,490,312)}${''}<div class="a m" style="left:325px;top:425px">32 cm</div>
${vd(1165,166,874)}${hd(1150,166,34)}${hd(1150,1040,34)}<div class="a m" style="left:1100px;top:590px;background:#fff;padding:6px 0">86 cm</div>
<div class="a p" style="left:310px;top:1125px">Abierto</div><div class="a p" style="left:965px;top:1125px">Cerrado</div>`,
'7-peso':`<div class="a ph" style="right:0;top:0;width:740px;height:1254px;background-image:url(${im('peso')});background-position:-310px 0"></div>
<div class=a style="left:46px;top:110px;width:440px"><h1 style="font-size:84px">¿Aguanta su peso?</h1></div>
<div class=a style="left:46px;top:520px;width:420px;background:${G};color:#fff;border-radius:36px;padding:36px 34px"><div style="font-size:40px">Soporta hasta</div><div style="font-size:112px;line-height:1.1">150 kg</div><div style="font-size:31px;font-weight:500">según el fabricante</div></div>
<div class=a style="left:46px;top:900px;width:420px"><div class=b>${ck()}<span>Tubos de acero</span></div><div class=b>${ck()}<span>Tres puntos de apoyo</span></div></div>`};
(async()=>{const br=await chromium.launch();await Promise.all(Object.entries(pg).map(async([n,h])=>{const p=await br.newPage({viewport:{width:1254,height:1254}});await p.setContent(`<meta charset=utf8><style>${css}</style>${h}`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:`${__dirname}/nitorelo-galeria-${n}.jpg`,type:'jpeg',quality:92});}));await br.close()})();
