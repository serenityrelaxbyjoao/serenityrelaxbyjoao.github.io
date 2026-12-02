// Cyber Week 2026 : visible jusqu'au dimanche 6 décembre (heure de Genève), masquée le lundi 7 à 00:00.
// Lancer : node --test tests/cyber-week-window.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const bannerSource = fs.readFileSync(path.join(root, 'black-friday-banner.js'), 'utf8');

function bannerVisible(isoNow) {
  const bar = { hidden: true };
  const classes = new Set();
  const RealDate = Date;
  class FakeDate extends RealDate { constructor(...a) { super(...(a.length ? a : [isoNow])); } }
  FakeDate.now = () => new RealDate(isoNow).getTime();
  vm.runInNewContext(bannerSource, {
    Date: FakeDate,
    location: { search: '' },
    document: { querySelector: () => bar, documentElement: { classList: { add: c => classes.add(c) } } },
  });
  return !bar.hidden;
}

test('bandeau : visible jusqu\'au 6 décembre 23:59 (Genève)', () => {
  assert.equal(bannerVisible('2026-11-24T22:00:00Z'), false);
  assert.equal(bannerVisible('2026-11-25T00:00:00+01:00'), true);
  assert.equal(bannerVisible('2026-12-02T23:30:00+01:00'), true);
  assert.equal(bannerVisible('2026-12-03T10:00:00+01:00'), true);
  assert.equal(bannerVisible('2026-12-06T23:59:59+01:00'), true);
});

test('bandeau : masqué le lundi 7 décembre à 00:00 (Genève)', () => {
  assert.equal(bannerVisible('2026-12-07T00:00:00+01:00'), false);
  assert.equal(bannerVisible('2026-12-07T12:00:00+01:00'), false);
});

test('aucune page ne mentionne encore « 2 décembre » ni « prolongée »', () => {
  const offenders = [];
  (function walk(dir) {
    for (const name of fs.readdirSync(dir)) {
      if (['.git', 'tests', 'node_modules'].includes(name)) continue;
      const full = path.join(dir, name);
      if (fs.statSync(full).isDirectory()) { walk(full); continue; }
      if (!/\.(html|js|css|md)$/.test(name)) continue;
      const text = fs.readFileSync(full, 'utf8');
      if (/2 décembre/.test(text) || /Cyber Week prolongée/i.test(text)) offenders.push(full);
    }
  })(root);
  assert.deepEqual(offenders, []);
});

test('le serveur et les pages partagent la même fin : 7 décembre 00:00 (Genève)', () => {
  const page = fs.readFileSync(path.join(root, 'offres', 'black-friday-2026.html'), 'utf8');
  assert.match(page, /2026-12-07T00:00:00\+01:00/);
  assert.match(page, /Jusqu’au 6 décembre 2026/);
});

test('NOEL30 reste inchangé', () => {
  const page = fs.readFileSync(path.join(root, 'bons-cadeaux', 'index.html'), 'utf8');
  assert.match(page, /NOEL30/);
  assert.match(page, /jusqu’au 31 décembre/);
});
