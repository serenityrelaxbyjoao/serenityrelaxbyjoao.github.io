// Partage d'offre (offer-share.js) : aucun envoi automatique, liens vers la page dédiée de l'offre.
// Lancer : node --test tests/offer-share.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..', 'offer-share.js'), 'utf8');

class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.events = {}; this.attrs = {}; this.hidden = false; this.dataset = {}; }
  appendChild(x) { this.children.push(x); return x; }
  setAttribute(k, v) { this.attrs[k] = v; }
  removeAttribute(k) { delete this.attrs[k]; }
  addEventListener(k, v) { this.events[k] = v; }
  focus() {} select() {}
  get classList() { return { add() {} }; }
  set innerHTML(v) { this._html = v; }
  contains(x) { return x === this || this.children.some(c => c.contains && c.contains(x)); }
}

function setup(nav = {}, dataset = {}) {
  const host = new Element('div');
  Object.assign(host.dataset, dataset);
  const booking = new Element('a');
  const expired = new Element('p'); expired.hidden = true;
  const document = {
    documentElement: { lang: 'fr' },
    querySelectorAll: () => [host],
    createElement: t => new Element(t),
    createElementNS: (ns, t) => new Element(t),
    createTextNode: text => ({ textContent: text }),
    addEventListener() {},
    querySelector: () => booking,
    getElementById: () => expired
  };
  vm.runInNewContext(source, { document, navigator: nav, Date });
  const panel = host.children[1];
  const link = label => panel.children.find(x => x.attrs['aria-label'] === label);
  return { host, panel, link };
}

const OFFER = 'https://serenityrelaxbyjoao.ch/offres/black-friday-2026.html';

test('aucun partage ni copie automatique au chargement', () => {
  let calls = 0;
  setup({ share() { calls++; }, clipboard: { writeText() { calls++; } } }, { shareUrl: OFFER });
  assert.equal(calls, 0);
});

test('WhatsApp et Facebook partagent la page dédiée, pas l’accueil', () => {
  const x = setup({}, { shareUrl: OFFER, shareWa: 'Cyber Week : 90 min · 90 CHF' });
  const wa = new URL(x.link('WhatsApp').href);
  const fb = new URL(x.link('Facebook').href);
  assert.ok(wa.searchParams.get('text').includes(OFFER));
  assert.equal(fb.searchParams.get('u'), OFFER);
});

test('le panneau de partage est interactif et reste fermé par défaut', () => {
  const x = setup({}, { shareUrl: OFFER });
  assert.equal(x.panel.hidden, true);
});
