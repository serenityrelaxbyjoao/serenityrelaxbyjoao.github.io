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
  const css = read('nouveau.css') + read('commun.css');
  assert.match(css, /\.score b\{[^}]*color:var\(--ink\)/, 'note en couleur foncée');
  assert.doesNotMatch(css, /line-clamp/, 'aucun avis n’est coupé');
  assert.match(css, /\.info-grid,\.qgrid,[^{]*\{grid-template-columns:1fr\}/, 'une colonne sur mobile : pas de défilement horizontal');
  const html = read('avis.html');
  assert.match(html, /nouveau\.css\?v=\d+/); assert.match(html, /commun\.css\?v=\d+/);
  assert.doesNotMatch(html, /white-space:\s*nowrap/);
});

test('A113 : le résumé (massage, durée, date, prix) précède les coordonnées', () => {
  const html = read('reservation/index.html');
  const summary = html.indexOf('id="summary"');
  assert.ok(summary > 0 && summary < html.indexOf('id="firstName"'));
  assert.ok(summary > html.indexOf('id="slots"'));
});

test('A109 : code inconnu → avertissement clair, réservation jamais bloquée ; version du pixel Meta incrémentée', () => {
  const js = read('reservation.js');
  const fb = js.slice(js.indexOf('function codeFeedback'), js.indexOf('function renderSummary'));
  assert.match(fb, /Aucune offre ne correspond à/);
  assert.match(fb, /No offer matches/);
  assert.match(fb, /typeof q\.promo==='string' && !q\.promo/);
  assert.doesNotMatch(fb, /value\s*=\s*['"]{2}/, 'aucun champ vidé');
  assert.match(read('bons-cadeaux/index.html'), /meta-pixel\.js\?v=5/);
  assert.match(read('bons-cadeaux/confirmation/index.html'), /meta-pixel\.js\?v=5/);
});

test('GOOGLE30 : la durée affichée est envoyée ; « offer-changed » est expliqué (FR serveur, EN site) et recharge le devis sans effacer les données', () => {
  const js = read('reservation.js');
  assert.match(js, /data\.expectedMinutes = Number\(state\.quote\.totalMinutes\)/);
  assert.match(js, /'offer-changed':'The offer shown does not apply/);
  assert.match(js, /res\.code==='offer-changed'/);
  assert.match(js, /if\(unavailable \|\| changed\) loadSlots\(\{preserveTime:false,keepMessage:true\}\)/);
});
