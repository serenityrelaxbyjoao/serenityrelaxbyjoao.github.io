// Génère /en/ (home, massages, contact, faq) à partir de textes anglais. Lancer depuis la racine du site.
const fs = require('fs');
const SITE = 'https://serenityrelaxbyjoao.ch';
const EXEC = fs.readFileSync('index.html', 'utf8').match(/"exec": "([^"]+)"/)[1];

const S = {
  therapeutique: ['Therapeutic massage', 'Targeted work on your areas of tension, adapted to how you feel that day.', ['60 min · 110 CHF', '90 min · 150 CHF']],
  sportif: ['Sports massage', 'To prepare for or recover after exercise, tailored to your activity.', ['60 min · 110 CHF', '90 min · 150 CHF']],
  deep_tissue: ['Deep Tissue', 'Slow, deep pressure to release long-standing tension.', ['60 min · 120 CHF', '90 min · 170 CHF']],
  myofasciale: ['Myofascial release', 'Slow pressure and stretching to release tight tissue.', ['60 min · 110 CHF', '90 min · 150 CHF']],
  relaxant: ['Relaxing massage', 'Enveloping strokes and a slow rhythm for a true moment of calm.', ['60 min · 110 CHF', '90 min · 150 CHF']],
  deep_relax: ['Deep Relax', 'A deep relaxation session designed to help you fully switch off.', ['60 min · 120 CHF', '90 min · 170 CHF']],
  pierres_chaudes: ['Hot stone massage', 'The warmth of the stones combined with massage to ease tight muscles.', ['60 min · 110 CHF', '90 min · 150 CHF']],
  thai: ['Thai oil massage', 'Pressure and stretching inspired by Thai massage, performed with oil.', ['60 min · 110 CHF', '90 min · 150 CHF']],
  drainage: ['Manual lymphatic drainage', 'A gentle, rhythmic technique for one area, two areas or the whole body.', ['30 min · 60 CHF', '45 min · 90 CHF', '60 min · 110 CHF']],
  signature: ['Serenity Signature', 'My tailor-made massage, combining several techniques according to your needs.', ['90 min · 170 CHF', '120 min · 220 CHF']],
};
const GROUPS = [
  ['Relieve tension', ['therapeutique', 'sportif', 'deep_tissue', 'myofasciale']],
  ['Unwind', ['relaxant', 'deep_relax', 'pierres_chaudes', 'thai']],
  ['Specific treatments', ['drainage', 'signature']],
];
const NEEDS = {
  dos: ['Back pain', 'For a tense or painful back, I offer focused, progressive work.', ['therapeutique', 'deep_tissue']],
  nuque: ['Neck and shoulders', 'Screens, posture, stress: the neck and shoulders need precise work.', ['therapeutique', 'myofasciale']],
  stress: ['Stress, fatigue', 'To release the pressure and find real inner calm.', ['relaxant', 'deep_relax']],
  sport: ['Sport, recovery', 'To prepare for effort or recover better after training.', ['sportif', 'deep_tissue']],
  jambes: ['Heavy legs', 'For lighter legs and a feeling of freshness.', ['drainage', 'relaxant']],
  chaleur: ['Craving warmth', 'For an enveloping moment where warmth melts the tension.', ['pierres_chaudes', 'thai']],
  unsure: ['Not sure', 'No worries: we shape the session together, according to how you feel that day.', ['signature', 'relaxant']],
};
const NEED_ICONS = {};
{ // reprend les icônes de la page FR
  const fr = fs.readFileSync('index.html', 'utf8');
  for (const m of fr.matchAll(/data-need="(\w+)"[^>]*>(<svg[\s\S]*?<\/svg>)/g)) NEED_ICONS[m[1]] = m[2];
}

const SR = {
  lang: 'en', exec: EXEC,
  t: { best: 'My suggestion', alt: 'Another option', bookThis: 'Book this treatment' },
  services: Object.fromEntries(Object.entries(S).map(([k, v]) => [k, { name: v[0], desc: v[1], prices: v[2] }])),
  needs: Object.fromEntries(Object.entries(NEEDS).map(([k, v]) => [k, { intro: v[1], picks: v[2] }])),
};

const book = (id) => `/reservation/?lang=en${id ? '&amp;service=' + id : ''}`;
const cards = (ids) => ids.map((id) => {
  const [n, d, p] = S[id];
  const feat = id === 'signature';
  return `<article class="card${feat ? ' featured' : ''}">${feat ? '<span class="badge">Tailor-made</span>' : ''}<h3>${n}</h3><p>${d}</p><p class="card-prices">${p.join('<br>')}</p><a class="book" href="${book(id)}" data-book="${id}">Book →</a></article>`;
}).join('');
const services = (h) => `<section class="section soins" id="soins"><div class="wrap">
      <div class="section-head reveal"><div><span class="eyebrow">Massages &amp; prices</span><${h}>Massages &amp; prices</${h}></div><p class="lead">Every treatment with its durations and prices, for your sessions at the practice. Choose and book online.</p></div>
      ${GROUPS.map(([t, ids]) => `<div class="group reveal"><h3 class="group-title">${t}</h3><div class="cards">${cards(ids)}</div></div>`).join('')}
    </div></section>`;

const steps = `<section class="section" id="deroulement"><div class="wrap">
      <div class="section-head reveal"><div><span class="eyebrow">How it works</span><h2>Your session, step by step</h2></div></div>
      <ol class="steps"><li class="reveal"><h3>Book online</h3><p>Choose the treatment, the duration and the time. The confirmation arrives straight away by email.</p></li><li class="reveal"><h3>Fill in the health form</h3><p>Before your first session, 3 minutes for the <a href="https://forms.gle/MMfG9SJ82raP97PB9" target="_blank" rel="noopener">health questionnaire</a> (in French).</p></li><li class="reveal"><h3>Your session</h3><p>We talk about your needs, then the massage is adapted and the pressure adjusted with you.</p></li><li class="reveal"><h3>Afterwards</h3><p>A few simple tips to prolong the benefits, and a short follow-up questionnaire.</p></li></ol>
    </div></section>`;

const WA = 'https://wa.me/41783336823?text=Hello%20Jo%C3%A3o%2C%20I%20have%20a%20question.';
const cabinet = (h1) => `<section class="section" id="cabinet"><div class="wrap">
      <div class="section-head reveal"><div><span class="eyebrow">The practice</span><${h1}>A calm space in Cointrin</${h1}><p class="lead">A discreet, inclusive and strictly professional setting.</p></div></div>
      <div class="place-grid reveal"><img src="/images/massage.webp" width="800" height="1000" loading="lazy" alt="João giving a back massage at the practice"><div class="infos"><div class="info"><h3>Address</h3><p>Chemin de Joinville 26, Alpha Business Center, 4th floor, 1216 Cointrin (Geneva). <a href="https://maps.google.com/maps?cid=7953181545082622355">Get directions</a></p></div><div class="info"><h3>Getting here</h3><p>Close to Geneva Airport. TPG bus stop Meyrin, De-Joinville: buses 10 and 53.</p></div><div class="info"><h3>Parking</h3><p>Les Avanchets shopping centre, 2 minutes on foot; blue-zone street parking; or the Crowne Plaza public car park.</p></div><div class="info"><h3>Payment</h3><p>Cash, bank cards and TWINT, at the end of the session.</p></div><div class="info"><h3>Insurance</h3><p>Currently training towards ASCA / RME accreditation: for now, sessions are not reimbursed by supplementary insurance.</p></div></div></div>
    </div></section>`;

const finalCta = `<section class="section final" id="reserver"><div class="wrap reveal">
      <h2>Ready to take a break?</h2><p class="lead">Book in a few clicks, or write to me with any question.</p>
      <div class="ctas"><a class="btn" href="/reservation/?lang=en" data-book="">Book now</a><a class="btn ghost" style="color:var(--deep)" href="${WA}">Message me on WhatsApp</a></div>
    </div></section>`;

const nav = (cur) => {
  const l = (href, label, key) => `<a href="${href}"${cur === key ? ' aria-current="page"' : ''}>${label}</a>`;
  return `${l('/en/massages.html', 'Massages &amp; prices', 'm')}
    ${l('/en/contact.html', 'The practice', 'c')}
    ${l('/en/offers/', 'Current offers', 'o')}
    <a class="nav-gift" href="/en/gift-vouchers/"${cur === 'g' ? ' aria-current="page"' : ''}>Gift vouchers</a>
    <a class="nav-book" href="/reservation/?lang=en">Book</a>`;
};
const subHeader = (cur, frHref) => `<header class="site-subnav">
<div class="site-subnav-inner">
  <a class="site-subnav-brand" href="/en/" aria-label="Home Serenity &amp; Relax by João"><b>Serenity &amp; Relax</b><small>by João</small></a>
  <nav aria-label="Main menu">
    ${nav(cur)}
    <a class="nav-lang" href="${frHref}" hreflang="fr" lang="fr">FR</a>
  </nav>
</div></header>`;

const footer = `<footer><div class="wrap">
    <div class="legal"><span>© Serenity &amp; Relax by João</span><span><a href="/en/faq.html">FAQ</a> · <a href="/avis.html">Reviews</a> · <a href="/conditions.html">Terms and privacy (French)</a> · <a href="#" data-cookies>Cookie settings</a></span>
      <details><summary>Legal notice</summary><p>Practitioner and site owner: João Alberto de Jesus da Costa, Serenity &amp; Relax by João, Alpha Business Center, 4th floor, chemin de Joinville 26, 1216 Cointrin, Geneva, Switzerland. Personal data is used only to organise your sessions and, if needed, invoicing; it is never sold. Details in the <a href="/conditions.html#confidentialite">terms and privacy policy</a> (French; the French version is legally binding).</p></details></div>
  </div></footer>
  <div class="cookie-bar" id="cookieBar" hidden role="dialog" aria-label="Cookies">
    <p>With your consent, Google Analytics and Google Ads measure visits and bookings, without form data. No cookies are set unless you accept; otherwise only anonymous signals are sent. No health data is shared. <a href="/conditions.html#cookies">Learn more</a></p>
    <div class="btns"><button class="no" id="ckNo" type="button">Decline</button><button class="ok" id="ckOk" type="button">Accept</button></div>
  </div>`;

const head = ({ title, desc, path, frPath, extra = '', og = true }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <link rel="canonical" href="${SITE}${path}">
  <link rel="alternate" hreflang="en" href="${SITE}${path}">
  <link rel="alternate" hreflang="fr" href="${SITE}${frPath}">
  <link rel="alternate" hreflang="x-default" href="${SITE}${frPath}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="en_GB">
  <meta property="og:site_name" content="Serenity &amp; Relax by João">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:url" content="${SITE}${path}">
  <meta property="og:image" content="${SITE}/images/partage.jpg">
  <meta name="theme-color" content="#26402f">
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2334503f'/%3E%3Ctext x='32' y='43' fill='%23f5eddb' text-anchor='middle' font-family='Georgia' font-size='36'%3ES%3C/text%3E%3C/svg%3E">
  <link rel="stylesheet" href="/style.css?v=13">
  <link rel="stylesheet" href="/site-navigation.css?v=2">
  <link rel="stylesheet" href="/site-menu.css?v=4"><script src="/site-menu.js?v=1" defer></script>
  <link rel="stylesheet" href="/site-header.css?v=9">
  <script>window.SR=${JSON.stringify(SR)};</script>
  <script src="/app.js?v=11" defer></script>
${extra}</head>`;

const page = (h, body) => `${h}
<body class="site-content-page">
${body}
</body>
</html>
`;

const ld = `  <script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org', '@type': 'HealthAndBeautyBusiness', name: 'Serenity & Relax by João', url: SITE + '/en/', inLanguage: 'en',
  image: SITE + '/images/partage.jpg', telephone: '+41783336823', email: 'contact@serenityrelaxbyjoao.ch', priceRange: '60–220 CHF',
  address: { '@type': 'PostalAddress', streetAddress: 'Chemin de Joinville 26, Alpha Business Center', postalCode: '1216', addressLocality: 'Cointrin', addressRegion: 'GE', addressCountry: 'CH' },
  hasMap: 'https://maps.google.com/maps?cid=7953181545082622355',
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '09:30', closes: '22:30' }],
  availableLanguage: ['fr', 'pt', 'en', 'es'],
  sameAs: ['https://www.instagram.com/serenity.relax.by.joao/', 'https://www.facebook.com/serenityrelaxbyjoao'],
})}</script>\n`;

// ---------- Home ----------
const guideBtns = Object.entries(NEEDS).map(([k, v]) => `<button class="need" type="button" aria-pressed="false" data-need="${k}">${NEED_ICONS[k] || ''}${v[0]}</button>`).join('');
const reviews = fs.readFileSync('index.html', 'utf8').match(/<div class="reviews reveal">[\s\S]*?<\/div>\s*<div class="more">/)[0].replace(/<div class="more">$/, '').replace(/Avis Google/g, 'Google review');
const home = `<header><div class="wrap nav">
    <a class="brand" href="#top" aria-label="Serenity &amp; Relax by João"><b>Serenity &amp; Relax</b><small>by João</small></a>
    <nav class="menu" aria-label="Menu"><a href="/en/massages.html">Massages &amp; prices</a><a href="/en/contact.html">The practice</a><a href="/en/offers/">Current offers</a><a class="nav-gift" href="/en/gift-vouchers/">Gift vouchers</a><a class="nav-lang" href="/" hreflang="fr" lang="fr">FR</a></nav>
    <a class="btn small" href="/reservation/?lang=en" data-book="">Book</a>
    <button class="burger" type="button" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
  </div></header>
  <main id="top">
<section class="hero">
      <img src="/images/cabinet.webp" width="1200" height="900" alt="The practice in Cointrin: massage table, soft light and a soothing setting" fetchpriority="high">
      <div class="wrap">
        <h1>A massage <em>tailored to you</em>, minutes from Geneva Airport.</h1>
        <p class="lead">Therapeutic, sports or relaxing: I take the time to understand your tension and offer the right treatment.</p>
        <div class="ctas"><a class="btn gold" href="/reservation/?lang=en" data-book="">Book now</a><a class="btn ghost" href="#guide">Find my massage</a></div>
        <p class="hero-langs">I welcome you in English, français, português and español. Open 7 days a week, 9:30 am – 10:30 pm, by appointment.</p>
      </div>
    </section>
${services('h2')}
<section class="section guide" id="guide"><div class="wrap">
      <div class="section-head reveal"><div><span class="eyebrow">Which massage is right for me?</span><h2>Tell me how you feel.</h2></div><p class="lead">Choose what brings you here and I will suggest the most suitable treatment. You can always adjust on the day.</p></div>
      <div class="needs reveal">${guideBtns}</div>
      <div class="result" id="guideResult" aria-live="polite"><p class="hint">Choose an option above to see my suggestion.</p></div>
    </div></section>
${steps}
<section class="section about" id="apropos"><div class="wrap about-grid">
      <figure class="portrait reveal"><img src="/images/joao.webp" width="720" height="1080" loading="lazy" alt="Portrait of João, massage therapist, in his practice"><figcaption>João, massage therapist</figcaption></figure>
      <div class="reveal"><span class="eyebrow">Who am I?</span><h2>Behind Serenity &amp; Relax by João</h2><p class="lead">I am João, a massage therapist in Geneva and the founder of Serenity &amp; Relax by João. For twenty years I worked in hospitality and restaurants, two trades where welcome, listening and a sense of service matter a great deal. Over time I chose to take my career in a new direction.</p><div class="about-body"><h3>My background</h3><p>My training in massage therapy (300 hours), which includes myofascial release and lymphatic drainage, lets me adapt every session to your needs.</p><h3>How I work</h3><p>I believe a good massage begins before the first stroke. Everyone is different, with their own tension, expectations and needs of the moment. So I take the time to listen and adapt my techniques to offer you a personalised session, whether it is about relaxation, muscle recovery or relieving tension.</p><h3>My philosophy</h3><p>With Serenity &amp; Relax by João, I wanted to create a space where everyone can feel welcome, respected and at ease: a place where you take the time to slow down, unwind and think about yourself.</p></div></div></div>
    </div></section>
${cabinet('h2')}
<section class="section avis" id="avis"><div class="wrap">
      <div class="section-head reveal"><div><span class="eyebrow">What people say</span><h2>What my clients say</h2></div>
        <div class="score"><b>5.0</b><div><span class="stars">★★★★★</span><small>15 Google reviews</small></div></div></div>
      ${reviews}
      <div class="more"><a class="btn gold small" href="https://search.google.com/local/reviews?placeid=ChIJlWuC86F7jEcRk5HXPHpgX24" target="_blank" rel="noopener">Read all reviews</a><a class="btn ghost small" href="https://g.page/r/CZOR1zx6YF9uEBM/review" target="_blank" rel="noopener">Leave a review</a></div>
      <p class="fine" style="color:rgba(255,255,255,.6)">Reviews published on Google, in their original language.</p>
    </div></section>
<section class="section" id="cadeau"><div class="wrap">
      <div class="gift reveal gift-v2">
        <div class="gift-copy">
          <span class="eyebrow">Gift vouchers</span>
          <h2>Give a moment of relaxation</h2>
          <ul class="gift-points"><li>Delivered by email as a PDF, straight away</li><li>You choose the massage and the dedication</li></ul>
          <a class="btn gold" href="/en/gift-vouchers/">Buy a gift voucher</a>
        </div>
        <img class="gift-art" src="/bons-cadeaux/artwork/anniversaire.webp" width="1536" height="1024" loading="lazy" alt="Example of a Serenity &amp; Relax by João gift voucher">
      </div>
    </div></section>
${finalCta}
</main>
${footer}
<div class="mbar"><a class="btn gold" href="/reservation/?lang=en" data-book="">Book now</a><a class="btn wa" href="${WA}" aria-label="WhatsApp">WhatsApp</a></div>`;

// ---------- Écriture ----------
fs.mkdirSync('en', { recursive: true });
const write = (f, html) => fs.writeFileSync('en/' + f, html);
write('index.html', `${head({ title: 'Massage in Cointrin, Geneva | Serenity & Relax by João', desc: 'Tailor-made massage in Cointrin, next to Geneva Airport: therapeutic, sports, relaxing, deep tissue. Open 7 days a week, book online. English spoken.', path: '/en/', frPath: '/', extra: ld })}
<body>
${home}
</body>
</html>
`);
write('massages.html', page(head({ title: 'Massages and prices in Cointrin | Serenity & Relax by João', desc: 'All massages and prices at Serenity & Relax by João, Cointrin (Geneva): therapeutic, sports, deep tissue, relaxing, hot stone, lymphatic drainage. Book online.', path: '/en/massages.html', frPath: '/massages.html' }), `${subHeader('m', '/massages.html')}\n<main>\n${services('h1')}\n${steps}\n</main>\n${footer}`));
write('contact.html', page(head({ title: 'The practice: contact and directions | Serenity & Relax by João', desc: 'Massage practice in Cointrin, next to Geneva Airport: address, public transport, parking, opening hours (7 days, 9:30 am – 10:30 pm) and contact.', path: '/en/contact.html', frPath: '/contact.html' }),
  `${subHeader('c', '/contact.html')}\n<main>\n${cabinet('h1')}
<section class="section" id="contact"><div class="wrap">
      <div class="section-head reveal"><div><h2>Contact me</h2></div></div>
      <div class="infos">
        <div class="info"><h3>Opening hours</h3><p>Monday to Sunday<br>9:30 am – 10:30 pm, by appointment</p><p><a href="/avis.html">★★★★★ 5.0 · 15 Google reviews</a></p></div>
        <div class="info"><h3>Phone</h3><p><a href="tel:+41783336823">+41 78 333 68 23</a></p><p><a href="${WA}">WhatsApp</a></p></div>
        <div class="info"><h3>Email</h3><p><a href="mailto:contact@serenityrelaxbyjoao.ch">contact@serenityrelaxbyjoao.ch</a></p></div>
        <div class="info"><h3>Social media</h3><p><a href="https://www.instagram.com/serenity.relax.by.joao/">Instagram</a> · <a href="https://www.facebook.com/serenityrelaxbyjoao">Facebook</a></p></div>
      </div></div></section>
${finalCta}\n</main>\n${footer}`));
const faq = [
  ['What happens at a first session?', 'We take a few minutes to talk about your needs and your tension. Please fill in the health questionnaire before you come: that way you make the most of your treatment time.'],
  ['How do I cancel or move an appointment?', 'At least 24 hours in advance, by email or WhatsApp. A late cancellation or a no-show is charged in full.'],
  ['I have a health condition. Can I come?', 'Mention it in the health questionnaire or write to me before the session. The massage is adapted, or postponed if a contraindication requires it. It does not replace medical advice.'],
  ['Do you offer foot reflexology?', 'Foot reflexology is included in the massage; it is not offered as a separate session.'],
  ['Do you travel to people’s homes?', 'Yes, in the Geneva area, with a travel supplement on top of the session price. Write to me before booking so I can confirm availability and the supplement.'],
  ['Do you speak English?', 'Yes. I welcome you in English, French, Portuguese and Spanish, and you can book online in English.'],
];
write('faq.html', page(head({ title: 'Frequently asked questions | Serenity & Relax by João', desc: 'First session, cancellation, health conditions, reflexology, home visits: answers to the most common questions about massage at Serenity & Relax by João, Cointrin (Geneva).', path: '/en/faq.html', frPath: '/faq.html' }),
  `${subHeader('f', '/faq.html')}\n<main>\n<section class="section" id="faq"><div class="wrap">
      <div class="section-head reveal"><div><span class="eyebrow">Frequently asked questions</span><h1>Good to know</h1></div></div>
      <div class="faq">${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
    </div></section>\n</main>\n${footer}`));
const frOffers = fs.readFileSync('offres/index.html', 'utf8');
const offersCss = (frOffers.match(/<style>[\s\S]*?<\/style>/) || [''])[0];
const offersBody = `<main>
<section class="section" id="offres" style="padding-top:0"><div class="wrap">
  <div class="section-head reveal"><div><span class="eyebrow">Current offers</span><h1>Treat someone, or yourself</h1></div></div>
  <p class="of-intro reveal">The offers currently available at the practice, with their conditions. This page is updated with every new offer.</p>

  <article class="of-block reveal" id="cyber-week" hidden>
    <img class="of-banner" src="/images/cyber-week-2026-bandeau.webp?v=2" width="1600" height="500" loading="lazy" alt="Cyber Week Serenity &amp; Relax by João: massage gift voucher, until 6 December">
    <div class="of-text">
      <span class="eyebrow">Cyber Week · until 6 December</span>
      <h2>90-minute massage gift voucher · 90 CHF</h2>
      <p class="of-lead">A 90-minute massage of your choice, as a gift voucher to give or to treat yourself, for 90 CHF.</p>
      <div class="of-actions">
        <a class="btn gold" href="/en/gift-vouchers/?offre=black-friday">Buy my gift voucher · 90 CHF</a>
      </div>
      <p class="of-fine">Gift voucher offer, until 6 December 2026 inclusive. Best used within 12 months. Payment by card. <a href="/conditions-bons-cadeaux.html">Gift voucher terms (French)</a></p>
    </div>
  </article>

  <article class="of-block reveal" id="bons-cadeaux-noel">
    <div class="of-text">
      <span class="eyebrow">Christmas gift vouchers</span>
      <h2>The magic of Christmas at Serenity &amp; Relax by João</h2>
      <p class="of-lead">This year, give far more than a present. Give well-being.</p>
      <ul class="of-list">
        <li>A gift voucher for the massage of your choice, at the practice’s regular prices.</li>
        <li>To give or to keep for yourself, bought online in a few minutes.</li>
        <li>Received by email as a PDF, ready to give or print.</li>
      </ul>
      <div class="of-actions">
        <a class="btn" href="/en/gift-vouchers/">Discover the gift vouchers</a>
        <a class="btn ghost" style="color:var(--deep)" href="/en/massages.html">See massages and prices</a>
      </div>
      <p class="of-fine">Best used within 12 months of issue, once only, by appointment subject to availability. <a href="/conditions-bons-cadeaux.html">Gift voucher terms (French)</a></p>
    </div>
    <div class="of-art"><img src="/images/noel-2026-bons-cadeaux.webp" width="900" height="1125" loading="lazy" alt="Serenity &amp; Relax by João Christmas gift vouchers: green gift box, red velvet ribbon and chocolates in the snow"></div>
  </article>

  <article class="of-block of-flip reveal" id="offre-du-mois">
    <img class="of-banner" src="/images/noel30-bandeau.webp?v=4" width="1600" height="534" loading="lazy" alt="Christmas offer: 30 free minutes from a 60-minute session with code NOEL30, until 31 December">
    <div class="of-text">
      <span class="eyebrow">Offer of the month · December 2026</span>
      <h2>30 minutes of massage free</h2>
      <p class="of-lead">From a 60-minute session, 30 minutes are on us: 60 minutes become 90, 90 minutes become 120.</p>
      <ul class="of-list">
        <li>Code to enter when booking: <span class="of-code">NOEL30</span></li>
        <li>Valid for every massage of 60 minutes or more, at the regular price of the chosen session.</li>
        <li>Sessions until 31 December 2026, subject to availability.</li>
      </ul>
      <div class="of-actions">
        <a class="btn gold" href="/reservation/?lang=en&amp;code=NOEL30">Book with the offer</a>
      </div>
      <p class="of-fine">Cannot be combined with other offers, discounts, codes or gift vouchers. The practice is closed on 24, 25 and 31 December. <a href="/conditions.html">Terms and conditions (French)</a></p>
    </div>
  </article>
</div></section>
</main>
<script>(function(){var d=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Zurich'});if(d<='2026-12-06'){var c=document.getElementById('cyber-week');if(c)c.hidden=false;}})();</script>`;
fs.mkdirSync('en/offers', { recursive: true });
fs.writeFileSync('en/offers/index.html', page(head({ title: 'Current offers | Serenity & Relax by João', desc: 'Current offers at Serenity & Relax by João, Cointrin (Geneva): Cyber Week gift voucher, Christmas gift vouchers and 30 free minutes with code NOEL30.', path: '/en/offers/', frPath: '/offres/', extra: offersCss + '\n' }), subHeader('o', '/offres/') + '\n' + offersBody + '\n' + footer));

console.log('en pages written');
