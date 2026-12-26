const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const js = fs.readFileSync(path.join(__dirname, '..', 'reservation.js'), 'utf8');
const block = js.slice(js.indexOf('  var hold = {'), js.indexOf("  // Dernier jour de l'offre"));
const A = 'A'.repeat(22), B = 'B'.repeat(22);
function env(shared) {
  let now = 1000;
  let blocked = false;
  const c = vm.createContext({Date: {now: () => now},localStorage:{
    getItem(){ if(blocked) throw Error('blocked'); return shared.raw ?? null; },
    setItem(k,v){ if(blocked) throw Error('blocked'); shared.raw=v; },
    removeItem(){ if(blocked) throw Error('blocked'); delete shared.raw; }
  }});
  vm.runInContext(block,c);
  return {c, advance(n){now+=n}, block(){blocked=true}};
}
test('retention: un autre onglet déjà ouvert relit le nouveau jeton',()=>{
  const shared={}, a=env(shared), b=env(shared);
  a.c.rememberHold(A,301000);
  assert.equal(b.c.currentHoldToken(),A);
  const snapshot=b.c.sharedHoldSnapshot(A);
  b.c.clearSharedHoldSnapshot(snapshot);
  assert.equal(a.c.currentHoldToken(),'');
});
test('retention: confirmation tardive préserve le nouveau jeton et une nouvelle expiration',()=>{
  const shared={}, a=env(shared), b=env(shared);
  a.c.rememberHold(A,301000);
  const previous=a.c.sharedHoldSnapshot(A);
  b.c.rememberHold(B,302000);
  a.c.clearSharedHoldSnapshot(previous);
  assert.equal(b.c.currentHoldToken(),B);
  const next=b.c.sharedHoldSnapshot(B);
  b.c.rememberHold(B,303000);
  b.c.clearSharedHoldSnapshot(next);
  assert.equal(JSON.parse(shared.raw).u,303000);
});
test('retention: stockage désactivé, mémoire jusqu’à expiration seulement',()=>{
  const e=env({});e.block();e.c.rememberHold(A,301000);
  assert.equal(e.c.currentHoldToken(),A);
  e.advance(300001);
  assert.equal(e.c.currentHoldToken(),'');
  assert.equal(e.c.sharedHoldSnapshot(A),null);
});
test('retention: formulaire de session effacé même si stockage local indisponible',()=>{
  assert.match(js,/clearSharedHoldSnapshot\(submittedHold\); try\{ sessionStorage\.removeItem\(SAVE_KEY\); \}catch\(e\)\{\}/);
});
