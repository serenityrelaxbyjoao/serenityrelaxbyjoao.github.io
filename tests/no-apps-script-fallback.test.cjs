// Régression : la réservation passe uniquement par Firebase. Si le transport ne se charge pas,
// le client voit une erreur avec WhatsApp ; aucune demande ne part vers l'ancien moteur Apps Script.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const pages = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.name.startsWith('.') || f.name === 'node_modules' || f.name === 'tests') continue;
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p); else if (/\.(html|js)$/.test(f.name)) pages.push(path.relative(root, p));
  }
})(root);

test("aucune page ni script public ne contient l'URL d'exécution Apps Script", () => {
  for (const file of pages) assert.equal(/script\.google\.com\/macros/.test(read(file)), false, file);
});

test('pages de réservation : transport Firebase chargé avant reservation.js, sans formulaire de repli', () => {
  for (const page of ['reservation/index.html', 'reservation-v2/index.html']) {
    const html = read(page);
    const transport = html.indexOf('firebase-transport.js');
    assert.ok(transport > 0 && transport < html.indexOf('reservation.js'), page);
    assert.equal(html.includes('id="transportForm"'), false, page);
  }
});

test('transport absent : callApi échoue au lieu de basculer vers un autre moteur', async () => {
  const el = () => ({ parentNode: { querySelector: () => null }, querySelector: () => null, querySelectorAll: () => [], classList: { add() {}, remove() {}, toggle() {} }, dataset: {}, value: '', hidden: false, innerHTML: '', textContent: '', style: {}, appendChild() {}, setAttribute() {}, getAttribute() {}, addEventListener() {} });
  const nodes = {};
  const submitted = [];
  const context = {
    window: {}, self: {}, location: { search: '?lang=fr', hostname: 'serenityrelaxbyjoao.ch' }, URLSearchParams,
    document: { documentElement: {}, querySelectorAll: () => [], querySelector: () => null, createElement: el, addEventListener() {} },
    fetch: async url => { submitted.push(url); throw new Error('réseau interdit dans ce test'); },
    setTimeout, clearTimeout, console, Promise, Date, Math, JSON, Object,
  };
  context.document.getElementById = id => (nodes[id] ||= Object.assign(el(), id === 'transportForm' ? { submit: () => submitted.push('apps-script') } : {}));
  vm.runInNewContext(read('reservation.js'), context);
  await new Promise(r => setTimeout(r, 20));
  assert.equal(nodes.directFallback, undefined, 'plus aucun lien « formulaire direct »');
  assert.equal(nodes.transportForm, undefined, 'plus aucun formulaire de repli');
  assert.deepEqual(submitted, [], 'aucune requête envoyée');
  assert.match(nodes.msg.textContent, /WhatsApp/);
});

test("aucun lien vers l'ancien questionnaire Google Forms ni code Apps Script publié", () => {
  for (const file of pages) assert.equal(/forms\.gle\/|docs\.google\.com\/forms/.test(read(file)), false, file);
  assert.equal(fs.existsSync(path.join(root, 'apps-script-native-api.gs')), false);
});

test('anciens et nouveaux liens bon : saisie conservée en mémoire et adresse nettoyée', async () => {
  const source = read('reservation.js');
  const start = source.indexOf('  var params =');
  const end = source.indexOf('  var lang =', start);
  assert.ok(start >= 0 && end > start);
  for (const [search, hash] of [
    ['?lang=en&bon=20260123&service=test', ''],
    ['?lang=en&service=test', '#bon=20260123'],
  ]) {
    let next;
    const context = {
      URLSearchParams,
      location: { pathname: '/reservation/', search, hash },
      history: { state: null, replaceState: (_state, _title, url) => { next = url; } },
    };
    vm.runInNewContext(source.slice(start, end), context);
    assert.equal(context.voucherFromLink, '20260123');
    assert.equal(next, '/reservation/?lang=en&service=test');
  }
  assert.doesNotMatch(source, /checkGiftVoucherForBooking/);
});

test('le succès de réservation ne confirme pas un envoi SMTP non vérifié', () => {
  const source = read('reservation.js');
  assert.match(source, /confirmation par e-mail peut prendre quelques minutes/);
  assert.match(source, /confirmation email may take a few minutes/);
  assert.doesNotMatch(source, /confirmation vous a été envoyé|confirmation email has been sent/i);
  assert.doesNotMatch(read('reservation/index.html'), /confirmation vous a été envoyé/i);
});
