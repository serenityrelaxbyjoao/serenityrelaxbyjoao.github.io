const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

async function urlFor(host) {
  const calls = [];
  const context = { window: {}, location: { hostname: host }, AbortSignal, fetch: async url => { calls.push(url); return { json: async () => ({}) }; } };
  vm.runInNewContext(fs.readFileSync('reservation-v2/firebase-transport.js', 'utf8'), context);
  await context.window.serenityBookingV2.call('availability', {});
  return calls[0];
}

test('booking API depends on the host, and unknown hosts are refused', async () => {
  assert.equal(await urlFor('localhost'), 'http://127.0.0.1:5001/demo-serenity-bookings/europe-west6/getAvailability');
  assert.equal(await urlFor('serenityrelaxbyjoao.ch'), 'https://europe-west6-serenity-relax-gestion.cloudfunctions.net/getAvailability');
  await assert.rejects(urlFor('example.com'));
  await assert.rejects(urlFor('serenityrelaxbyjoao.ch.example.com'));
});

test('older browsers without AbortSignal.timeout still reach the API; GitHub Pages is refused', async () => {
  const calls = [];
  const OldSignal = function () {};
  const context = { window: {}, location: { hostname: 'serenityrelaxbyjoao.ch' }, AbortSignal: OldSignal, AbortController,
    setTimeout: () => 0, fetch: async (url, options) => { calls.push([url, options]); return { json: async () => ({}) }; } };
  vm.runInNewContext(fs.readFileSync('reservation-v2/firebase-transport.js', 'utf8'), context);
  await context.window.serenityBookingV2.call('availability', {});
  assert.ok(calls[0][1].signal, 'signal de repli présent');
  await assert.rejects(context.window.serenityBookingV2.call('constructor', {}));
  const pages = { window: {}, location: { hostname: 'serenityrelaxbyjoao.github.io' }, AbortSignal, fetch: async () => { throw new Error('appel réseau interdit'); } };
  vm.runInNewContext(fs.readFileSync('reservation-v2/firebase-transport.js', 'utf8'), pages);
  await assert.rejects(pages.window.serenityBookingV2.call('book', {}), /unavailable/);
});

test('gift page loads libphonenumber from the site itself, not a CDN', () => {
  const html = fs.readFileSync('bons-cadeaux/index.html', 'utf8');
  assert.ok(!/cdn\.jsdelivr\.net/.test(html));
  assert.ok(/vendor\/libphonenumber-js\.min\.js/.test(html));
  assert.ok(fs.existsSync('vendor/libphonenumber-js.min.js'));
});
