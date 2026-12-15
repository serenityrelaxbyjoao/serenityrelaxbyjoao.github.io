const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('A108 : l’ancienne adresse /bon-cadeau renvoie vers /bons-cadeaux/ (redirection statique, GitHub Pages)', () => {
  const html = read('bon-cadeau/index.html');
  assert.match(html, /http-equiv="refresh" content="0; url=\/bons-cadeaux\/"/);
  assert.match(html, /rel="canonical" href="https:\/\/serenityrelaxbyjoao\.ch\/bons-cadeaux\/"/);
  assert.match(html, /location\.replace\('\/bons-cadeaux\/'/);
  assert.doesNotMatch(read('sitemap.xml'), /\/bon-cadeau</);
});

test('A110 : page des avis lisible (note foncée, textes entiers, sans défilement horizontal)', () => {
  const css = read('site-header.css');
  assert.match(css, /\.avis \.score b,\.site-content-page \.avis \.score \.stars\{color:#7a5c2c\}/);
  assert.match(css, /\.site-content-page \.avis \.review blockquote\{display:block;-webkit-line-clamp:unset;overflow:visible\}/);
  assert.match(css, /\.site-content-page \.avis \.reviews\{display:grid;grid-auto-flow:row/);
  assert.match(read('avis.html'), /site-header\.css\?v=(1[1-9]|[2-9]\d)/);
});

test('A111 : pages anglaises, aucun bandeau d’offre français sans texte anglais par-dessus', () => {
  for (const f of ['en/gift-vouchers/index.html', 'en/index.html']) {
    const html = read(f);
    assert.match(html, /en-banners\.css/);
    for (const img of html.match(/<img[^>]+(noel-2026-banner-horizontal|noel30-bandeau)[^>]*>/g) || []) {
      const at = html.indexOf(img);
      assert.match(html.slice(at, at + 900), /class="en-banner /, f + ' : ' + img.slice(0, 60));
    }
  }
  assert.match(read('en/gift-vouchers/index.html'), /Christmas<\/b><b class="l3">gift vouchers/);
  assert.match(read('en/gift-vouchers/index.html'), /Code <i>NOEL30<\/i>/);
});

test('A113 : le résumé (massage, durée, date, prix) précède les coordonnées', () => {
  const html = read('reservation/index.html');
  const summary = html.indexOf('id="summary"');
  assert.ok(summary > 0 && summary < html.indexOf('data-i18n="step4"'));
  assert.ok(summary > html.indexOf('data-i18n="step3"'));
});

test('A109 : code inconnu → avertissement clair, réservation jamais bloquée ; version du pixel Meta incrémentée', () => {
  const js = read('reservation.js');
  const fb = js.slice(js.indexOf('function codeFeedback'), js.indexOf('function renderSummary'));
  assert.match(fb, /Aucune offre ne correspond à/);
  assert.match(fb, /No offer matches/);
  assert.match(fb, /typeof q\.promo==='string' && !q\.promo/);
  assert.doesNotMatch(fb, /value\s*=\s*['"]{2}/, 'aucun champ vidé');
  assert.match(read('bons-cadeaux/index.html'), /meta-pixel\.js\?v=3/);
  assert.match(read('bons-cadeaux/confirmation/index.html'), /meta-pixel\.js\?v=3/);
});

test('GOOGLE30 : la durée affichée est envoyée ; « offer-changed » est expliqué (FR serveur, EN site) et recharge le devis sans effacer les données', () => {
  const js = read('reservation.js');
  assert.match(js, /data\.expectedMinutes = Number\(state\.quote\.totalMinutes\)/);
  assert.match(js, /'offer-changed':'The offer shown does not apply/);
  assert.match(js, /res\.code==='offer-changed'/);
  assert.match(js, /if\(unavailable \|\| changed\) loadSlots\(\{preserveTime:false,keepMessage:true\}\)/);
});
