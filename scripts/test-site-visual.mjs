import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const groups={
  accueil:[['Accueil · fin d’année','/','2026-12-27'],['Accueil · Welcome 2027','/','2027-01-02'],['Massages','/massages.html'],['Signature','/signature.html']],
  commercial:[['Bons cadeaux','/bons-cadeaux/'],['Choisir un bon cadeau','/bons-cadeaux/#acheter'],['Réservation','/reservation/'],['Réservation (ancien lien)','/reservation-v2/']],
  cabinet:[['Notre espace','/notre-espace.html'],['João','/qui-suis-je.html'],['Première visite','/premiere-visite.html'],['Infos pratiques','/infos-pratiques.html']],
  contact:[['Contact','/contact.html'],['Avis','/avis.html'],['FAQ','/faq.html'],['Newsletter','/newsletter/']],
  documents:[['Conditions générales','/conditions.html'],['Conditions bons cadeaux','/conditions-bons-cadeaux.html'],['Confidentialité','/confidentialite.html'],['Mentions légales','/mentions-legales.html'],['Confirmation bon cadeau','/bons-cadeaux/confirmation/'],['Page introuvable','/404.html']]
};
const group=process.argv[2];assert.ok(groups[group]);
const browser=await chromium.launch({headless:true});
const svc=(id,name,options)=>({id,name,options:options.map(([minutes,price])=>({minutes,price}))});
const services=[svc('signature','Serenity Signature',[[60,120],[90,170],[120,220]]),svc('therapeutique','Massage thérapeutique',[[60,110],[90,150]]),svc('relaxant','Massage relaxant',[[60,110],[90,150]]),svc('deep_tissue','Deep Tissue',[[60,120],[90,170]]),svc('drainage','Drainage lymphatique',[[30,60],[45,90],[60,110]])];
const shots={desktop:[],mobile:[]}, failures=[];
let checked=0;
async function capture(entry,format,width,height){
 const [label,path,date='2026-12-27']=entry;
 const ctx=await browser.newContext({viewport:{width,height},timezoneId:'Europe/Zurich',isMobile:format==='mobile',hasTouch:format==='mobile'});
 try{
 await ctx.route('**/*',async r=>{
   const u=new URL(r.request().url());
   if(u.hostname!=='127.0.0.1')return r.abort();
   if(u.pathname.endsWith('getBookingConfig'))return r.fulfill({json:{ok:true,today:date,lastDate:'2027-02-28',onlineBookingEnabled:true,services}});
   if(u.pathname.endsWith('getAvailability'))return r.fulfill({json:{ok:true,slots:['11:00','17:00'],quote:{serviceId:'therapeutique',service:'Massage thérapeutique',price:110,minutes:60,totalMinutes:60,extraMinutes:0}}});
   if(r.request().method()!=='GET'&&r.request().method()!=='HEAD')return r.fulfill({status:403,body:'Offline visual review'});
   return r.continue();
 });
 const p=await ctx.newPage();
 await p.clock.setFixedTime(new Date(date+'T12:00:00+01:00'));
 const response=await p.goto('http://127.0.0.1:8090'+path,{waitUntil:'domcontentloaded'});
 assert.ok(response?.ok(),'HTTP '+response?.status());
 await p.locator('main').first().waitFor();
 const no=p.getByRole('button',{name:'Refuser',exact:true});if(await no.isVisible())await no.click();
 const ck=p.locator('#ckNo');if(await ck.isVisible())await ck.click();
 await p.evaluate(()=>document.fonts.ready);
 await p.evaluate(async()=>{await Promise.all(Array.from(document.images).filter(i=>i.loading!=='lazy'&&i.getBoundingClientRect().width>0).map(i=>i.decode().catch(()=>{})))});
 if(path==='/'||path.includes('bons-cadeaux/')&&!path.includes('confirmation')){
    if(!path.includes('#')) await p.locator('[data-promo-banner] .pb-btn').first().waitFor({timeout:7000});
 }
 if(path.includes('reservation'))await p.waitForTimeout(250);
 if(path.includes('#acheter'))await p.locator('#acheter').scrollIntoViewIfNeeded();
 else await p.evaluate(()=>window.scrollTo(0,0));
 await p.waitForTimeout(150);
 const box=await p.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,heading:[...document.querySelectorAll('main h1')].some(e=>e.getBoundingClientRect().width>0)}));
 if(box.width>box.viewport+3)failures.push(label+' '+format+' overflow '+JSON.stringify(box));
 if(!box.heading)failures.push(label+' '+format+' missing heading');
 // The actual hero images must load, not be blank placeholders.
 for(const image of await p.locator('.editorial-photo img,.home-backdrop img,.about img').all()){
    if(!await image.evaluate(i=>i.complete&&i.naturalWidth>0))failures.push(label+' '+format+' image missing');
 }
 const picture=await p.screenshot({type:'jpeg',quality:74,animations:'disabled'});
 shots[format].push({label,image:picture.toString('base64')});
 console.log('VISUAL_OK '+format+' '+label+' '+box.width+'/'+box.viewport);checked++;
 // Verify existing interactive controls without persisting or submitting anything.
 if(path==='/massages.html'){const btn=p.locator('#filters button[data-f="relacher"]');await btn.click();assert.equal(await btn.getAttribute('aria-pressed'),'true');}
 if(path==='/faq.html'){await p.locator('main details summary').first().click();assert.ok(await p.locator('main details').first().evaluate(e=>e.open));}
 if(path==='/'){assert.equal(await p.locator('.home-campaign .promo-banner').count(),1);assert.ok(await p.locator('#reserver').isVisible());}
 }catch(e){failures.push(label+' '+format+' '+e.message)}finally{await ctx.close()}
}
async function sheet(format,items,index){
 const width=format==='desktop'?1520:1640;
 const cols=format==='desktop'?2:Math.min(4,items.length);
 const w=format==='desktop'?738:390;
 const h=format==='desktop'?461:844;
 const page=await browser.newPage({viewport:{width,height:Math.ceil(items.length/cols)*(h+48)+24}});
 const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const tiles=items.map(a=>'<figure><figcaption>'+esc(a.label)+'</figcaption><img src="data:image/jpeg;base64,'+a.image+'"></figure>').join('');
 await page.setContent('<html><style>*{box-sizing:border-box}body{margin:0;padding:12px;background:#e8e2d6;color:#17323d;font:600 17px Arial}main{display:grid;grid-template-columns:repeat('+cols+','+w+'px);gap:12px;justify-content:center}figure{margin:0;background:#ffffff;border:1px solid #bba987;border-radius:6px;overflow:hidden}figcaption{padding:9px 12px;height:36px}img{display:block;width:100%;height:'+h+'px;object-fit:contain;object-position:top}</style><main>'+tiles+'</main></html>');
 const data=(await page.screenshot({type:'jpeg',quality:76,fullPage:true})).toString('base64');
 for(let i=0;i<data.length;i+=2500)console.log('VISUAL_SHEET:'+group+'-'+format+'-'+index+':'+data.slice(i,i+2500));
 await page.close();
}
try{
 for(const format of ['desktop','mobile']){
   for(const e of groups[group])await capture(e,format,format==='desktop'?1440:390,format==='desktop'?900:844);
   for(let i=0;i<shots[format].length;i+=4)await sheet(format,shots[format].slice(i,i+4),Math.floor(i/4)+1);
 }
 console.log('VISUAL_TOTAL '+checked+' / '+groups[group].length*2);
 if(failures.length){console.error(failures.join('\n'));process.exitCode=1;}
}finally{await browser.close()}
