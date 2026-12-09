const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'forfaits.html'), 'utf8');

test('forfaits 5+1 : le tableau affiche exactement cinq séances au tarif individuel', () => {
  const rows = [...html.matchAll(/<tr><td>(\d+) CHF<\/td><td><strong>([\d\s  ]+) CHF<\/strong>/g)]
    .map(m => [Number(m[1]), Number(m[2].replace(/\D/g, ''))]);
  assert.deepEqual(rows.map(r => r[0]), [60, 90, 110, 120, 150, 170, 220]);
  for (const [unit, pack] of rows) assert.equal(pack, unit * 5);
});

test('forfaits 5+1 : page préparée mais non publiée (noindex, hors sitemap et hors menu)', () => {
  assert.match(html, /<meta name="robots" content="noindex">/);
  assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '..', 'sitemap.xml'), 'utf8'), /forfaits\.html/);
  assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), /forfaits\.html/);
});

test('forfaits 5+1 : conditions validées présentes', () => {
  for (const needle of ['6 séances', '12 mois', 'plusieurs forfaits', 'Non cumulable', '20 CHF par séance', 'anniversaire']) assert.ok(html.includes(needle), needle);
});
