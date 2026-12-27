const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('bon cadeau : Toute occasion sélectionnée, aperçu et dédicace cohérents', () => {
  const html = read('bons-cadeaux/index.html');
  const checked = [...html.matchAll(/<input\b[^>]*name="offer"[^>]*\bchecked\b[^>]*>/g)];
  assert.equal(checked.length, 1);
  assert.match(checked[0][0], /value="toute-occasion"/);
  assert.match(html, /gift-design-toute-occasion gift-new" id="giftCertificate"/);
  assert.match(html, /src="\/bons-cadeaux\/fonds\/toute-occasion\.webp\?v=7"/);
  assert.match(html, /<option value="default" selected>Utiliser le message proposé/);
  const js = read('bons-cadeaux/bons-cadeaux.js');
  assert.match(js, /const chosenChoice = .*\|\| 'toute-occasion'/);
  assert.match(js, /if \(!visible && label\.querySelector\('input'\)\.checked\).*value="toute-occasion"/);
});
test('contenu : FAQ sans prestation non proposée, description photo neutre', () => {
  assert.doesNotMatch(read('faq.html'), /réflexologie plantaire/i);
  assert.doesNotMatch(read('signature.html'), /alt="[^"]*pierres chaudes sur le dos/i);
  assert.match(read('massages.html'), /<img src="\/images\/accueil\/cabinet-matin-1086\.webp"/);
});
test('accueil : citations et auteurs repris à l’identique de la page Avis', () => {
  const home = read('index.html');
  const avis = read('avis.html');
  const figures = [...home.matchAll(/<figure class="q">[\s\S]*?<p>(.*?)<\/p><cite>(.*?)<\/cite><\/figure>/g)];
  assert.equal(figures.length, 6);
  for (const [, quote, cite] of figures) {
    const author = cite.replace(/<[^>]+>/g, '');
    assert.doesNotMatch(author, /^Avis Google/);
    assert.ok(avis.includes(quote + '</p><cite>' + author + '</cite>'), author);
  }
});
