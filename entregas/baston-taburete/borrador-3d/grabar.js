// Graba el borrador con Three.js en el navegador: node grabar.js <carpeta de salida> [desde hasta] ; usa three local
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
(async()=>{const S=process.argv[2],a=+(process.argv[3]||0),b=+(process.argv[4]||192),TR=process.env.TRES;const tipos={'.html':'text/html','.js':'text/javascript','.json':'application/json'};
const sv=http.createServer((q,r)=>{const u=q.url.split('?')[0];const f=u.startsWith('/three/')?path.join(TR,u.slice(7)):path.join(__dirname,u);try{let d=fs.readFileSync(f);if(f.endsWith('borrador.html'))d=d.toString().replaceAll('https://cdn.jsdelivr.net/npm/three@0.180.0/','/three/').replace('</style>','#c,#q{display:none!important}</style>');r.setHeader('content-type',tipos[path.extname(f)]||'application/octet-stream');r.end(d)}catch(e){r.statusCode=404;r.end()}}).listen(0);
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await br.newPage({viewport:{width:540,height:960}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text()));
await p.goto(`http://localhost:${sv.address().port}/borrador.html`);await p.waitForFunction('window.listo',null,{timeout:40000});
for(let i=a;i<b;i+=+(process.env.CADA||1)){const d=await p.evaluate(n=>{window.cuadro(n);return document.querySelector('canvas').toDataURL('image/jpeg',.93)},i);fs.writeFileSync(`${S}/c${String(i).padStart(3,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}
await br.close();sv.close()})()
