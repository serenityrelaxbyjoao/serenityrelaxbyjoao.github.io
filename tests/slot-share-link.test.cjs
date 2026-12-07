// #133 « Partager ce créneau » : jeton lu puis retiré de l'adresse avant tout autre script ; envoyé uniquement au serveur.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
// Script d'en-tête du lien « Partager ce créneau » (à côté de celui du lien personnel du bon, avant tout script externe).
const headScript = html => { const m = /<script>(\/\* « Partager ce créneau »[\s\S]*?)<\/script>/.exec(html); if (!m || html.indexOf(m[0]) > html.indexOf('<script src')) throw new Error('script d’en-tête absent ou trop tard'); return m[1]; };

function runHead(hash) {
  const calls = [];
  const window = {};
  const ctx = { window, location: { hash, pathname: '/reservation/', search: '?lang=fr' }, history: { replaceState: (...a) => calls.push(a) }, Object };
  vm.runInNewContext(headScript(read('reservation/index.html')), ctx);
  return { window, calls };
}

test('jeton valide : gardé hors de window énumérable, retiré de l’adresse', () => {
  const r = runHead('#creneau=AbCdEfGhIjKlMnOpQrStUv');
  assert.equal(r.window.__srSlotShare, 'AbCdEfGhIjKlMnOpQrStUv');
  assert.deepEqual(Object.keys(r.window), []);
  assert.deepEqual(r.calls, [[null, '', '/reservation/?lang=fr']]);
});

test('fragment mal formé : retiré, rien gardé ; autre fragment : intact', () => {
  const bad = runHead('#creneau=<script>');
  assert.equal(bad.window.__srSlotShare, undefined); assert.equal(bad.calls.length, 1);
  const other = runHead('#bon=1');
  assert.equal(other.calls.length, 0);
});

test('les deux pages de réservation ont le même script ; jeton envoyé seulement à getSharedSlot / disponibilité / réservation', () => {
  assert.equal(headScript(read('reservation/index.html')), headScript(read('reservation-v2/index.html')));
  const js = read('reservation.js');
  assert.match(js, /callApi\('shared',\{token:shareToken\}/);
  assert.match(js, /state\.share \? \{shareToken:shareToken\} : \{\}/);
  assert.match(read('reservation-v2/firebase-transport.js'), /shared: 'getSharedSlot'/);
  for (const page of ['reservation/index.html', 'reservation-v2/index.html']) assert.ok(Number((/reservation\.js\?v=(\d+)/.exec(read(page)) || [])[1]) >= 24, page);
});
