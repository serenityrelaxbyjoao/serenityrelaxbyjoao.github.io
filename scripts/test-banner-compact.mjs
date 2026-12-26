import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});
try {
 for (const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]) {
  for (const [campaign,date,expected] of [['fin-annee','2026-12-27T12:00:00+01:00','fin-annee'],['welcome','2027-01-02T12:00:00+01:00','welcome-2027']]) {
   const context=await browser.newContext({viewport:{width,height},timezoneId:'Europe/Zurich',isMobile:name==='mobile',hasTouch:name==='mobile'});
   await context.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
   const page=await context.newPage();
   await page.clock.setFixedTime(new Date(date));
   await page.goto('http://127.0.0.1:8090/');
   const refuse=page.getByRole('button',{name:'Refuser',exact:true});
   if(await refuse.isVisible())await refuse.click();
   const banner=page.locator('.promo-'+expected+'.pb-creative');
   await banner.waitFor({timeout:10000});
   await banner.locator('img.pb-photo').evaluate(img=>img.decode());
   await page.evaluate(()=>document.fonts.ready);
   const box=await banner.locator('.pb-frame').boundingBox();
   const home=await page.locator('.home .wrap').boundingBox();
   assert.ok(box.width<=1081 && box.width<=width-30, 'largeur compacte');
   assert.ok(Math.abs(home.x-box.x)<25, 'alignement');
   if(name==='desktop')assert.ok(box.height<=390,'hauteur compacte: '+box.height);
   const cta=banner.locator('.pb-btn');assert.ok(await cta.isVisible());
   assert.match(await cta.getAttribute('href'),campaign==='welcome'?/reservation/:/bons-cadeaux/);
   if(campaign==='welcome')assert.match(await banner.innerText(),/WELCOME2027/);
   const image=await banner.screenshot({type:'jpeg',quality:72});
   const b64=image.toString('base64');for(let i=0;i<b64.length;i+=2500)console.log('BANNER_CAPTURE:'+name+'-'+campaign+':'+b64.slice(i,i+2500));
   console.log(name+' '+campaign+': '+Math.round(box.width)+' × '+Math.round(box.height)+' OK');
   await context.close();
  }
 }
} finally {await browser.close();}
