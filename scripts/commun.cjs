/* En-tête et pied de page uniques. Modifier ICI puis lancer : node scripts/commun.cjs
   Le test tests/commun.test.cjs échoue si une page s'en écarte. */
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.join(__dirname, '..');
const V = 21;

const MENU = [
  ['/', 'Accueil'],
  { t: 'Massages', sub: [['/massages.html', 'Massages &amp; tarifs'], ['/quel-massage.html', 'Quel massage choisir ?'], ['/massage-a-domicile.html', 'À domicile']] },
  ['/signature.html', 'La Signature'],
  ['/bons-cadeaux/', 'Bons cadeaux'],
  { t: 'Le cabinet', sub: [['/qui-suis-je.html', 'Qui est João ?'], ['/notre-espace.html', 'Notre espace'], ['/premiere-visite.html', 'Votre première visite'], ['/avis.html', 'Avis patients'], ['/infos-pratiques.html', 'Infos pratiques &amp; accès'], ['/massage-aeroport-geneve.html', 'Près de l’aéroport'], ['/faq.html', 'FAQ'], ['/contact.html', 'Contact']] },
];
const menuHtml = p => MENU.map(m => Array.isArray(m)
  ? `<a href="${m[0]}"${cur(p, m[0])}>${m[1]}</a>`
  : `<details class="sh-sub"${m.sub.some(([h]) => cur(p, h)) ? ' open' : ''}><summary>${m.t}</summary>${m.sub.map(([h, t]) => `<a href="${h}"${cur(p, h)}>${t}</a>`).join('')}</details>`).join('');
const NAV = [['/', 'Accueil'], { t: 'Massages', sub: [['/massages.html', 'Massages &amp; tarifs'], ['/massages.html#filters', 'Quel massage choisir ?'], ['/massage-a-domicile.html', 'À domicile']] }, ['/signature.html', 'Signature'], ['/bons-cadeaux/', 'Bons cadeaux'],
  { t: 'Le cabinet', sub: [['/qui-suis-je.html', 'Qui est João ?'], ['/notre-espace.html', 'Notre espace'], ['/premiere-visite.html', 'Votre première visite'], ['/avis.html', 'Avis patients'], ['/infos-pratiques.html', 'Infos pratiques &amp; accès'], ['/massage-aeroport-geneve.html', 'Près de l’aéroport'], ['/faq.html', 'FAQ'], ['/contact.html', 'Contact']] }];
const navHtml = p => NAV.map(m => Array.isArray(m)
  ? `<a href="${m[0]}"${cur(p, m[0])}>${m[1]}</a>`
  : `<details class="sh-more"><summary>${m.t}</summary><div class="sh-drop">${m.sub.map(([h, t]) => `<a href="${h}"${cur(p, h)}>${t}</a>`).join('')}</div></details>`).join('');
/* home : en-tête posé sur la photo. bar : barre fixe en bas sur téléphone. track : app.js suit le clic « Réserver ». */
const PAGES = {
  'index.html': { bar: true, track: true },
  'massages.html': { here: '/massages.html', track: true },
  'qui-suis-je.html': { here: '/qui-suis-je.html', track: true }, 'contact.html': { here: '/contact.html', track: true }, 'infos-pratiques.html': { here: '/infos-pratiques.html', track: true },
  'avis.html': { here: '/avis.html', track: true }, 'signature.html': { here: '/signature.html', track: true }, 'premiere-visite.html': { here: '/premiere-visite.html', track: true }, 'notre-espace.html': { here: '/notre-espace.html', track: true }, 'faq.html': { here: '/faq.html', track: true },
  'massage-a-domicile.html': { here: '/massage-a-domicile.html', track: true }, 'massage-aeroport-geneve.html': { here: '/massage-aeroport-geneve.html', track: true },
  'conditions.html': { here: '/conditions.html' }, 'mentions-legales.html': { here: '/mentions-legales.html' }, 'confidentialite.html': { here: '/confidentialite.html' }, 'conditions-bons-cadeaux.html': { here: '/conditions-bons-cadeaux.html' },
  'bons-cadeaux/index.html': { here: '/bons-cadeaux/' }, 'bons-cadeaux/confirmation/index.html': {},
  'reservation/index.html': { here: '/reservation/', bar: true }, 'reservation-v2/index.html': { here: '/reservation/', bar: true },
  'newsletter/index.html': {}, '404.html': {},
};
const cur = (p, href) => p.here === href ? ' aria-current="page"' : '';
const HEAD = `<link rel="stylesheet" href="/commun.css?v=${V}"><script src="/offres.js?v=1"></script><script src="/site-menu.js?v=5" defer></script><link rel="stylesheet" href="/campagnes.css?v=2"><script src="/bandeau-offre.js?v=5"></script>`;
/* BARRE D'OFFRE FIXE : modifier les textes et les dates ICI, puis lancer node scripts/commun.cjs */
/* Calendrier des offres (heure de Genève, changement automatique à minuit) :
   26.12.2026 → 31.12.2026 : OFFRE DE FIN D’ANNÉE (bons cadeaux seulement) ; 01.01.2027 → 01.03.2027 : WELCOME 2027 ;
   à partir du 02.03.2027 : aucune offre. Une seule source : ce tableau alimente la barre fixe (ci-dessous), les bannières
   (bandeau-offre.js) et le fichier offres.js généré par ce script. Rien n'est annoncé avant la date de début. */
const OFFRES = [
  { id: 'fin-annee', du: '2026-12-26', au: '2026-12-31', kicker: 'OFFRE DE FIN D’ANNÉE', titre: 'Offre de fin d’année',
    court: '30 minutes offertes sur vos bons cadeaux, jusqu’au 31 décembre.',
    texte: '30 minutes offertes sur vos bons cadeaux. À offrir ou à s’offrir, jusqu’au 31 décembre.',
    ban: '30 minutes offertes sur vos bons cadeaux.', sous: 'À offrir ou à s’offrir, jusqu’au 31 décembre.',
    cta: 'Choisir mon bon cadeau', href: '/bons-cadeaux/#acheter',
    fine: 'Bons cadeaux de 60 minutes ou plus achetés jusqu’au 31 décembre 2026 inclus (heure de Genève), tous modèles, pour soi ou à offrir. Non cumulable avec une autre offre. Bon à utiliser de préférence dans les 12 mois suivant son émission.' },
  { id: 'welcome-2027', du: '2027-01-01', au: '2027-03-01', kicker: 'WELCOME 2027', titre: 'WELCOME 2027',
    court: '30 minutes offertes pour votre première séance. Code promo : WELCOME2027.',
    texte: 'Commencez l’année en prenant soin de vous. 30 minutes offertes pour votre première séance. Code promo : WELCOME2027.',
    ban: 'Commencez l’année en prenant soin de vous.', sous: '30 minutes offertes pour votre première séance.', code: 'WELCOME2027',
    cta: 'Réserver ma séance', href: '/reservation/?lang=fr',
    fine: 'Nouveaux clients, première séance de 60 minutes ou plus, du 1er janvier au 1er mars 2027 inclus. Non cumulable avec une autre offre, un bon cadeau ou un forfait.' },
];
const offre = () => `<aside class="sh-offer" id="offerBar" hidden><b id="offerTitle"></b><span class="of-long" id="offerText"></span><span class="of-short" id="offerShort"></span><a id="offerLink" href="/reservation/?lang=fr">Choisir mon horaire</a></aside>
<script>(function(){var O=window.SR_OFFERS||[],d=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Zurich'}),o=O.filter(function(x){return d>=x.du&&d<=x.au})[0];if(!o)return;document.getElementById('offerTitle').textContent=o.titre;document.getElementById('offerText').textContent=o.texte;document.getElementById('offerShort').textContent=o.court;var l=document.getElementById('offerLink');l.textContent=o.cta;l.href=o.href;document.getElementById('offerBar').hidden=false})();</script>`;
const header = p => `<header class="sh"><div class="sh-in">
  <div class="sh-left"><button class="sh-burger" type="button" aria-label="Menu" aria-controls="shMenu" aria-expanded="false"><i></i><span>Menu</span></button><a class="sh-book" href="/reservation/?lang=fr"${p.track ? ' data-book=""' : ''}${cur(p, '/reservation/')}>Réserver</a></div>
  <a class="sh-brand" href="/" aria-label="Serenity &amp; Relax by João, accueil"><b>Serenity &amp; Relax</b><small>by João</small></a>
  <nav class="sh-nav" aria-label="Navigation principale">${navHtml(p)}</nav>
</div>
  <nav class="sh-menu" id="shMenu" aria-label="Menu principal">${menuHtml(p)}</nav>
${offre()}</header>`;
const LEGAL = [['/conditions.html', 'Conditions générales'], ['/conditions-bons-cadeaux.html', 'Conditions bons cadeaux'], ['/mentions-legales.html', 'Mentions légales'], ['/confidentialite.html', 'Confidentialité']];
const ICO = {
  tel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h3.5l1.6 4-2 1.3a11 11 0 0 0 5.6 5.6l1.3-2 4 1.6V18a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
  ig: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6"/></svg>',
  gg: '<svg class="f" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 12.2c0-.6-.1-1.2-.2-1.7H12v3.3h4.8a4.1 4.1 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.6-3.9 2.6-6.5z"/><path d="M12 21c2.4 0 4.5-.8 5.9-2.2L15 16.6c-.8.5-1.8.9-3 .9-2.3 0-4.3-1.6-5-3.7H4v2.3A9 9 0 0 0 12 21z"/><path d="M7 13.8a5.400 5.400 0 0 1 0-3.600V7.900H4a9 9 0 0 0 0 8.200z"/><path d="M12 6.500c1.300 0 2.500.5 3.400 1.300l2.500-2.500A9 9 0 0 0 4 7.900l3 2.300c.7-2.100 2.700-3.700 5-3.700z"/></svg>',
  map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.500-5.800-6.500-11a6.500 6.500 0 0 1 13 0c0 5.200-6.500 11-6.500 11z"/><circle cx="12" cy="10" r="2.300"/></svg>',
  fb: '<svg class="f" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.2h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.6V3.5c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.4H7.8V13h2.7v8z"/></svg>',
};
const footer = p => `<footer class="sf${p.bar ? ' sf-bar' : ''}"><div class="sf-in sf-info">
  <p><b>Serenity &amp; Relax by João</b><br>Alpha Business Center, chemin de Joinville&nbsp;26<br>1216 Cointrin, Genève</p>
  <p><b>Horaires</b><br>Tous les jours, 9h30–22h30<br>Sur rendez-vous</p>
  <p><b>Contact</b><br><a href="mailto:contact@serenityrelaxbyjoao.ch">contact@serenityrelaxbyjoao.ch</a><br><a href="tel:+41783336823">+41 78 333 68 23</a></p>
  <p><b>Liens utiles</b><br><a href="/infos-pratiques.html"${cur(p, '/infos-pratiques.html')}>Infos pratiques</a> · <a href="/faq.html">Questions fréquentes</a> · <a href="/avis.html">Avis</a></p>
</div><div class="sf-in sf-line">
  <div class="sf-legal"><span>© 2026 Serenity &amp; Relax by João</span>${LEGAL.map(([h, t]) => `<a href="${h}"${cur(p, h)}>${t}</a>`).join('')}<a href="#" data-cookies>Gérer les cookies</a></div>
  <p class="sf-icons"><a href="tel:+41783336823" aria-label="Téléphone +41 78 333 68 23">${ICO.tel}</a><a href="https://www.instagram.com/serenity.relax.by.joao/" aria-label="Instagram">${ICO.ig}</a><a href="https://www.facebook.com/serenityrelaxbyjoao" aria-label="Facebook">${ICO.fb}</a><a href="https://search.google.com/local/reviews?placeid=ChIJlWuC86F7jEcRk5HXPHpgX24" aria-label="Avis Google" target="_blank" rel="noopener">${ICO.gg}</a><a href="https://maps.google.com/maps?cid=7953181545082622355" aria-label="Google Maps" target="_blank" rel="noopener">${ICO.map}</a></p>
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
module.exports = { PAGES, render, mark, ROOT, OFFRES, OFFRES_JS: `/* Généré par scripts/commun.cjs : ne pas modifier à la main. */\nwindow.SR_OFFERS=${JSON.stringify(OFFRES)};\n` };
if (require.main === module) { const oj = path.join(ROOT, 'offres.js'); if (!fs.existsSync(oj) || fs.readFileSync(oj, 'utf8') !== module.exports.OFFRES_JS) { fs.writeFileSync(oj, module.exports.OFFRES_JS); console.log('mis à jour : offres.js'); } }
if (require.main === module) for (const f of Object.keys(PAGES)) {
  const p = path.join(ROOT, f), old = fs.readFileSync(p, 'utf8'), out = render(f, old.replace(/\r\n/g, '\n'));
  if (out !== old.replace(/\r\n/g, '\n')) { fs.writeFileSync(p, out); console.log('mis à jour :', f); }
}
