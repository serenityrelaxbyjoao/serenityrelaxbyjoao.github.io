// L'aperçu de la Gestion (bons-cadeaux/apercu.html, en iframe) doit rester identique à celui de la page d'achat :
// même CSS, même marque, mêmes tables d'ajustement. Un seul dessin pour le site, la Gestion et le PDF.
const test = require('node:test'); const assert = require('node:assert/strict'); const fs = require('node:fs'); const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').replace(/\r\n/g, '\n');
const shop = read('bons-cadeaux/bons-cadeaux.js'), apercu = read('bons-cadeaux/apercu.js');
const table = (src, name) => Function('return ' + new RegExp('(?:const|var) ' + name + ' = (\\{[\\s\\S]*?\\});').exec(src)[1])();
const article = f => /<article class="gift-certificate[\s\S]*?<\/article>/.exec(read(f))[0].replace(/\s+/g, ' ').replace(/(<img class="gift-brand" src=")[^"]*"/, '$1"');

test('aperçu partagé : mêmes fonds, libellés et ajustements que la page d’achat', () => {
  for (const name of ['ART', 'STANDARD_LABELS', 'SPECIAL_FIT']) assert.deepEqual(table(apercu, name), table(shop, name), name);
});
test('aperçu partagé : même gabarit (balisage) et même feuille de style que la page d’achat', () => {
  assert.equal(article('bons-cadeaux/apercu.html'), article('bons-cadeaux/index.html'));
  assert.match(read('bons-cadeaux/apercu.html'), /gift-certificate\.css/);
});
test('aperçu partagé : non indexé et sans donnée personnelle côté serveur', () => {
  assert.match(read('bons-cadeaux/apercu.html'), /noindex/);
  assert.doesNotMatch(apercu, /fetch\(|XMLHttpRequest|sendBeacon/);
});
