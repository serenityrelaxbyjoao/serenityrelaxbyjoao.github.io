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
test('menu : français seulement, mêmes entrées partout, Bons cadeaux sans doublon ni « Offres du moment »', () => {
  const navOf = f => read(f).match(/<nav class="sh-menu"[^]*?<\/nav>/)[0].replace(/ open(?=>)/g, '').replace(/ aria-current="[a-z]+"/g, '');
  const ref = navOf('index.html');
  for (const f of ['index.html', 'massages.html', 'contact.html', 'faq.html', 'bons-cadeaux/index.html', 'avis.html']) {
    const nav = navOf(f);
    assert.equal(nav, ref, f + ' : menu identique');
    assert.doesNotMatch(nav, />Home<|data-home-link|Offres du moment/, f);
    for (const entree of ['>Accueil<', '>Massages<', '>Bons cadeaux<', '>Le cabinet<', '>Contact<']) assert.ok(nav.includes(entree), f + ' ' + entree);
    assert.equal((nav.match(/>Bons cadeaux</g) || []).length, 1, f + ' : un seul bouton Bons cadeaux');
  }
});
test('offres et bons cadeaux fusionnés : /offres/ redirige et n’est plus au plan du site', () => {
  assert.ok(read('offres/index.html').includes("location.replace('/bons-cadeaux/'"));
  assert.ok(!read('sitemap.xml').includes('/offres/</loc>'));
});
test('page des bons : bannière d’offre automatique et Google30 présentes, cartes de Noël retirées, Cyber Week retirée, achat intact', () => {
  const h = read('bons-cadeaux/index.html');
  for (const id of ['offerGoogle30', 'acheter', 'checkout']) assert.ok(h.includes('id="' + id + '"'), id);
  assert.ok(h.includes('data-promo-banner'), 'bannière automatique');
  for (const id of ['offerNoel', 'offerNoel30']) assert.ok(!h.includes('id="' + id + '"'), id + ' retiré');
  for (const retire of ['offerCyber', 'value="black-friday"', 'offerUnavailable']) assert.ok(!h.includes(retire), retire + ' retiré');
});
test('corrections du 20.12.2026 : pas de lien Gestion, horaires précis, fêtes, GOOGLE30', () => {
  for (const f of published) {
    const h = read(f);
    assert.doesNotMatch(h, /Espace praticien|gestion\.serenityrelaxbyjoao/i, f);
    assert.doesNotMatch(h, /7 jours sur 7(?!,? (de )?9h30|,? réservation en ligne| jusqu’à 22h30)|7 j\/7|ouvert pendant les fêtes|48 ?(h|heures)/, f);
  }
  const home = read('index.html');
  assert.doesNotMatch(home, /7 jours sur 7(?!,? (de )?9h30| jusqu’à 22h30)/, 'accueil : toujours les horaires avec « 7 jours sur 7 »');
  const bons = read('bons-cadeaux/index.html');
  assert.ok(bons.includes('30 minutes offertes pour votre première séance de 60 minutes ou plus. Offre réservée aux nouveaux patients, non cumulable avec d’autres offres, bons cadeaux ou forfaits.'));
  assert.ok(bons.includes('Pendant les fêtes de fin d’année, les séances sont proposées sur rendez-vous, selon les disponibilités indiquées dans le calendrier.'));
  assert.match(bons, /id="offerGoogle30" hidden/);
  assert.match(home, /"opens":\s*"09:30",\s*"closes":\s*"22:30"/);
});
test('cookies : première visite, mesure d’audience et publicité décochées', () => {
  assert.doesNotMatch(read('consent.js'), /\.checked = true|setAttribute\('checked'/);
});
