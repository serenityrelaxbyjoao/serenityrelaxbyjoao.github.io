const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

// Règle de João du 7.12.2026 : rien de financier pour le bénéficiaire d'un bon cadeau sur la page de réservation.
const source = fs.readFileSync('reservation.js', 'utf8');

test('textes du bon cadeau : aucune mention de paiement, de prix ni de « à payer »', () => {
  const block = source.slice(source.indexOf('var GV={'), source.indexOf('var gv=GV'));
  assert.ok(block.length > 100);
  assert.doesNotMatch(block, /pay[ée]|paid|payer|payable|CHF|prix|price/i);
  assert.match(block, /séance associée à un bon cadeau/);
  assert.match(block, /session linked to a gift voucher/);
});

test('résumé et confirmation finale avec bon : libellé neutre, jamais l’état de paiement', () => {
  const fn = source.slice(source.indexOf('function voucherPaymentLabel'), source.indexOf('function validateFirebaseVoucher'));
  assert.doesNotMatch(fn, /paid|voucherMessages/);
  assert.match(fn, /gv\.linked/);
  // Avec un bon, le prix n'est jamais affiché à la place du libellé (résumé, liste des durées, page finale).
  for (const marker of ["(state.voucher?esc(voucherPaymentLabel()):esc(state.quote.price)+' CHF')", "(state.voucher?esc(voucherPaymentLabel()):esc(r.price||state.quote.price)+' CHF')", "(state.voucher?voucherPaymentLabel():o.price+' CHF')"]) {
    assert.ok(source.includes(marker), marker);
  }
});
