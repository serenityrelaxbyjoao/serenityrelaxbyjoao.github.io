const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const js = fs.readFileSync(path.join(__dirname, '..', 'reservation.js'), 'utf8');

test('page EN : noms des massages en anglais (noms déjà publiés sur en/), français inchangé', () => {
  const map = /var SERVICE_NAMES_EN = (\{[^}]+\});/.exec(js);
  assert.ok(map, 'table des noms anglais');
  const names = Function('return ' + map[1])();
  for (const id of ['therapeutique', 'sportif', 'relaxant', 'myofasciale', 'drainage', 'pierres_chaudes', 'thai', 'deep_tissue', 'deep_relax', 'signature']) assert.ok(names[id], id);
  const en = fs.readFileSync(path.join(__dirname, '..', 'en.html'), 'utf8') + fs.readdirSync(path.join(__dirname, '..', 'en')).filter(f => f.endsWith('.html')).map(f => fs.readFileSync(path.join(__dirname, '..', 'en', f), 'utf8')).join('');
  for (const name of Object.values(names)) assert.ok(en.toLowerCase().includes(name.toLowerCase()), 'nom publié sur le site EN : ' + name);
  const nameFor = Function('lang', 'OFFER_NAMES', 'SERVICE_NAMES_EN', /function nameFor\(id, fallback\)\{[^\n]+\}/.exec(js)[0] + '; return nameFor;');
  assert.equal(nameFor('en', {}, names)('relaxant', 'Massage relaxant'), 'Relaxing massage');
  assert.equal(nameFor('fr', {}, names)('relaxant', 'Massage relaxant'), 'Massage relaxant');
  assert.equal(nameFor('en', {}, names)('inconnu', 'Nouveau soin'), 'Nouveau soin');
  assert.match(js, /nameFor\(state\.quote\.serviceId, state\.quote\.service\)/);
  assert.match(js, /nameFor\(r\.serviceId\|\|submittedQuote\.serviceId/);
});
