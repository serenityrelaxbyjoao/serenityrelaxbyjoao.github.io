const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');

const source = app.slice(app.indexOf('var CAMPAIGN_KEYS'), app.indexOf('function startAnalytics'));
const run = search => new Function('location', 'URLSearchParams', source + 'return campaignUrl();')(
  { origin: 'https://serenityrelaxbyjoao.ch', pathname: '/', search }, URLSearchParams);
const base = 'https://serenityrelaxbyjoao.ch/';

test('Analytics : les identifiants d’annonce et de campagne sont conservés', () => {
  assert.equal(run('?gclid=Cj0KCQ_ab-12&utm_source=google&utm_medium=cpc'), base + '?gclid=Cj0KCQ_ab-12&utm_source=google&utm_medium=cpc');
  assert.equal(run('?gbraid=0AAA&wbraid=CkQ&gad_source=1'), base + '?gbraid=0AAA&wbraid=CkQ&gad_source=1');
});

test('Analytics : tout autre paramètre et toute adresse e-mail sont retirés', () => {
  assert.equal(run('?email=a%40b.ch&nom=Test&bon=20260001&token=abc&session_id=cs_live_x'), base);
  assert.equal(run('?utm_source=a%40b.ch&gclid=ok'), base + '?gclid=ok');
  assert.equal(run(''), base);
});

test('Analytics : la configuration GA4 utilise cette adresse', () => {
  const start = app.slice(app.indexOf('function startAnalytics'), app.indexOf('loadAds();', app.indexOf('function startAnalytics')));
  assert.match(start, /page_location: campaignUrl\(\)/);
});
