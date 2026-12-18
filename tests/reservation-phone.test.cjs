// node --test tests/  \u2014 normalisation du téléphone du formulaire de réservation (reservation-phone.js).
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../reservation-phone.js');

const ok = (dial, raw, e164) => {
  const r = P.normalize(dial, raw);
  assert.equal(r.ok, true, `${dial} | ${JSON.stringify(raw)} → ${JSON.stringify(r)}`);
  assert.equal(r.e164, e164, `${dial} | ${JSON.stringify(raw)}`);
  assert.equal(r.dial + r.national, e164);
  // Ce que le serveur actuel (bookingInput.ts → phoneE164) exige : indicatif seul, numéro en chiffres sans indicatif.
  assert.match(r.dial, /^\+\d{1,4}$/);
  assert.match(r.national, /^\d+$/);
};
const ko = (dial, raw, reason) => {
  const r = P.normalize(dial, raw);
  assert.equal(r.ok, false, `${dial} | ${JSON.stringify(raw)} devrait être refusé`);
  assert.equal(r.reason, reason, `${dial} | ${JSON.stringify(raw)}`);
};

test('Suisse : national, international, 0041, (0), indicatif sans +, séparateurs', () => {
  const ch = '+41791234567';
  for (const raw of ['079 123 45 67', '0791234567', '79 123 45 67', '791234567', '+41 79 123 45 67', '+41791234567',
    '0041 79 123 45 67', '0041791234567', '+41 (0)79 123 45 67', '+41 079 123 45 67', '41 79 123 45 67', '41791234567',
    '079-123-45-67', '079.123.45.67', '(079) 123 45 67', '+41-79-123-45-67', ' 079 123 45 67 ']) ok('+41', raw, ch);
  ok('+41', '022 345 67 89', '+41223456789'); // fixe Genève
  ok('+41', '+41 22 345 67 89', '+41223456789');
});

test('France, Portugal, Espagne', () => {
  for (const raw of ['06 12 34 56 78', '0612345678', '+33 6 12 34 56 78', '+33612345678', '0033 6 12 34 56 78', '+33 (0)6 12 34 56 78', '33 6 12 34 56 78'])
    ok('+33', raw, '+33612345678');
  ok('+33', '04 50 12 34 56', '+33450123456'); // fixe Haute-Savoie
  for (const raw of ['912 345 678', '912345678', '+351 912 345 678', '00351 912 345 678', '351 912 345 678'])
    ok('+351', raw, '+351912345678');
  ok('+351', '21 123 4567', '+351211234567'); // fixe Lisbonne
  ok('+34', '612 34 56 78', '+34612345678');
  ok('+34', '+34 612 34 56 78', '+34612345678');
});

test('autres pays', () => {
  ok('+39', '333 123 4567', '+393331234567');
  ok('+39', '06 1234 5678', '+390612345678'); // Rome : le 0 reste
  ok('+39', '+39 06 1234 5678', '+390612345678');
  ok('+49', '0151 23456789', '+4915123456789');
  ok('+49', '+49 151 23456789', '+4915123456789');
  ok('+44', '07700 900123', '+447700900123');
  ok('+44', '+44 7700 900123', '+447700900123');
  ok('+1', '(555) 123-4567', '+15551234567');
  ok('+1', '+1 555 123 4567', '+15551234567');
  ok('+1', '1 555 123 4567', '+15551234567');
  ok('+55', '(11) 91234-5678', '+5511912345678');
  ok('+55', '+55 11 91234-5678', '+5511912345678');
  ok('+32', '0470 12 34 56', '+32470123456');
  ok('+352', '621 123 456', '+352621123456');
  ok('other', '+971 50 123 4567', '+971501234567');
  ok('+971', '050 123 4567', '+971501234567');
  ok('971', '50 123 4567', '+971501234567');
  ok('00971', '50 123 4567', '+971501234567');
  ok('+41', '+7 912 345 67 89', '+79123456789');
  ok('+41', '+86 138 0013 8000', '+8613800138000');
});

test("l'indicatif écrit dans le numéro prime sur la liste (remplissage automatique)", () => {
  ok('+41', '+33 6 12 34 56 78', '+33612345678');
  ok('+41', '+351 912 345 678', '+351912345678');
  ok('+33', '+41 79 123 45 67', '+41791234567');
  ok('+41', '0033612345678', '+33612345678');
  assert.equal(P.normalize('+41', '+33 6 12 34 56 78').dial, '+33');
});

test('remplissage automatique iPhone / Android : espaces insécables, marques de sens, tirets typographiques', () => {
  ok('+41', '+41\u00A079\u00A0123\u00A045\u00A067', '+41791234567');      // espace insécable
  ok('+41', '+41\u202F79\u202F123\u202F45\u202F67', '+41791234567');      // espace fine insécable (iOS)
  ok('+41', '\u202A+41 79 123 45 67\u202C', '+41791234567');             // copie depuis Contacts (iOS)
  ok('+41', '\u200E+41 79 123 45 67', '+41791234567');                    // marque gauche-à-droite
  ok('+41', '\uFEFF079 123 45 67', '+41791234567');
  ok('+33', '06\u201112\u201134\u201156\u201178', '+33612345678');        // trait d'union insécable
  ok('+41', '\uFF0B41 79 123 45 67', '+41791234567');                     // + pleine chasse
  ok('+41', '+41\t79 123 45 67', '+41791234567');
});

test("jamais d'indicatif en double", () => {
  // Indicatif tapé deux fois (cas réel sur iPhone : +41 rempli automatiquement, puis +41 ou 41 retapé).
  for (const raw of ['+41 41 79 123 45 67', '41 41 79 123 45 67', '+41+41 79 123 45 67', '+41 +41 79 123 45 67',
    '+41 0041 79 123 45 67', '0041 41 79 123 45 67', '0041 +41 79 123 45 67', '0041 0041 79 123 45 67', '+41 41 079 123 45 67'])
    ok('+41', raw, '+41791234567');
  ok('+33', '+33 33 6 12 34 56 78', '+33612345678');
  ok('+33', '+33 +33 6 12 34 56 78', '+33612345678');
  ok('+41', '+351 351 912 345 678', '+351912345678');
  ok('+39', '+39 +39 333 123 4567', '+393331234567');
  ok('+41', '+41 41 123 45 67', '+41411234567'); // Lucerne : 41 fait partie du numéro, pas retiré
  ok('+39', '+39 39 333 123 4567', '+39393331234567'); // Italie : longueur variable, rien n'est deviné
  ko('+41', '+41 +33 6 12 34 56 78', 'twice');
  ok('+41', '+41 41 41 41 79 123 45 67', '+41791234567');
  // « 41 » au début d'un vrai numéro suisse n'est pas retiré (pas de numéro 041… raccourci).
  ok('+41', '041 123 45 67', '+41411234567'); // fixe Lucerne
  ok('+33', '03 33 12 34 56', '+33333123456');  // fixe commençant par 33
  ok('+39', '339 123 4567', '+393391234567');   // portable italien commençant par 39
  ok('+1', '(212) 555-0100', '+12125550100');
});

test('refus avec motif', () => {
  ko('+41', '', 'empty');
  ko('+41', '   ', 'empty');
  ko('+41', 'abc', 'chars');
  ko('+41', '079 123 45 6x', 'chars');
  ko('+41', '079+1234567', 'chars');
  ko('+41', '079 123 45', 'length');
  ko('+41', '079 123 45 678', 'length');
  ko('+41', '+41 79 123', 'length');
  ko('+33', '06 12 34 56', 'length');
  ko('+351', '912 345 67', 'length');
  ko('+41', '000 000 00 00', 'country'); // « 00 » au début = préfixe international
  ko('+49', '+49 000 0000', 'length');
  ko('+41', '+999 12345678', 'country');
  ko('other', '12345678', 'dial');
  ko('+12345', '12345678', 'dial');
  ko('+49', '+49 1234567890123456', 'length');
});

test('messages clairs, en français et en anglais', () => {
  const ch = P.normalize('+41', '079 123 45');
  assert.match(P.message(ch, 'fr'), /suisse.*9 chiffres après \+41.*079 123 45 67/);
  assert.match(P.message(ch, 'en'), /Swiss.*9 digits after \+41/);
  assert.match(P.message(P.normalize('+33', '06 12'), 'fr'), /français/);
  assert.match(P.message(P.normalize('+351', '912'), 'fr'), /portugais/);
  assert.match(P.message(P.normalize('+49', '12'), 'fr'), /Vérifiez l’indicatif et le numéro/);
  assert.match(P.message(P.normalize('+41', ''), 'fr'), /Indiquez votre numéro/);
  assert.match(P.message(P.normalize('+41', '+999 1'), 'en'), /country code/);
  assert.match(P.message(P.normalize('+41', '+41 +33 6 12 34 56 78'), 'fr'), /deux indicatifs différents \(\+41 et \+33\)/);
  for (const lang of ['fr', 'en']) for (const raw of ['', 'x', '1', '+999 1']) assert.ok(P.message(P.normalize('+41', raw), lang).length > 10);
});
