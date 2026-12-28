// node detalle.js ID ID ...  -> alcance en la UE, edad, genero y anunciante (solo anuncios mostrados en la UE)
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const id of process.argv.slice(2)){const c=await b.newContext({viewport:{width:1300,height:1500},locale:'es-MX'});const p=await c.newPage();try{await p.goto('https://www.facebook.com/ads/library/?id='+id,{timeout:20000});await p.waitForTimeout(3000);
await p.getByText(/Ver (detalles|resumen)/).first().click({timeout:4000}).catch(()=>{});await p.waitForTimeout(1200);
await p.getByText('Transparencia por ubicación').last().click({timeout:3000}).catch(()=>{});await p.waitForTimeout(1200);
const t=(await p.evaluate(()=>document.body.innerText)).replace(/[\u200b\s]+/g,' ');const g=t.lastIndexOf('Género');
console.log('##',id,(t.match(/\d+ \w+ \d{4} - \d+ \w+ \d{4}|desde el \d+ \w+ \d{4}/)||[''])[0],'\n',t.slice(g,g+1500))}catch(e){console.log(id,'ERROR',e.message.slice(0,80))}await c.close()}await b.close()})()
