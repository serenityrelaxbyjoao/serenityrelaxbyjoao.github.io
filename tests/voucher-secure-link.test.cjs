// Bons cadeaux (F-01 / F-03 / X-01) : lien personnel #bon=NUMÉRO-CODE, code jamais exposé, ancienne vérification retirée.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const KEY = '7K2QMXPA9HDT4RWN3B8CVY6JZF';
const NUMBER = '19990101'; // numéro fictif

function headScript(page) {
  const html = read(page);
  const match = /<script>(\/\* Lien personnel du bon[\s\S]*?)<\/script>/.exec(html);
  assert.ok(match, page + ' : script d’en-tête absent');
  assert.ok(html.indexOf(match[0]) < html.indexOf('<script src'), page + ' : le script d’en-tête doit précéder tout autre script');
  return match[1];
}

function runHead(page, hash) {
  const replaced = [];
  const window = {};
  vm.runInNewContext(headScript(page), {
    window, location: { hash, pathname: '/reservation/', search: '?lang=fr' },
    history: { replaceState: (_s, _t, url) => replaced.push(url) }, Object,
  });
  return { link: window.__srVoucherLink, replaced, enumerable: Object.keys(window) };
}

for (const page of ['reservation/index.html', 'reservation-v2/index.html']) {
  test(page + ' : le lien personnel est lu puis retiré de la barre d’adresse', () => {
    const { link, replaced, enumerable } = runHead(page, `#bon=${NUMBER}-${KEY}`);
    assert.deepEqual({ ...link }, { number: NUMBER, key: KEY });
    assert.deepEqual(replaced, ['/reservation/?lang=fr'], 'URL sans fragment');
    assert.deepEqual(enumerable, [], 'valeur non énumérable sur window');
  });
  test(page + ' : fragment mal formé retiré, rien n’est gardé', () => {
    const { link, replaced } = runHead(page, '#bon=123');
    assert.equal(link, undefined);
    assert.deepEqual(replaced, ['/reservation/?lang=fr']);
  });
  test(page + ' : sans lien de bon, l’adresse n’est pas modifiée', () => {
    assert.deepEqual(runHead(page, '#etape-2').replaced, []);
  });
  test(page + ' : champ « Code de réservation » sans mémorisation par le navigateur', () => {
    assert.match(read(page), /<input id="giftKey"[^>]*autocomplete="off"/);
  });
}

test('X-01 : plus aucune page ni script ne vérifie un bon par l’ancienne fonction', () => {
  for (const file of ['reservation.js', 'reservation/index.html', 'reservation-v2/index.html', 'reservation-v2/firebase-transport.js']) {
    assert.equal(/checkGiftVoucherForBooking/.test(read(file)), false, file);
  }
});

function harness({ link, voucherReply, search = '?lang=fr' }) {
  const el = () => ({ parentNode: { querySelector: () => null, insertBefore() {} }, nextSibling: null, querySelector: () => null, querySelectorAll: () => [], classList: { add() {}, remove() {}, toggle() {} }, dataset: {}, value: '', hidden: true, disabled: false, innerHTML: '', textContent: '', style: {}, appendChild() {}, setAttribute() {}, removeAttribute() {}, getAttribute() {}, listeners: {}, addEventListener(type, fn) { this.listeners[type] = fn; }, dispatchEvent() {} });
  const nodes = {};
  const calls = [];
  const services = [{ id: 'therapeutique', name: 'Massage thérapeutique', options: [{ minutes: 60, price: 120 }, { minutes: 90, price: 160 }] }];
  const window = {
    addEventListener() {},
    serenityBookingV2: {
      translations: { fr: {}, en: {} }, voucherMessages: { fr: ['À payer au cabinet', '', '', ''], en: ['', '', '', ''] }, voucherExclusive: { fr: '', en: '' },
      call: async (action, payload) => {
        calls.push({ action, payload: JSON.parse(JSON.stringify(payload || {})) });
        if (action === 'config') return { ok: true, onlineBookingEnabled: true, services, today: '2026-12-07', lastDate: '2027-03-01' };
        if (action === 'voucher') return voucherReply;
        if (action === 'availability') return { ok: true, slots: [], smart: [], quote: { service: 'Massage', totalMinutes: 60, price: 120 } };
        return { ok: false };
      },
    },
  };
  if (link) Object.defineProperty(window, '__srVoucherLink', { value: link, configurable: true });
  const context = {
    window, self: {}, location: { search, hostname: 'serenityrelaxbyjoao.ch', hash: '' }, URLSearchParams,
    document: { documentElement: {}, querySelectorAll: () => [], querySelector: () => null, createElement: el, addEventListener() {}, hidden: false },
    fetch: async () => { throw new Error('aucun appel direct'); }, Event: class { constructor(type) { this.type = type; } },
    setTimeout, clearTimeout, setInterval: () => 0, console, Promise, Date, Math, JSON, Object, crypto: { randomUUID: () => '00000000-0000-0000-0000-000000000000' },
  };
  context.document.getElementById = id => (nodes[id] ||= el());
  vm.runInNewContext(read('reservation.js'), context);
  return { nodes, calls, window };
}
const settle = () => new Promise(r => setTimeout(r, 60));

test('lien personnel : le code part vers la vérification du bon, jamais vers la disponibilité, et quitte window', async () => {
  const { calls, window } = harness({ link: { number: NUMBER, key: KEY.toLowerCase() }, voucherReply: { ok: true, durationMinutes: 60, paid: true, verified: true } });
  await settle();
  assert.equal(Object.hasOwn(window, '__srVoucherLink'), false, 'clé retirée de window');
  const voucher = calls.find(c => c.action === 'voucher');
  assert.deepEqual(voucher.payload, { number: NUMBER, date: '', key: KEY });
  for (const c of calls.filter(c => c.action !== 'voucher')) assert.equal(JSON.stringify(c.payload).includes(KEY), false, c.action);
});

test('numéro seul (ancien lien ?bon=) : demande « à confirmer » annoncée clairement, champ du code proposé, aucun code envoyé', async () => {
  const { nodes, calls } = harness({ link: null, search: '?lang=fr&bon=' + NUMBER, voucherReply: { ok: true, review: true } });
  await settle();
  const voucher = calls.find(c => c.action === 'voucher');
  assert.deepEqual(voucher.payload, { number: NUMBER, date: '' });
  assert.match(nodes.giftMsg.textContent, /confirmée par le cabinet/);
  assert.equal(nodes.giftKeyBlock.hidden, false, 'champ « Code de réservation » visible');
});

test('code saisi à la main : normalisé (minuscules, tirets) puis envoyé à la seule vérification du bon', async () => {
  const { nodes, calls } = harness({ link: null, search: '?lang=fr&bon=' + NUMBER, voucherReply: { ok: true, review: true } });
  await settle();
  nodes.giftKey.value = '7k2qm-xpa9h-dt4rw-n3b8c-vy6jzf';
  nodes.giftKey.listeners.input();
  await new Promise(r => setTimeout(r, 400));
  const keyed = calls.filter(c => c.action === 'voucher').pop();
  assert.equal(keyed.payload.key, KEY);
  for (const c of calls.filter(c => c.action !== 'voucher')) assert.equal(JSON.stringify(c.payload).includes(KEY), false, c.action);
});

test('bon de Noël : la disponibilité de 2027 reçoit les minutes offertes et garde la clé privée', async () => {
  const { nodes, calls } = harness({
    link: { number: NUMBER, key: KEY },
    voucherReply: { ok: true, durationMinutes: 60, bonusMinutes: 30, serviceId: 'therapeutique', verified: true },
  });
  await settle();
  nodes.date.value = '2027-02-15';
  nodes.date.onchange();
  await settle();
  const availability = calls.filter(call => call.action === 'availability').pop()?.payload;
  assert.equal(availability.date, '2027-02-15');
  assert.equal(availability.minutes, 60);
  assert.equal(availability.voucherBonusMinutes, 30);
  assert.equal(Object.hasOwn(availability, 'giftVoucherKey'), false);
  assert.equal(JSON.stringify(availability).includes(KEY), false);
});
