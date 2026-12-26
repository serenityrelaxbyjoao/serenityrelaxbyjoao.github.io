/* Bannières d'offre : une seule source (offres.js, généré par scripts/commun.cjs), heure de Genève, changement automatique à minuit.
   - [data-promo-banner] : reçoit la bannière de l'offre en cours (cachée s'il n'y en a pas) ;
   - [data-offer-id="…"] : visible seulement tant que cette offre est en cours. */
(function () {
  'use strict';
  // Provenance Google (gclid, utm_source=google, ?code=GOOGLE30 ou page de référence Google) : mémorisée pour la session, envoyée à la réservation (information de campagne uniquement ; le code ne dépend plus de la provenance).
  try {
    var qs = new URLSearchParams(location.search);
    var refHost = ((document.referrer || '').split('/')[2] || '');
    if (/(^|\.)google\./i.test(refHost) || qs.has('gclid') || /^google/i.test(qs.get('utm_source') || '') || /^google30$/i.test(qs.get('code') || '')) sessionStorage.setItem('sr-origin', 'google');
  } catch (e) {}
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function current() {
    var d = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
    return (window.SR_OFFERS || []).filter(function (x) { return d >= x.du && d <= x.au; })[0] || null;
  }
  function banner(o) {
    var s = el('section', 'promo-banner promo-' + o.id);
    s.setAttribute('aria-label', o.titre);
    var f = el('div', 'pb-frame');
    var lg = el('img', 'pb-logo'); lg.src = '/bons-cadeaux/artwork/serenity-logo-gold.png'; lg.alt = 'Serenity & Relax by João'; lg.width = 960; lg.height = 720; lg.decoding = 'async'; f.appendChild(lg);
    f.appendChild(el('p', 'pb-kicker', o.kicker));
    var t = el('div', 'pb-title', o.ban); t.setAttribute('role', 'heading'); t.setAttribute('aria-level', '2'); f.appendChild(t);
    f.appendChild(el('p', 'pb-sub', o.sous));
    if (o.code) f.appendChild(el('p', 'pb-code', 'Code promo : ' + o.code));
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
    // Synchroniser aussi la barre du haut lorsqu'une page reste ouverte au changement d'offre.
    var bar = document.getElementById('offerBar');
    if (bar) {
      bar.hidden = !o;
      if (o) {
        var title = document.getElementById('offerTitle'), long = document.getElementById('offerText'),
            short = document.getElementById('offerShort'), link = document.getElementById('offerLink');
        if (title) title.textContent = o.titre;
        if (long) long.textContent = o.texte;
        if (short) short.textContent = o.court;
        if (link) { link.textContent = o.cta; link.href = o.href; }
      }
    }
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
