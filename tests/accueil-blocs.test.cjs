// Accueil : réservation et bon cadeau juste avant les avis ; l'aperçu reprend exactement le modèle de la page d'achat.
const test = require('node:test'); const assert = require('node:assert/strict'); const fs = require('node:fs'); const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
const gift = read('home-gift.js'), shop = read('bons-cadeaux/bons-cadeaux.js'), home = read('index.html'), booking = read('home-booking.js'), page = read('reservation.js');
const table = (src, name) => Function('return ' + new RegExp('(?:const|var) ' + name + ' = (\\{[\\s\\S]*?\\});').exec(src)[1])();

test('ordre : réservation, puis bon cadeau, puis avis', () => {
  const at = id => home.indexOf(`<section class="${id}"`);
  assert.ok(at('hb" id="reserver') > 0 && at('hb" id="reserver') < at('hg" id="offrir') && at('hg" id="offrir') < at('avis" id="avis'));
  assert.doesNotMatch(home, /class="band"|id="cadeau"/, 'anciens blocs en double retirés');
});
test('aperçu : mêmes titres, dédicace, images et textes que la page d’achat', () => {
  const labels = table(shop, 'STANDARD_LABELS'), pdf = table(shop, 'PDF_OCCASIONS'), titles = table(shop, 'titles'), art = table(shop, 'ART');
  for (const [k, v] of Object.entries(table(gift, 'LABELS'))) assert.equal(v, labels[k], k);
  for (const [k, v] of Object.entries(table(gift, 'TITLES'))) assert.equal(v, titles[k], k);
  for (const [k, v] of Object.entries(table(gift, 'HEADINGS'))) assert.equal(v, pdf[k] || titles[k], k);
  for (const [k, v] of Object.entries(table(gift, 'ART'))) assert.equal(v, art[k === 'toute-occasion' ? 'black-friday' : k], k);
  const fit = table(shop, 'SPECIAL_FIT'), here = table(gift, 'SPECIAL_FIT');
  for (const [k, look] of [['noel', 'noel'], ['toute-occasion', 'black-friday']]) for (const f of ['Message', 'Service', 'Duration']) assert.deepEqual(here[k][f], fit[look][f], k + f);
  assert.ok(gift.includes(/gift: ('Parce que[^\n]*'),/.exec(shop)[1]));
});
test('aucune réservation ni aucun achat depuis l’accueil ; rien de personnel dans les liens', () => {
  assert.doesNotMatch(booking, /'book'|createBooking|method:/); assert.doesNotMatch(gift, /createGiftCheckout|method:/);
  assert.match(page, /state\.time=state\.resumed=time;[\s\S]*?loadSlots\(\{preserveTime:true\}\)/, 'l’horaire repris est de nouveau vérifié');
});
test('« J’ai un bon cadeau » : avant les étapes, numéro et code exigés, séparé du code promo', () => {
  const h = read('reservation/index.html');
  assert.ok(h.indexOf('J’ai un bon cadeau') < h.indexOf('id="qlSteps"'));
  assert.match(h, /id="giftKey"[^>]*autocomplete="off"/); assert.match(page, /\$\('codeGift'\)\.value=''; syncCodeGift\(\);\n\s*\$\('giftVoucher'\)\.value=number/);
});
test('« Toute occasion » : visuel Cyber Week, mais jamais son prix ni son offre', () => {
  assert.match(read('index.html'), /<select id="hgOccasion"[^>]*>.*<option value="toute-occasion">/s);
  assert.match(read('bons-cadeaux/index.html'), /name="offer" value="toute-occasion"/);
  assert.ok(!Object.hasOwn(table(shop, 'PROMOS'), 'toute-occasion'));
});
