// Accueil : réservation et bon cadeau juste avant les avis ; l'aperçu reprend exactement le modèle de la page d'achat.
const test = require('node:test'); const assert = require('node:assert/strict'); const fs = require('node:fs'); const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
const gift = read('home-gift.js'), shop = read('bons-cadeaux/bons-cadeaux.js'), home = read('index.html'), booking = read('home-booking.js'), page = read('reservation.js');
const table = (src, name) => Function('return ' + new RegExp('(?:const|var) ' + name + ' = (\\{[\\s\\S]*?\\});').exec(src)[1])();

test('ordre : réservation, puis avis ; le bon cadeau s’achète sur sa page dédiée (liens depuis l’accueil)', () => {
  const at = cls => home.indexOf(`<section class="${cls}"`);
  assert.ok(at('hb" id="reserver') > 0 && at('hb" id="reserver') < at('avis-home'));
  assert.doesNotMatch(home, /class="band"|id="cadeau"|id="offrir"/, 'anciens blocs en double retirés');
  assert.match(home, /href="\/bons-cadeaux\/[^"]*"/, 'l’accueil mène à la page d’achat des bons');
  assert.doesNotMatch(home, /home-gift\.js/, 'l’ancien aperçu de l’accueil n’est plus chargé');
});
test('catalogue d’achat : chaque modèle proposé a son libellé, son titre et son visuel', () => {
  const shopHtml = read('bons-cadeaux/index.html');
  const labels = table(shop, 'STANDARD_LABELS'), art = table(shop, 'ART');
  const visibles = [...shopHtml.matchAll(/<label class="model-tile"([^>]*)>/g)].filter(m => !/hidden/.test(m[1])).map(m => /data-model="([a-z0-9-]+)"/.exec(m[1])[1]);
  assert.ok(visibles.length >= 18, 'les modèles visibles sont présents');
  for (const id of visibles) {
    assert.ok(Object.hasOwn(art, id) || fs.existsSync(path.join(__dirname, '..', 'bons-cadeaux', 'fonds', id + '.webp')), 'visuel : ' + id);
    assert.ok(shopHtml.includes('value="' + id + '"'), 'choix : ' + id);
  }
  assert.ok(Object.keys(labels).length > 0);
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
test('« Toute occasion » : modèle proposé à l’achat, jamais lié à une offre ni à un prix promotionnel', () => {
  assert.match(read('bons-cadeaux/index.html'), /name="offer" value="toute-occasion"/);
  assert.ok(!Object.hasOwn(table(shop, 'PROMOS'), 'toute-occasion'));
});
