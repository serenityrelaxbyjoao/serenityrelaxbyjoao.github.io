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
