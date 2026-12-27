/* Calendrier des offres (heure de Genève) : fin d'année → WELCOME 2027 → plus d'offre. Une seule source : scripts/commun.cjs. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { OFFRES, OFFRES_JS, ROOT } = require('../scripts/commun.cjs');

const on = d => OFFRES.filter(x => d >= x.du && d <= x.au).map(x => x.id);

test('calendrier : 26.12 → 31.12 fin d’année ; 1.1 → 1.3.2027 WELCOME 2027 ; ensuite rien', () => {
  assert.deepEqual(on('2026-12-25'), []);
  for (const d of ['2026-12-26', '2026-12-31']) assert.deepEqual(on(d), ['fin-annee'], d);
  for (const d of ['2027-01-01', '2027-02-14', '2027-03-01']) assert.deepEqual(on(d), ['welcome-2027'], d);
  for (const d of ['2027-03-02', '2027-06-01', '2030-01-01']) assert.deepEqual(on(d), [], d);
  assert.equal(OFFRES.length, 2);
});

test('textes imposés par João', () => {
  const [fin, wel] = OFFRES;
  assert.equal(fin.kicker, 'OFFRE DE FIN D’ANNÉE');
  assert.equal(fin.ban, '30 minutes offertes sur vos bons cadeaux.');
  assert.equal(fin.sous, 'À offrir ou à s’offrir, jusqu’au 31 décembre.');
  assert.equal(fin.cta, 'Choisir mon bon cadeau');
  assert.match(fin.href, /^\/bons-cadeaux\//);
  assert.equal(wel.kicker, 'WELCOME 2027');
  assert.equal(wel.ban, 'Commencez l’année en prenant soin de vous.');
  assert.equal(wel.sous, '30 minutes offertes pour votre première séance.');
  assert.equal(wel.code, 'WELCOME2027');
});

test('fin d’année : aucun élément de Noël, rien sur les réservations directes', () => {
  const fin = OFFRES[0], t = JSON.stringify(fin);
  assert.doesNotMatch(t, /no[ëe]l|sapin|cadeaux de no|réserv/i);
  assert.doesNotMatch(t, /sans code|automatiquement/i);
});

test('offres.js généré = calendrier (pas de dérive) ; charge OFFRES via window.SR_OFFERS', () => {
  assert.equal(fs.readFileSync(path.join(ROOT, 'offres.js'), 'utf8').replace(/\r\n/g, '\n'), OFFRES_JS);
  const w = {}; vm.runInNewContext(OFFRES_JS, { window: w });
  assert.deepEqual(JSON.parse(JSON.stringify(w.SR_OFFERS.map(x => x.id))), ['fin-annee', 'welcome-2027']);
});

test('aucune page statique n’annonce WELCOME 2027 avant janvier', () => {
  const bad = [];
  const walk = d => { for (const f of fs.readdirSync(d)) { if (/^(node_modules|_archive|\.git|tests|scripts)/.test(f)) continue; const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.html$/.test(f) && /WELCOME ?2027|Commencez l’année/i.test(fs.readFileSync(p, 'utf8'))) bad.push(p); } };
  walk(ROOT);
  assert.deepEqual(bad, []);
});

test('Signature : 60/90/120, libellés et description de João, sans mots interdits', () => {
  const h = fs.readFileSync(path.join(ROOT, 'signature.html'), 'utf8');
  for (const t of ['Séance découverte', 'Expérience approfondie', 'Expérience Signature intégrale', '120.–', '170.–', '220.–', 'Le Serenity Signature est une expérience de massage personnalisée, adaptée à vous, qui associe différentes techniques selon vos besoins, vos envies et la durée choisie.', 'Chaque séance est unique, pensée pour vous offrir un véritable moment de détente et de lâcher-prise.', 'pierres-chaudes-900.webp'])
    assert.ok(h.includes(t), t);
  for (const f of ['signature.html', 'massages.html', 'bons-cadeaux/index.html', 'index.html']) assert.doesNotMatch(fs.readFileSync(path.join(ROOT, f), 'utf8'), /lomi|hawa[iï]en|cinq continents|5 continents/i, f);
});

test('barre fixe : même offre que la bannière, y compris changement de date sans recharger', () => {
  let date = '2026-12-31', tick;
  const nodes = Object.fromEntries(['offerBar','offerTitle','offerText','offerShort','offerLink'].map(id => [id, {}]));
  const document = { referrer: '', getElementById: id => nodes[id] || null, querySelectorAll: () => [], dispatchEvent: () => {} };
  class Clock { toLocaleDateString(locale, options) { assert.equal(options.timeZone, 'Europe/Zurich'); return date; } }
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'bandeau-offre.js'), 'utf8'), {
    document, window: { SR_OFFERS: OFFRES }, Date: Clock, Event: class {}, setInterval: fn => { tick = fn; },
  });
  assert.equal(nodes.offerBar.hidden, false);
  assert.equal(nodes.offerLink.href, '/bons-cadeaux/#acheter');
  date = '2027-01-01'; tick();
  assert.equal(nodes.offerTitle.textContent, 'WELCOME 2027');
  assert.match(nodes.offerText.textContent, /Code promo : WELCOME2027/);
  assert.equal(nodes.offerLink.href, OFFRES[1].href);
  date = '2027-03-02'; tick();
  assert.equal(nodes.offerBar.hidden, true);
});
