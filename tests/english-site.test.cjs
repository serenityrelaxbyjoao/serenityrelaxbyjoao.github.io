const test = require('node:test'); const assert = require('node:assert'); const fs = require('node:fs'); const path = require('node:path');
const pages = { 'en/index.html': '/en/', 'en/massages.html': '/en/massages.html', 'en/contact.html': '/en/contact.html', 'en/faq.html': '/en/faq.html' };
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
    assert.doesNotMatch(text, /\b(Réserver|Massages & tarifs|Le cabinet|Qui suis-je|séance)\b/);
    assert.doesNotMatch(read(file), /reservation\/\?lang=fr/);
    assert.doesNotMatch(read(file), /Cyber Week/);
  });
}
test('chaque page française liée a son alternative anglaise (hreflang réciproque)', () => {
  for (const f of ['index.html', 'massages.html', 'contact.html', 'faq.html']) assert.match(read(f), /hreflang="en" href="https:\/\/serenityrelaxbyjoao\.ch\/en\//);
});
test('sitemap contient les pages anglaises et la campagne reste intacte', () => {
  const s = read('sitemap.xml'); for (const u of Object.values(pages)) assert.ok(s.includes(`https://serenityrelaxbyjoao.ch${u}`));
  assert.ok(read('index.html').includes("d<='2026-12-06'")); assert.ok(read('offres/index.html').includes('NOEL30'));
});
test('la réservation reçoit la langue depuis la racine', () => { assert.ok(read('app.js').includes("'/reservation/?lang='")); });
