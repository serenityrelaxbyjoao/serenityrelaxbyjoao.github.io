const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { PAGES, render, ROOT } = require('../scripts/commun.cjs');

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');

test('en-tête, menu et pied de page identiques partout (node scripts/commun.cjs)', () => {
  for (const f of Object.keys(PAGES)) {
    const h = read(f);
    assert.equal(h, render(f, h), f);
    assert.equal((h.match(/<header class="sh/g) || []).length, 1, f);
    assert.equal((h.match(/<footer class="sf/g) || []).length, 1, f);
  }
});

test('toute page publique visible utilise les blocs communs', () => {
  const solo = ['fiche/index.html', 'suivi/index.html', 'bons-cadeaux/apercu.html', 'offres/novembre-bleu-2026.html', 'archives/conditions-2026-12-20.html', 'archives/conditions-bons-cadeaux-2026-12-20.html'];
  const walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => /^[._]|node_modules/.test(e.name) ? [] : e.isDirectory() ? walk(path.posix.join(d, e.name)) : e.name.endsWith('.html') ? [path.posix.join(d, e.name)] : []);
  const missing = walk('').filter(f => !PAGES[f] && !solo.includes(f) && !/http-equiv="refresh"/.test(read(f)));
  assert.deepEqual(missing, []);
});

test('newsletter ouverte, sur sa page dédiée (retirée de l’accueil raccourci)', () => {
  assert.match(read('newsletter.js'), /var OUVERTE = true;/);
  assert.match(read('newsletter/index.html'), /conseils bien-être, les nouveautés du cabinet et mes offres exclusives\./);
  assert.match(read('newsletter/index.html'), /newsletter\.js/);
});

test('publicité : le massage, la date et l’heure choisis ne partent jamais avec l’adresse', () => {
  assert.match(read('app.js'), /gtag\('set', \{ page_location: location\.origin \+ location\.pathname/);
  const meta = read('bons-cadeaux/meta-pixel.js');
  assert.ok(meta.indexOf('history.replaceState') > 0 && meta.indexOf('history.replaceState') < meta.indexOf("window.fbq('init'"));
});

test('dossiers internes (esquisses, archives, validations) : jamais suivis par git, donc jamais publiés', () => {
  const { execSync } = require('node:child_process');
  const tracked = execSync('git ls-files', { cwd: path.join(__dirname, '..'), encoding: 'utf8' }).split(/\r?\n/);
  const interdits = tracked.filter(f => /^(esbocos|_archive-promos|_validacao)\//.test(f) || /\.bak(-|$)/.test(f));
  assert.deepEqual(interdits, []);
  assert.ok(fs.readFileSync(path.join(__dirname, '..', '.gitignore'), 'utf8').includes('esbocos/'), '.gitignore protège esbocos/');
});
