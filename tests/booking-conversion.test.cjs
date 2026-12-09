const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

test('conversion : la réservation confirmée par l’API Firebase déclenche la mesure (régression de la migration)', () => {
  const js = read('reservation.js');
  const call = /window\.SR\.trackBooking\(bookingRequestId\)/.exec(js);
  assert.ok(call, 'appel trackBooking');
  const line = js.slice(js.lastIndexOf('\n', call.index), js.indexOf('\n', call.index));
  assert.doesNotMatch(line, /firebaseTransport/, 'le transport Firebase ne doit pas désactiver la mesure');
  assert.match(js.slice(call.index - 600, call.index), /doneCard'\)\.hidden=false/, 'appelé après la confirmation affichée');
});

test('conversion : mesure soumise au consentement, identifiant aléatoire, sans donnée personnelle', () => {
  const app = read('app.js');
  const fn = app.slice(app.indexOf('SR.trackBooking'), app.indexOf('function bookingUrl'));
  assert.match(fn, /getC\(\) !== 'yes'/, 'consentement requis');
  assert.match(fn, /\^booking-\[a-z0-9-\]\+\$/i, 'identifiant restreint');
  assert.doesNotMatch(fn, /email|phone|name/i, 'aucune donnée personnelle');
  assert.match(read('reservation/index.html'), /reservation\.js\?v=28/);
});
