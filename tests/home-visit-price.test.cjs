const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
test('domicile : tarif sur demande et non forfait fixe', () => {
  for (const file of ['faq.html', 'infos-pratiques.html', 'massages.html', 'massage-a-domicile.html', 'reservation/index.html', 'reservation.js']) {
    const content = read(file);
    assert.doesNotMatch(content, /supplément de 20 francs|\+20 CHF/);
    assert.match(content, /distance/i, file);
  }
  assert.match(read('reservation.js'), /Home visit \(price on request, depending on distance\)/);
  for (const file of ['reservation/index.html', 'reservation-v2/index.html']) {
    assert.match(read(file), /reservation\.js\?v=67/);
  }
});
