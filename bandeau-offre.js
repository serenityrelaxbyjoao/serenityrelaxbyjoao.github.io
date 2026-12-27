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
    var welcome = o.id === 'welcome-2027';
    var s = el('section', 'promo-banner promo-' + o.id + ' pb-creative');
    s.setAttribute('aria-label', o.titre);
    var f = el('div', 'pb-frame');
    var photo = el('img', 'pb-photo');
    photo.src = '/assets/campagnes/' + (welcome ? 'welcome-2027' : 'fin-annee-2026') + '.webp';
    photo.alt = ''; photo.width = 1600; photo.height = 640; photo.decoding = 'async';
    f.appendChild(photo);
    if (welcome) {
      var brand = el('div', 'pb-brand');
      var lg = el('img', 'pb-logo'); lg.src = '/bons-cadeaux/artwork/serenity-logo-gold.png'; lg.alt = 'Serenity & Relax by João'; lg.width = 960; lg.height = 720; lg.decoding = 'async'; brand.appendChild(lg); f.appendChild(brand);
    }
    var copy = el('div', 'pb-copy');
    copy.appendChild(el('p', 'pb-kicker', welcome ? 'WELCOME 2027 · PREMIÈRE SÉANCE' : 'OFFRE DE FIN D’ANNÉE · GENÈVE'));
    var t = el('div', 'pb-title', welcome ? 'Cette année,' : '30 minutes'); t.setAttribute('role', 'heading'); t.setAttribute('aria-level', '2');
    t.appendChild(el('em', 'pb-em', welcome ? 'pensez à vous.' : 'offertes.')); copy.appendChild(t);
    if (welcome) copy.appendChild(el('p', 'pb-benefit', '30 minutes offertes'));
    copy.appendChild(el('p', 'pb-sub', welcome ? 'Pour votre première séance de 60 min ou plus.' : 'Offrez un vrai moment de détente. Pour tout bon cadeau standard de 60 minutes ou plus.'));
    if (o.code) {
      var code = el('p', 'pb-code', 'Code promo à saisir : '); code.appendChild(el('strong', '', o.code)); copy.appendChild(code);
    }
    var a = el('a', 'pb-btn', welcome ? 'Réserver mon massage' : o.cta); a.href = o.href; copy.appendChild(a);
    copy.appendChild(el('p', 'pb-fine', welcome ? 'Du 1er janvier au 1er mars 2027 inclus · Offre non cumulable' : 'Jusqu’au 31 décembre 2026 inclus · Offre non cumulable'));
    var details = el('details', 'pb-conditions'); details.appendChild(el('summary', '', 'Conditions de l’offre')); details.appendChild(el('p', '', o.fine)); copy.appendChild(details);
    f.appendChild(copy); s.appendChild(f);
    return s;
  }
  var shown = null;
  function run() {
    var o = current(), id = o ? o.id : '';
    // Déjà à jour et aucune nouvelle zone apparue pendant la lecture de la page : rien à faire.
    var hosts = Array.prototype.filter.call(document.querySelectorAll('[data-promo-banner]'), function (h) { return h.srPromo !== id; });
    if (id === shown && !hosts.length) return;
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
    hosts.forEach(function (h) {
      h.srPromo = id; h.textContent = '';
      if (o) { h.appendChild(banner(o)); h.hidden = false; } else { h.hidden = true; }
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-offer-id]'), function (e) {
      e.hidden = e.getAttribute('data-offer-id') !== id;
    });
    document.dispatchEvent(new Event('promo-banner-change'));
  }
  // Appelé dans la page juste après chaque zone de bannière, pour l'afficher sans décaler le contenu.
  window.srPromo = run;
  run();
  if (document.addEventListener) document.addEventListener('DOMContentLoaded', function () { shown = null; run(); });
  // Synchronisation à la minute civile (dont minuit à Genève) et au retour sur l’onglet.
  if (typeof setTimeout === 'function') {
    function tick() { run(); setTimeout(tick, 60000 - Date.now() % 60000 + 20); }
    setTimeout(tick, 60000 - Date.now() % 60000 + 20);
  } else { setInterval(run, 60000); }
  if (document.addEventListener) document.addEventListener('visibilitychange', run);
  if (window.addEventListener) window.addEventListener('focus', run);
})();
