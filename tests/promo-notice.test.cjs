// #135 : un code promotionnel non applicable ne bloque jamais la réservation ; la page explique pourquoi (FR / EN).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const src = fs.readFileSync(path.join(__dirname, '..', 'reservation.js'), 'utf8');
const block = src.slice(src.indexOf('var PROMO_NOTICE'), src.indexOf('function renderSummary'));
const sandbox = {};
// eslint-disable-next-line no-new-func
new Function('ctx', `var lang = ctx.lang; function esc(s){ return String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'); }\n${block}\nctx.html = promoNoticeHtml; ctx.table = PROMO_NOTICE;`)(sandbox);

test('chaque motif du serveur a un texte en français et en anglais', () => {
  for (const reason of ['offer-min-duration', 'offer-ended', 'offer-not-started', 'offer-first-session-only', 'promo-voucher']) {
    assert.ok(sandbox.table.fr[reason], `fr ${reason}`);
    assert.ok(sandbox.table.en[reason], `en ${reason}`);
  }
});

test('le message indique la réservation au tarif habituel et échappe le code', () => {
  const html = sandbox.html({ code: 'NOEL30<b>', reason: 'offer-min-duration' });
  assert.match(html, /NOEL30&#60;b&#62; s’applique dès 60 minutes : réservation au tarif habituel\./);
  assert.equal(sandbox.html(undefined), '');
});

test('résumé et confirmation affichent le motif ; cache du script renouvelé', () => {
  assert.match(src, /promoNoticeHtml\(state\.quote\.promoNotice\)/);
  assert.match(src, /promoNoticeHtml\(r\.promoNotice\)/);
  for (const page of ['reservation/index.html', 'reservation-v2/index.html']) {
    assert.match(fs.readFileSync(path.join(__dirname, '..', page), 'utf8'), /reservation\.js\?v=(2[3-9]|[3-9]\d)/);
  }
});

test('offres : pour tous les patients, non cumulables, jamais bloquantes', () => {
  const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const c = read('conditions-reservation.html');
  assert.doesNotMatch(c, /une seule fois par patient/);
  assert.match(c, /ne se cumulent pas/);
  assert.match(c, /Si un code ne s’applique pas, vous pouvez réserver au tarif habituel/);
  // Les conditions d'une campagne sont affichées avec l'offre, jamais dans les documents permanents.
  assert.match(read('reservation-ui.js'), /Pour tous les patients, non cumulable/);
  for (const f of ['conditions.html', 'conditions-reservation.html', 'conditions-bons-cadeaux.html', 'en/terms.html', 'en/booking-terms.html', 'en/gift-vouchers/terms.html']) {
    assert.doesNotMatch(read(f), /NOEL30|GOOGLE30|Cyber|Black Friday/i);
  }
});
