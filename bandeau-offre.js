/* Bannières d'offre : une seule source (offres.js, généré par scripts/commun.cjs), heure de Genève, changement automatique à minuit.
   - [data-promo-banner] : reçoit la bannière de l'offre en cours (cachée s'il n'y en a pas) ;
   - [data-offer-id="…"] : visible seulement tant que cette offre est en cours. */
(function () {
  'use strict';
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function current() {
    var d = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
    return (window.SR_OFFERS || []).filter(function (x) { return d >= x.du && d <= x.au; })[0] || null;
  }
  function banner(o) {
    var s = el('section', 'promo-banner promo-' + o.id);
    s.setAttribute('aria-label', o.titre);
    var f = el('div', 'pb-frame');
    f.appendChild(el('p', 'pb-kicker', o.kicker));
    var t = el('div', 'pb-title', o.ban); t.setAttribute('role', 'heading'); t.setAttribute('aria-level', '2'); f.appendChild(t);
    f.appendChild(el('p', 'pb-sub', o.sous));
    if (o.code) f.appendChild(el('p', 'pb-code', 'Code : ' + o.code));
    var a = el('a', 'pb-btn', o.cta); a.href = o.href; f.appendChild(a);
    f.appendChild(el('p', 'pb-fine', o.fine));
    s.appendChild(f);
    return s;
  }
  var shown = null;
  function run() {
    var o = current(), id = o ? o.id : '';
    if (id === shown) return;
    shown = id;
    Array.prototype.forEach.call(document.querySelectorAll('[data-promo-banner]'), function (h) {
      h.textContent = '';
      if (o) { h.appendChild(banner(o)); h.hidden = false; } else { h.hidden = true; }
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-offer-id]'), function (e) {
      e.hidden = e.getAttribute('data-offer-id') !== id;
    });
    document.dispatchEvent(new Event('promo-banner-change'));
  }
  run();
  setInterval(run, 60000);
})();
