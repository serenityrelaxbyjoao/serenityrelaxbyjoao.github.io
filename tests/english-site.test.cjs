const test = require('node:test'); const assert = require('node:assert'); const fs = require('node:fs'); const path = require('node:path');
const pages = { 'en/index.html': '/en/', 'en/massages.html': '/en/massages.html', 'en/contact.html': '/en/contact.html', 'en/faq.html': '/en/faq.html', 'en/gift-vouchers/index.html': '/en/gift-vouchers/' };
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
for (const [file, url] of Object.entries(pages)) {
  test(`${file}: langue, canonical, hreflang, description`, () => {
    const h = read(file);
    assert.match(h, /<html lang="en">/);
    assert.ok(h.includes(`rel="canonical" href="https://serenityrelaxbyjoao.ch${url}"`));
    assert.match(h, /hreflang="fr"/); assert.match(h, /hreflang="en"/); assert.match(h, /name="description" content="[^"]{60,}/);
    assert.equal((h.match(/<h1/g) || []).length, 1);
  });
  test(`${file}: pas de texte français ni de lien de réservation français`, () => {
    const text = read(file).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
    assert.doesNotMatch(text, /\b(Réserver|Massages & tarifs|Le cabinet|Qui suis-je|séance|Acheter|Offrez|Prénom|Votre)\b/);
    assert.doesNotMatch(read(file), /reservation\/\?lang=fr/);
    if (!/offers|gift-vouchers/.test(file)) if (!/offers|gift-vouchers/.test(file)) assert.doesNotMatch(read(file), /Cyber Week/);
  });
}
test('chaque page française liée a son alternative anglaise (hreflang réciproque)', () => {
  for (const f of ['index.html', 'massages.html', 'contact.html', 'faq.html']) assert.match(read(f), /hreflang="en" href="https:\/\/serenityrelaxbyjoao\.ch\/en\//);
});
test('sitemap contient les pages anglaises ; Cyber Week (terminée le 6.12) retirée de l’accueil, NOEL30 intact', () => {
  const s = read('sitemap.xml'); for (const u of Object.values(pages)) assert.ok(s.includes(`https://serenityrelaxbyjoao.ch${u}`));
  assert.ok(!read('index.html').includes("d<='2026-12-06'")); assert.ok(!read('index.html').includes('data-bf-topbar'));
  assert.ok(read('bons-cadeaux/index.html').includes('NOEL30'));
});
test('la réservation reçoit la langue depuis la racine', () => { assert.ok(read('app.js').includes("'/reservation/?lang='")); });

test('menu: plus d’« Accueil », ni Avis ni FAQ dans la barre du haut (FR et EN)', () => {
  for (const f of ['index.html', 'massages.html', 'contact.html', 'faq.html', 'bons-cadeaux/index.html', 'en/index.html', 'en/massages.html', 'en/gift-vouchers/index.html']) {
    const navs = read(f).match(/<nav\b[^]*?<\/nav>/g).join('');
    assert.doesNotMatch(navs, /data-home-link|>Accueil<|>Avis<|>FAQ<|>Home<\//, f);
  }
});
test('page des bons cadeaux anglaise : JS bilingue, réservation en anglais, appels serveur inchangés', () => {
  const js = read('bons-cadeaux/bons-cadeaux.js'); const h = read('en/gift-vouchers/index.html');
  assert.ok(js.includes("document.documentElement.lang === 'en'")); assert.ok(js.includes("lang: EN ? 'en' : 'fr'"));
  assert.ok(h.includes('/bons-cadeaux/bons-cadeaux.js')); assert.ok(h.includes('/bons-cadeaux/test-config.js'));
  assert.ok(read('en/gift-vouchers/index.html').includes('data-pick="black-friday"'));
  assert.ok(read('en/gift-vouchers/index.html').includes("d<='2026-12-06'"));
});

test('offres et bons cadeaux fusionnés : /offres/ et /en/offers/ redirigent, un seul bouton de menu', () => {
  assert.ok(read('offres/index.html').includes("location.replace('/bons-cadeaux/'"));
  assert.ok(read('en/offers/index.html').includes("location.replace('/en/gift-vouchers/'"));
  for (const f of ['index.html', 'massages.html', 'contact.html', 'faq.html', 'bons-cadeaux/index.html']) {
    const navs = read(f).match(/<nav\b[\s\S]*?<\/nav>/g).join('');
    assert.ok(navs.includes('Offres &amp; bons cadeaux'), f);
    assert.ok(!navs.includes('Offres du moment'), f);
  }
  assert.ok(!read('sitemap.xml').includes('/offres/</loc>'));
  assert.ok(!read('sitemap.xml').includes('/en/offers/</loc>'));
});
test('page fusionnée : trois offres, Cyber Week masquée après le 6 décembre, achat intact', () => {
  for (const f of ['bons-cadeaux/index.html', 'en/gift-vouchers/index.html']) {
    const h = read(f);
    for (const id of ['offerCyber', 'offerNoel', 'offerNoel30', 'acheter']) assert.ok(h.includes('id="' + id + '"'), f + ' ' + id);
    assert.ok(h.includes("d<='2026-12-06'"), f);
    assert.ok(h.includes('id="checkout"'), f);
    assert.ok(h.includes('name="offer" value="black-friday"'), f);
  }
});
