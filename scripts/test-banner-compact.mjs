import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true});
try {
 for (const [name,width,height] of [['desktop',1440,900],['mobile',390,844],['tablet',768,1024]]) {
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
   await page.locator('.home-backdrop img').evaluate(img=>img.decode());
   const home=await page.locator('.home .wrap').boundingBox();
   assert.equal(await page.locator('main > [data-promo-banner]').count(),0,'no second campaign block');
   assert.equal(await page.locator('.home .home-campaign .promo-banner').count(),1,'campaign in hero');
   assert.ok(box.width<=441 && box.width<=width-30, 'compact photo column');
   assert.ok(box.x>=home.x-1 && box.x+box.width<=home.x+home.width+1,'within content grid');
   if(name==='desktop'){assert.ok(box.x>home.x+home.width*.5,'right column');assert.ok(box.height<=395,'compact height: '+box.height);}
   assert.ok(await page.locator('.home h1').isVisible());
   assert.ok(await page.locator('#reserver').isVisible());
   const cta=banner.locator('.pb-btn');assert.ok(await cta.isVisible());
   assert.match(await cta.getAttribute('href'),campaign==='welcome'?/reservation/:/bons-cadeaux/);
   if(campaign==='welcome')assert.match(await banner.innerText(),/WELCOME2027/);
   await page.evaluate(()=>window.scrollTo(0,0));
   const hero=await page.locator('.home').boundingBox();
   const image=await page.screenshot({type:'jpeg',quality:76,clip:{x:0,y:0,width,height:Math.min(height,Math.ceil(hero.y+hero.height+26))}});
   const b64=image.toString('base64');for(let i=0;i<b64.length;i+=2500)console.log('BANNER_CAPTURE:'+name+'-'+campaign+':'+b64.slice(i,i+2500));
   console.log(name+' '+campaign+': '+Math.round(box.width)+' × '+Math.round(box.height)+' OK');
   await context.close();
  }
 }
 const context=await browser.newContext({viewport:{width:1440,height:900},timezoneId:'Europe/Zurich'});
 await context.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 const page=await context.newPage();
 await page.clock.setFixedTime(new Date('2027-03-02T12:00:00+01:00'));
 await page.goto('http://127.0.0.1:8090/');
 assert.equal(await page.locator('.home-campaign').isVisible(),false,'no expired campaign');
 assert.equal(await page.locator('.home-backdrop img').isVisible(),true,'photo remains after offer');
 assert.equal(await page.locator('#reserver').isVisible(),true);
 await context.close();
} finally {await browser.close();}
