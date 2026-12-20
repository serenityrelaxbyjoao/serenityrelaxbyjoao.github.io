/* En-tête et pied de page uniques. Modifier ICI puis lancer : node scripts/commun.cjs
   Le test tests/commun.test.cjs échoue si une page s'en écarte. */
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
const V = 1;

const MENU = [
  ['/massages.html', 'Massages &amp; tarifs'], ['/quel-massage.html', 'Quel massage ?'], ['/qui-suis-je.html', 'Qui suis-je ?'],
  ['/contact.html', 'Contact'], ['/bons-cadeaux/', 'Offres &amp; bons cadeaux'],
];
/* home : en-tête posé sur la photo. bar : barre fixe en bas sur téléphone. track : app.js suit le clic « Réserver ». */
const PAGES = {
  'index.html': { home: true, bar: true, track: true },
  'massages.html': { here: '/massages.html', track: true }, 'quel-massage.html': { here: '/quel-massage.html', track: true },
  'qui-suis-je.html': { here: '/qui-suis-je.html', track: true }, 'contact.html': { here: '/contact.html', track: true },
  'avis.html': { here: '/avis.html', track: true }, 'faq.html': { here: '/faq.html', track: true },
  'conditions.html': { here: '/conditions.html' }, 'conditions-bons-cadeaux.html': { here: '/conditions-bons-cadeaux.html' },
  'bons-cadeaux/index.html': { here: '/bons-cadeaux/' }, 'bons-cadeaux/confirmation/index.html': {},
  'reservation/index.html': { here: '/reservation/', bar: true }, 'reservation-v2/index.html': { here: '/reservation/', bar: true },
  'newsletter/index.html': {}, '404.html': {}, 'offres/black-friday-2026.html': {},
};
const cur = (p, href) => p.here === href ? ' aria-current="page"' : '';
const HEAD = `<link rel="stylesheet" href="/commun.css?v=${V}"><script src="/site-menu.js?v=3" defer></script>`;
const header = p => `<header class="sh${p.home ? ' sh-home' : ''}"><div class="sh-in">
  <a class="sh-brand" href="/" aria-label="Serenity &amp; Relax by João · Genève, accueil"><b>Serenity &amp; Relax</b><small>by João · Genève</small></a>
  <nav class="sh-menu" id="shMenu" aria-label="Menu principal">${MENU.map(([h, t]) => `<a href="${h}"${cur(p, h)}>${t}</a>`).join('')}</nav>
  <a class="sh-book" href="/reservation/?lang=fr"${p.track ? ' data-book=""' : ''}${cur(p, '/reservation/')}>Réserver</a>
  <button class="sh-burger" type="button" aria-label="Menu" aria-controls="shMenu" aria-expanded="false"><span></span><span></span></button>
</div></header>`;
const LEGAL = [['/avis.html', 'Avis'], ['/faq.html', 'FAQ'], ['/conditions.html', 'Conditions générales et confidentialité'], ['/conditions-bons-cadeaux.html', 'Conditions des bons cadeaux']];
const footer = p => `<footer class="sf${p.bar ? ' sf-bar' : ''}"><div class="sf-in">
  <div class="sf-top"><p class="sf-brand">Serenity &amp; Relax <small>by João · Genève</small></p><p>Alpha Business Center, chemin de Joinville 26, 1216 Cointrin, Genève<br>7 jours sur 7, de 9h30 à 22h30, sur rendez-vous et selon disponibilités</p><p><a href="https://wa.me/41783336823">WhatsApp +41 78 333 68 23</a><br><a href="mailto:contact@serenityrelaxbyjoao.ch">contact@serenityrelaxbyjoao.ch</a><br><a href="https://www.instagram.com/serenity.relax.by.joao/">Instagram</a> · <a href="https://www.facebook.com/serenityrelaxbyjoao">Facebook</a></p></div>
  <div class="sf-legal"><span>© Serenity &amp; Relax by João</span><span>${LEGAL.map(([h, t]) => `<a href="${h}"${cur(p, h)}>${t}</a>`).join(' · ')} · <a href="#" data-cookies>Gérer les cookies</a></span>
    <details><summary>Mentions légales</summary><p>Praticien et responsable du site : João Alberto de Jesus da Costa, Serenity &amp; Relax by João, Alpha Business Center, 4e étage, chemin de Joinville 26, 1216 Cointrin, Genève, Suisse. Données personnelles : utilisées uniquement pour organiser vos soins et, si nécessaire, la facturation ; jamais vendues. Détails dans les <a href="/conditions.html#confidentialite">conditions générales</a>.</p></details></div>
</div></footer>`;
const BLOCKS = { tete: () => HEAD, 'en-tete': header, pied: footer };
const mark = k => [`<!-- commun:${k} -->`, `<!-- /commun:${k} -->`];

function render(file, html) {
  for (const [k, make] of Object.entries(BLOCKS)) {
    const [a, b] = mark(k), i = html.indexOf(a), j = html.indexOf(b);
    if (i < 0 || j < i) throw new Error(`${file} : bloc « ${k} » absent`);
    html = html.slice(0, i) + a + make(PAGES[file]) + html.slice(j);
  }
  return html;
}
module.exports = { PAGES, render, mark, ROOT };
if (require.main === module) for (const f of Object.keys(PAGES)) {
  const p = path.join(ROOT, f), old = fs.readFileSync(p, 'utf8'), out = render(f, old.replace(/\r\n/g, '\n'));
  if (out !== old.replace(/\r\n/g, '\n')) { fs.writeFileSync(p, out); console.log('mis à jour :', f); }
}
