const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');
test('avis Google : toutes les pages affichent la valeur de google-reviews.json', () => {
  const r = spawnSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'sync-google-reviews.cjs'), '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});
test('avis Google : relevé daté et valeurs plausibles', () => {
  const d = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'google-reviews.json'), 'utf8'));
  assert.match(d.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(Number.isInteger(d.count) && d.count >= 16);
});
