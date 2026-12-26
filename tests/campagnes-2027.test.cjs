const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname,'..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
test('campagnes : passage à minuit Genève, liens, code manuel, aucune annonce anticipée', () => {
  function element(tag) {
    return {tag, className:'', children:[], hidden:true, _text:'', set textContent(v){this._text=v;this.children=[];},get textContent(){return this._text+this.children.map(c=>c.textContent).join('');},appendChild(c){this.children.push(c);return c;},setAttribute(k,v){this[k]=v;},getAttribute(k){return this[k];}};
  }
  const names=['offerBar','offerTitle','offerText','offerShort','offerLink'];
  const els=Object.fromEntries(names.map(n=>[n,element('aside')]));
  const hosts=[element('div'),element('div')];
  const timers=[],events={};
  const doc={referrer:'',createElement:element,getElementById:n=>els[n],querySelectorAll:s=>s==='[data-promo-banner]'?hosts:[],dispatchEvent(){},addEventListener:(n,f)=>events[n]=f};
  let now=Date.parse('2026-12-25T22:59:59Z');
  class Clock extends Date{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}}
  const w={addEventListener:(n,f)=>events[n]=f};
  const ctx=vm.createContext({window:w,document:doc,Date:Clock,location:{search:''},URLSearchParams,sessionStorage:{setItem(){}},Event:class{},setTimeout:(f,ms)=>timers.push({f,ms})});
  vm.runInContext(read('offres.js'),ctx);
  vm.runInContext(read('bandeau-offre.js'),ctx);
  function go(iso){now=Date.parse(iso);const t=timers.shift();assert.ok(t);t.f();}
  function nodes(el){return [el,...el.children.flatMap(nodes)];}
  function verify(id,img,href,phrase){
    assert.equal(els.offerBar.hidden,false);
    for(const h of hosts){
      assert.equal(h.hidden,false);
      const all=nodes(h);assert.ok(all.some(x=>x.className.includes('promo-'+id)));
      assert.equal(all.find(x=>x.className==='pb-photo').src,'/assets/campagnes/'+img+'.webp');
      assert.equal(all.find(x=>x.tag==='a').href,href);
      assert.ok(h.textContent.includes(phrase));
    }
    assert.equal(els.offerLink.href,href);
  }
  assert.ok(hosts.every(h=>h.hidden));
  go('2026-12-25T23:00:00Z');
  verify('fin-annee','fin-annee-2026','/bons-cadeaux/#acheter','bon cadeau standard de 60 minutes ou plus');
  go('2026-12-31T22:59:59Z');
  verify('fin-annee','fin-annee-2026','/bons-cadeaux/#acheter','31 décembre 2026');
  assert.ok(hosts.every(h=>!h.textContent.includes('WELCOME2027')));
  go('2026-12-31T23:00:00Z');
  verify('welcome-2027','welcome-2027','/reservation/?lang=fr&code=WELCOME2027','Code promo à saisir : WELCOME2027');
  go('2027-03-01T22:59:59Z');
  verify('welcome-2027','welcome-2027','/reservation/?lang=fr&code=WELCOME2027','1er mars 2027');
  go('2027-03-01T23:00:00Z');
  assert.ok(hosts.every(h=>h.hidden&&h.children.length===0));
  assert.equal(els.offerBar.hidden,true);
});
test('assets et liens de campagne présents',()=>{
  for(const f of ['assets/campagnes/fin-annee-2026.webp','assets/campagnes/welcome-2027.webp'])assert.ok(fs.statSync(path.join(root,f)).size>1000);
  for(const f of ['index.html','bons-cadeaux/index.html'])assert.match(read(f),/campagnes\.css\?v=1.*bandeau-offre\.js\?v=4/);
});
