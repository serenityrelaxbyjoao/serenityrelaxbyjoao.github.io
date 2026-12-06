// Fusionne « Offres du moment » et « Bons cadeaux » : une seule page /bons-cadeaux/ (faisceau d'offres en haut, achat en dessous).
// Lancer depuis la racine du site, une seule fois (idempotent grâce aux marqueurs).
const fs = require('fs');
const SITE = 'https://serenityrelaxbyjoao.ch';
const rd = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');

const STRIP_FR = `<!--strip-->
<section class="offer-strip" id="offres" aria-label="Offres du moment">
<h2>Offres du moment</h2>
<div class="offer-cards">
<article class="offer-card" id="offerCyber" hidden>
<a class="offer-img" href="#acheter" data-pick="black-friday" tabindex="-1" aria-hidden="true"><img src="/images/cyber-week-2026-bandeau.webp?v=2" width="1600" height="500" loading="lazy" alt=""></a>
<div class="offer-text"><span class="offer-tag">Cyber Week · jusqu’au 6 décembre</span><h3>Bon cadeau 90 min · 90 CHF</h3><p>Un massage de 90 minutes au choix, à offrir ou à s’offrir.</p><a class="offer-btn" href="#acheter" data-pick="black-friday">J’en profite</a></div>
</article>
<article class="offer-card" id="offerNoel">
<a class="offer-img" href="#acheter" data-pick="noel" tabindex="-1" aria-hidden="true"><img src="/images/noel-2026-banner-horizontal.webp" width="1600" height="533" loading="lazy" alt=""></a>
<div class="offer-text"><span class="offer-tag">Bons cadeaux de Noël</span><h3>Offrez du bien-être</h3><p>Le massage de votre choix, aux tarifs habituels, reçu en PDF par e-mail.</p><a class="offer-btn" href="#acheter" data-pick="noel">Offrir un bon de Noël</a></div>
</article>
<article class="offer-card" id="offerNoel30">
<a class="offer-img" href="/reservation/?lang=fr&amp;code=NOEL30" tabindex="-1" aria-hidden="true"><img src="/images/noel30-bandeau.webp?v=4" width="1600" height="534" loading="lazy" alt=""></a>
<div class="offer-text"><span class="offer-tag">Offre du mois · décembre 2026</span><h3>30 minutes de massage offertes</h3><p>Dès 60 minutes, avec le code <b class="offer-code">NOEL30</b>. Séances jusqu’au 31 décembre 2026. Non cumulable ; cabinet fermé les 24, 25 et 31 décembre.</p><a class="offer-btn" href="/reservation/?lang=fr&amp;code=NOEL30">Réserver avec l’offre</a></div>
</article>
</div>
</section>
<!--/strip-->`;

const CSS = `
.offer-strip{margin:0 0 34px}.offer-strip h2{font-size:24px;margin:0 0 14px}
.offer-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(255px,1fr));gap:16px}
.offer-card{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:16px;background:#fff;overflow:hidden}
.offer-card[hidden]{display:none}
.offer-img{display:block;aspect-ratio:2/1;overflow:hidden;background:#efe7d6}.offer-img img{display:block;width:100%;height:100%;object-fit:cover}
.offer-text{display:flex;flex-direction:column;gap:6px;padding:16px 18px 18px;flex:1}
.offer-tag{font-size:12px;letter-spacing:.09em;text-transform:uppercase;color:var(--gold);font-weight:700}
.offer-text h3{font-family:Georgia,serif;font-weight:500;font-size:21px;line-height:1.25;margin:0}
.offer-text p{margin:0;font-size:14px;color:var(--muted)}
.offer-code{display:inline-block;padding:1px 8px;border:1px dashed var(--gold);border-radius:6px;background:#fbf6ea;color:var(--ink);letter-spacing:.06em}
.offer-btn{margin-top:auto;align-self:flex-start;display:inline-block;padding:10px 16px;border-radius:9px;background:var(--green);color:#fff;font-weight:700;text-decoration:none;font-size:14px}
.offer-text .offer-btn{margin-top:10px}
.buy-title{font-size:24px;margin:6px 0 14px}
html{scroll-behavior:smooth}.layout{scroll-margin-top:96px}
`;

const SCRIPT = `<script>
(function(){
  var d=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Zurich'});
  // Cyber Week : visible comme le choix correspondant du formulaire (mêmes dates), puis disparaît toute seule.
  if(d>='2026-11-25'&&d<='2026-12-06'){var c=document.getElementById('offerCyber');if(c)c.hidden=false;}
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('[data-pick]');if(!a)return;
    var r=document.querySelector('input[name="offer"][value="'+a.getAttribute('data-pick')+'"]');
    if(r&&!r.closest('label').hidden){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}));}
  });
})();
</script>`;

// ---------- 1. page FR ----------
let h = rd('bons-cadeaux/index.html');
if (!h.includes('<!--strip-->')) {
  const rep = (a, b) => { if (!h.includes(a)) throw new Error('manque: ' + a.slice(0, 60)); h = h.replace(a, () => b); };
  rep('<h1>Offrez un moment de bien-être</h1>', '<h1>Offres &amp; bons cadeaux</h1>');
  rep('Choisissez un massage, personnalisez votre bon cadeau et retrouvez le montant avant de payer.', 'Les offres du moment au cabinet, et le bon cadeau à offrir ou à s’offrir : choisissez, personnalisez et payez en ligne.');
  rep('<div class="layout">', STRIP_FR + '\n<h2 class="buy-title" id="acheter">Acheter un bon cadeau</h2>\n<div class="layout">');
  rep('</style>', CSS + '</style>');
  rep('</body>', SCRIPT + '\n</body>');
  h = h.replace(/<title>[^<]*<\/title>/, '<title>Offres &amp; bons cadeaux | Serenity &amp; Relax by João</title>');
  const D = 'Offres du moment et bons cadeaux massage à Cointrin (Genève) : Cyber Week, bons de Noël, 30 minutes offertes avec NOEL30. Bon reçu en PDF par e-mail, valable un an.';
  h = h.replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${D}">`);
  h = h.replace(/<meta property="og:title"[^>]*>/, '<meta property="og:title" content="Offres &amp; bons cadeaux | Serenity &amp; Relax by João">');
  h = h.replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${D}">`);
  fs.writeFileSync('bons-cadeaux/index.html', h);
}

// ---------- 2. menu : un seul bouton « Offres & bons cadeaux » (FR) ----------
const files = ['index.html', 'massages.html', 'quel-massage.html', 'qui-suis-je.html', 'contact.html', 'avis.html', 'faq.html', 'conditions.html', 'conditions-bons-cadeaux.html', 'confidentialite-bons-cadeaux.html', 'offres/black-friday-2026.html', 'offres/novembre-bleu-2026.html', 'bons-cadeaux/index.html', 'reservation/index.html'];
let n = 0;
for (const f of files) {
  if (!fs.existsSync(f)) continue;
  let s = fs.readFileSync(f, 'utf8'); const o = s;
  s = s.replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/g, (nav) => {
    const gift = nav.match(/<a class="nav-gift" href="([^"]*)"([^>]*)>Bons cadeaux<\/a>/);
    if (!gift) return nav;
    nav = nav.replace(/[ \t]*<a href="[^"]*offres\/">Offres du moment<\/a>\r?\n?/, '');
    return nav.replace(gift[0], `<a class="nav-gift" href="${gift[1]}"${gift[2]}>Offres &amp; bons cadeaux</a>`);
  });
  if (s !== o) { fs.writeFileSync(f, s); n++; }
}
console.log('menu FR fusionné sur', n, 'pages');

// ---------- 3. /offres/ devient une redirection ----------
const redirect = (to, lang, title) => `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><title>${title}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,follow">
<link rel="canonical" href="${SITE}${to}">
<meta http-equiv="refresh" content="0;url=${to}">
<script>location.replace('${to}'+location.search+location.hash);</script></head>
<body><p><a href="${to}">${title}</a></p></body></html>
`;
fs.writeFileSync('offres/index.html', redirect('/bons-cadeaux/', 'fr', 'Offres & bons cadeaux'));
fs.mkdirSync('en/offers', { recursive: true });
fs.writeFileSync('en/offers/index.html', redirect('/en/gift-vouchers/', 'en', 'Offers & gift vouchers'));

// ---------- 4. sitemap ----------
let m = rd('sitemap.xml');
m = m.replace(/ *<url><loc>[^<]*\/offres\/<\/loc><\/url>\n?/, '').replace(/ *<url><loc>[^<]*\/en\/offers\/<\/loc><\/url>\n?/, '');
fs.writeFileSync('sitemap.xml', m);
console.log('ok');
