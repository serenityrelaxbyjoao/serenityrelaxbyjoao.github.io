const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const read = f => fs.readFileSync(require('node:path').join(__dirname, '..', f), 'utf8');
test('formulaire de contact : consentement, champ piège, aucune donnée de santé, adresse du cabinet', () => {
  const h = read('contact.html'), js = read('contact-form.js');
  assert.match(h, /name="consent" required/);
  assert.match(h, /class="cf-trap"/);
  assert.match(h, /data-to="contact@serenityrelaxbyjoao\.ch"/);
  assert.match(h, /ne pas indiquer d’informations de santé/);
  assert.doesNotMatch(h, /name="(sante|santé|symptom|douleur|maladie)/i);
  assert.match(js, /d\.get\('site'\)/);
  assert.doesNotMatch(js, /localStorage|sessionStorage|document\.cookie/);
});
