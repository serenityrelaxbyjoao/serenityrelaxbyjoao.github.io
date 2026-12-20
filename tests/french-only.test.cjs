// Une seule langue publiée : le français (décision du 20.12.2026). Les anciennes adresses anglaises redirigent.
const test = require('node:test'); const assert = require('node:assert'); const fs = require('node:fs'); const path = require('node:path'); const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const redirects = { 'en.html': '/', 'en/index.html': '/', 'en/massages.html': '/massages.html', 'en/contact.html': '/contact.html', 'en/faq.html': '/faq.html', 'en/offers/index.html': '/bons-cadeaux/', 'en/gift-vouchers/index.html': '/bons-cadeaux/', 'en/gift-vouchers/confirmation/index.html': '/bons-cadeaux/confirmation/', 'en/gift-vouchers/terms.html': '/conditions-bons-cadeaux.html' };
for (const [file, target] of Object.entries(redirects)) {
  test(`${file} → ${target} : codes, paramètres et fragment conservés, langue retirée`, () => {
    const h = read(file); let to;
    assert.match(h, /<html lang="fr">/); assert.match(h, /content="noindex/); assert.match(h, /name="referrer" content="no-referrer"/);
    assert.ok(h.includes(`rel="canonical" href="https://serenityrelaxbyjoao.ch${target}"`));
    const run = (search, hash) => { vm.runInNewContext(/<script>([\s\S]*?)<\/script>/.exec(h)[1], { URLSearchParams, location: { search, hash, replace: u => { to = u; } } }); return to; };
    assert.equal(run('', ''), target);
    assert.equal(run('?lang=en&code=NOEL30&session_id=cs_test_1', '#bon=12345678-ABC'), target + '?code=NOEL30&session_id=cs_test_1#bon=12345678-ABC');
  });
}
const published = [];
(function walk(dir) {
  for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    if (/^[._]|^(tests|scripts|node_modules|en)$/.test(e.name)) continue;
    const f = path.posix.join(dir, e.name);
    if (e.isDirectory()) walk(f); else if (/\.(html|xml)$/.test(e.name)) published.push(f);
  }
}(''));
test('aucune page publiée ne propose l’anglais : sélecteur, lien /en/, lang=en, hreflang, plan du site', () => {
  for (const f of published) assert.doesNotMatch(read(f), /hreflang=|nav-lang"|class="langline"|data-lang=|data-l="|href="[^"]*\/en\/|lang=en|\.ch\/en\//, f);
  for (const f of published.filter(f => f.endsWith('.html'))) assert.match(read(f), /<html lang="fr/, f);
});
test('la langue ne dépend ni du navigateur, ni du lien, ni du serveur, ni d’un choix enregistré', () => {
  assert.match(read('reservation.js'), /var lang = 'fr';/); assert.match(read('reservation-ui.js'), /var lang = 'fr';/);
  for (const f of ['reservation.js', 'reservation-ui.js', 'fiche/fiche.js', 'suivi/suivi.js', 'consent.js', 'app.js', 'avis-carousel.js', 'bons-cadeaux/bons-cadeaux.js', 'home-booking.js', 'home-gift.js'])
    assert.doesNotMatch(read(f), /navigator\.language|params\.get\('lang'\)|\blang ?= ?'en'|\blang ?= ?[a-z.]*(language|formLanguage)/i, f);
  assert.match(read('bons-cadeaux/bons-cadeaux.js'), /lang: 'fr',/);
});
test('menu: plus d’« Accueil », ni Avis ni FAQ dans la barre du haut', () => {
  for (const f of ['index.html', 'massages.html', 'contact.html', 'faq.html', 'bons-cadeaux/index.html']) {
    const navs = read(f).match(/<nav\b[^]*?<\/nav>/g).join('');
    assert.doesNotMatch(navs, /data-home-link|>Accueil<|>Avis<|>FAQ<|>Home<\//, f);
  }
});
test('offres et bons cadeaux fusionnés : /offres/ redirige, un seul bouton de menu', () => {
  assert.ok(read('offres/index.html').includes("location.replace('/bons-cadeaux/'"));
  for (const f of ['index.html', 'massages.html', 'contact.html', 'faq.html', 'bons-cadeaux/index.html']) {
    const navs = read(f).match(/<nav\b[\s\S]*?<\/nav>/g).join('');
    assert.ok(navs.includes('Offres &amp; bons cadeaux'), f);
    assert.ok(!navs.includes('Offres du moment'), f);
  }
  assert.ok(!read('sitemap.xml').includes('/offres/</loc>'));
});
test('page fusionnée : trois offres, Cyber Week masquée après le 6 décembre, achat intact', () => {
  for (const f of ['bons-cadeaux/index.html']) {
    const h = read(f);
    for (const id of ['offerCyber', 'offerNoel', 'offerNoel30', 'acheter']) assert.ok(h.includes('id="' + id + '"'), f + ' ' + id);
    assert.ok(h.includes("d<='2026-12-06'"), f);
    assert.ok(h.includes('id="checkout"'), f);
    assert.ok(h.includes('name="offer" value="black-friday"'), f);
  }
});
test('corrections du 20.12.2026 : pas de lien Gestion, horaires, annulation 24 h, fêtes, GOOGLE30', () => {
  for (const f of published) {
    const h = read(f);
    assert.doesNotMatch(h, /Espace praticien|gestion\.serenityrelaxbyjoao/i, f);
    assert.doesNotMatch(h, /7 jours sur 7(?!, de 9h30 à 22h30|, réservation en ligne)|7 j\/7|ouvert pendant les fêtes|48 ?(h|heures)/, f);
  }
  const bons = read('bons-cadeaux/index.html');
  assert.ok(bons.includes('30 minutes offertes pour votre première séance de 60 minutes ou plus. Offre réservée aux nouveaux patients, non cumulable avec d’autres offres, bons cadeaux ou forfaits.'));
  assert.ok(bons.includes('Pendant les fêtes de fin d’année, les séances sont proposées sur rendez-vous, selon les disponibilités indiquées dans le calendrier.'));
  assert.match(bons, /id="offerGoogle30" hidden/);
  assert.match(read('index.html'), /"opens": "09:30", "closes": "22:30"/);
});
test('cookies : première visite, mesure d’audience et publicité décochées', () => {
  assert.doesNotMatch(read('consent.js'), /\.checked = true|setAttribute\('checked'/);
});
