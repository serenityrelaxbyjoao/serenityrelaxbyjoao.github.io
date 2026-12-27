const test = require('node:test'), assert = require('node:assert/strict');
const { build } = require('../reservation-agenda.js');
const s = { date: '2027-01-15', time: '18:30', minutes: 90, service: 'Massage relaxant', place: 'Alpha Business Center, chemin de Joinville 26, 1216 Cointrin' };

test('agenda : heure de Genève, durée totale et lien Google identiques', () => {
  const e = build(s, 0);
  assert.match(e.ics, /DTSTART;TZID=Europe\/Zurich:20270115T183000\r\n/);
  assert.match(e.ics, /DTEND;TZID=Europe\/Zurich:20270115T200000\r\n/);
  assert.match(e.google, /dates=20270115T183000\/20270115T200000&ctz=Europe%2FZurich/);
  assert.match(e.ics, /LOCATION:Alpha Business Center\\, chemin/);
});
test('agenda : une séance tardive se termine le lendemain', () => {
  assert.match(build({ ...s, date: '2026-12-31', time: '22:30', minutes: 120 }).ics, /DTEND;TZID=Europe\/Zurich:20270101T003000/);
});
test('agenda : lignes de 75 octets au plus, y compris avec des accents', () => {
  for (const l of build({ ...s, service: 'é'.repeat(120) }).ics.split('\r\n')) assert.ok(Buffer.byteLength(l) <= 75, l);
});
test('agenda : donnée douteuse, aucun bouton', () => {
  for (const bad of [{ date: '15.01.2027' }, { date: '2027-02-31' }, { time: '25:00' }, { time: '' }, { minutes: 0 }, { minutes: undefined }]) assert.equal(build({ ...s, ...bad }), null);
});
