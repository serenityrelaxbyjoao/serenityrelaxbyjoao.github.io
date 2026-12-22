/* En-tête et pied de page uniques. Modifier ICI puis lancer : node scripts/commun.cjs
   Le test tests/commun.test.cjs échoue si une page s'en écarte. */
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
const V = 11;

const MENU = [
  ['/', 'Accueil'],
  { t: 'Massages', sub: [['/massages.html', 'Massages &amp; tarifs'], ['/quel-massage.html', 'Quel massage choisir ?']] },
  ['/signature.html', 'La Signature'],
  ['/bons-cadeaux/', 'Bons cadeaux'],
  { t: 'Le cabinet', sub: [['/qui-suis-je.html', 'Qui est João ?'], ['/notre-espace.html', 'Notre espace'], ['/premiere-visite.html', 'Votre première visite'], ['/avis.html', 'Avis patients'], ['/infos-pratiques.html', 'Infos pratiques &amp; accès'], ['/faq.html', 'FAQ'], ['/contact.html', 'Contact']] },
];
const menuHtml = p => MENU.map(m => Array.isArray(m)
  ? `<a href="${m[0]}"${cur(p, m[0])}>${m[1]}</a>`
  : `<details class="sh-sub"${m.sub.some(([h]) => cur(p, h)) ? ' open' : ''}><summary>${m.t}</summary>${m.sub.map(([h, t]) => `<a href="${h}"${cur(p, h)}>${t}</a>`).join('')}</details>`).join('');
/* home : en-tête posé sur la photo. bar : barre fixe en bas sur téléphone. track : app.js suit le clic « Réserver ». */
const PAGES = {
  'index.html': { bar: true, track: true },
  'massages.html': { here: '/massages.html', track: true },
  'qui-suis-je.html': { here: '/qui-suis-je.html', track: true }, 'contact.html': { here: '/contact.html', track: true }, 'infos-pratiques.html': { here: '/infos-pratiques.html', track: true },
  'avis.html': { here: '/avis.html', track: true }, 'signature.html': { here: '/signature.html', track: true }, 'premiere-visite.html': { here: '/premiere-visite.html', track: true }, 'notre-espace.html': { here: '/notre-espace.html', track: true }, 'faq.html': { here: '/faq.html', track: true },
  'conditions.html': { here: '/conditions.html' }, 'mentions-legales.html': { here: '/mentions-legales.html' }, 'confidentialite.html': { here: '/confidentialite.html' }, 'conditions-bons-cadeaux.html': { here: '/conditions-bons-cadeaux.html' },
  'bons-cadeaux/index.html': { here: '/bons-cadeaux/' }, 'bons-cadeaux/confirmation/index.html': {},
  'reservation/index.html': { here: '/reservation/', bar: true }, 'reservation-v2/index.html': { here: '/reservation/', bar: true },
  'newsletter/index.html': {}, '404.html': {},
};
const cur = (p, href) => p.here === href ? ' aria-current="page"' : '';
const HEAD = `<link rel="stylesheet" href="/commun.css?v=${V}"><script src="/site-menu.js?v=4" defer></script>`;
/* BARRE D'OFFRE FIXE : modifier les textes et les dates ICI, puis lancer node scripts/commun.cjs */
const OFFRES = [
  { du: '2026-12-07', au: '2026-12-31', titre: 'Offre de décembre', court: 'Jusqu’au 31 décembre : +30 min dès 60 min, sans code.', texte: 'Réservez 60 minutes, profitez de 90 : les 30 minutes s’ajoutent seules, sans code, jusqu’au 31 décembre. Non cumulable.' },
  { du: '2027-01-01', au: '2099-12-31', titre: '', court: 'Votre première séance : 30 minutes offertes.', texte: 'Dès 60 minutes réservées, 30 minutes vous sont offertes, sans code. Pour les nouveaux patients, non cumulable.' },
];
const offre = () => `<aside class="sh-offer" id="offerBar" hidden><b id="offerTitle"></b><span class="of-long" id="offerText"></span><span class="of-short" id="offerShort"></span><a href="/reservation/?lang=fr">Choisir mon horaire</a></aside>
<script>(function(){var O=${JSON.stringify(OFFRES)},d=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Zurich'}),o=O.filter(function(x){return d>=x.du&&d<=x.au})[0];if(!o)return;document.getElementById('offerTitle').textContent=o.titre;document.getElementById('offerText').textContent=o.texte;document.getElementById('offerShort').textContent=o.court;document.getElementById('offerBar').hidden=false})();</script>`;
const header = p => `<header class="sh"><div class="sh-in">
  <div class="sh-left"><button class="sh-burger" type="button" aria-label="Menu" aria-controls="shMenu" aria-expanded="false"><i></i><span>Menu</span></button><a class="sh-book" href="/reservation/?lang=fr"${p.track ? ' data-book=""' : ''}${cur(p, '/reservation/')}>Réserver</a></div>
  <a class="sh-brand" href="/" aria-label="Serenity &amp; Relax by João, accueil"><b>Serenity &amp; Relax</b><small>by João</small></a>
</div>
  <nav class="sh-menu" id="shMenu" aria-label="Menu principal">${menuHtml(p)}</nav>
${offre()}</header>`;
const LEGAL = [['/conditions.html', 'Conditions générales'], ['/conditions-bons-cadeaux.html', 'Conditions bons cadeaux'], ['/mentions-legales.html', 'Mentions légales'], ['/confidentialite.html', 'Confidentialité']];
const ICO = {
  tel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h3.5l1.6 4-2 1.3a11 11 0 0 0 5.6 5.6l1.3-2 4 1.6V18a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6"/></svg>',
  fb: '<svg class="f" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.2h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.6V3.5c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.4H7.8V13h2.7v8z"/></svg>',
};
const footer = p => `<footer class="sf${p.bar ? ' sf-bar' : ''}"><div class="sf-in sf-info">
  <p><b>Serenity &amp; Relax by João</b><br>Alpha Business Center, chemin de Joinville 26<br>1216 Cointrin, Genève</p>
  <p><b>Horaires</b><br>Tous les jours, 9h30–22h30<br>Sur rendez-vous</p>
  <p><b>Contact</b><br><a href="mailto:contact@serenityrelaxbyjoao.ch">contact@serenityrelaxbyjoao.ch</a><br><a href="tel:+41783336823">+41 78 333 68 23</a></p>
  <p><b>Liens utiles</b><br><a href="/infos-pratiques.html"${cur(p, '/infos-pratiques.html')}>Infos pratiques</a> · <a href="/faq.html">Questions fréquentes</a> · <a href="/avis.html">Avis</a></p>
</div><div class="sf-in sf-line">
  <div class="sf-legal"><span>© 2026 Serenity &amp; Relax by João</span>${LEGAL.map(([h, t]) => `<a href="${h}"${cur(p, h)}>${t}</a>`).join('')}<a href="#" data-cookies>Gérer les cookies</a></div>
  <p class="sf-icons"><a href="tel:+41783336823" aria-label="Téléphone +41 78 333 68 23">${ICO.tel}</a><a href="https://www.instagram.com/serenity.relax.by.joao/" aria-label="Instagram">${ICO.ig}</a><a href="https://www.facebook.com/serenityrelaxbyjoao" aria-label="Facebook">${ICO.fb}</a></p>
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
