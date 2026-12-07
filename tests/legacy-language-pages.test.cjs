// Régression : le site reste en français et en anglais. Les anciennes pages de / it / es / pt
// ne sont plus que des redirections techniques, non indexées et sans contenu actif.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const legacy = ['de', 'it', 'es', 'pt'];
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

for (const lang of legacy) {
  test(`${lang}.html : redirection technique uniquement`, () => {
    const html = read(`${lang}.html`);
    assert.ok(html.length < 1000, 'pas de contenu actif');
    assert.match(html, /<meta name="robots" content="noindex/);
    assert.match(html, /location\.replace\('\/'\)/);
  });
}

test('les pages de langue légères ne sont ni dans le sitemap ni dans la navigation', () => {
  const sitemap = read('sitemap.xml');
  for (const lang of legacy) assert.equal(sitemap.includes(`/${lang}.html`), false, `${lang}.html absente du sitemap`);
  const pages = fs.readdirSync(root).filter(f => f.endsWith('.html'));
  for (const page of pages) {
    const html = read(page);
    for (const lang of legacy) {
      assert.equal(new RegExp(`href="[^"]*\\b${lang}\\.html"`).test(html), false, `${page} ne doit pas pointer vers ${lang}.html`);
    }
  }
});
