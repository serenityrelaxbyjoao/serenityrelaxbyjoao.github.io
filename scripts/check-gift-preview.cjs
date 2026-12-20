const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const form = read('bons-cadeaux/index.html');
const script = read('bons-cadeaux/bons-cadeaux.js');
const config = read('bons-cadeaux/test-config.js');
for (const rel of ['conditions-bons-cadeaux.html', 'confidentialite-bons-cadeaux.html', 'bons-cadeaux/confirmation/index.html']) {
  assert.ok(fs.existsSync(path.join(root, rel)), rel + ' must exist');
}
assert.ok(form.includes('id="acceptTerms"') && form.includes('required'), 'CGV acceptance must be required');
assert.ok(form.includes('conditions-bons-cadeaux.html'), 'CGV link missing');
assert.ok(form.includes('/conditions.html'), 'General terms and data protection link missing');
assert.ok(form.includes('./test-config.js'), 'Test config script missing');
assert.ok(form.includes('id="emailCode"'), 'Email verification control missing');
assert.ok(config.includes('enabled: false') ||
  (config.includes("mode: 'live'") && config.includes("projectId: 'serenity-relax-gestion'")),
  'Payments must stay disabled, or be bound explicitly to the production project');
assert.ok(!/sk_|rk_|whsec_/.test(config), 'No secret in the public configuration');
assert.ok(script.includes('verifiedEmail !=='), 'Checkout must reject unverified email');
assert.ok(script.includes('checkout.stripe.com'), 'Only verified Stripe Checkout redirect should be accepted');
assert.ok(script.includes('getGiftCatalogTest'), 'Server-side catalog connection missing');
const cgv = read('conditions-bons-cadeaux.html');
const privacy = read('conditions.html');
assert.ok(cgv.includes('douze mois'), 'Yearly advisory recommendation missing');
assert.ok(cgv.includes('/conditions.html#bons'), 'CGV must link to the data protection text');
assert.ok(privacy.includes('Stripe') && privacy.includes('Firestore'), 'Privacy information incomplete');
for (const page of ['bons-cadeaux/index.html', 'en/gift-vouchers/index.html']) {
  const radios = read(page).match(/<input type="radio" name="newsletterChoice"[^>]*>/g) || [];
  assert.equal(radios.length, 2, page + ': newsletter answer yes/no');
  assert.ok(radios.every(r => r.includes('required') && !r.includes('checked')), page + ': mandatory answer, nothing preselected');
}
assert.ok(!cgv.includes('TVA comprise'), 'No tax claim should be introduced');
console.log('Gift checkout preview structure and safety gates OK');
