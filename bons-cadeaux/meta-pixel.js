/* Mesure Meta (Pixel) pour la vente de bons cadeaux. Inactive tant que PIXEL_ID est vide.
   - Aucun chargement de Meta, aucun cookie, aucune requête vers Meta sans accord pour la publicité (avis unique du site : consent.js).
   - Seuls PageView, InitiateCheckout (sans valeur) et Purchase (identifiant de commande opaque + montant en CHF) sont envoyés.
   - Aucun nom, e-mail, téléphone ni texte saisi n'est transmis. Purchase n'est envoyé que si le serveur confirme le paiement. */
(function () {
  'use strict';
  var PIXEL_ID = '4647738065537096';   // identifiant du Pixel (10 à 20 chiffres), à renseigner quand João l'a créé dans le Gestionnaire d'événements Meta
  var SR = window.SRMeta = window.SRMeta || {};
  var enabled = /^\d{10,20}$/.test(PIXEL_ID);
  SR.enabled = enabled;
  if (!enabled) { SR.purchase = function () { return false; }; return; }

  function get() { return window.SRConsent && window.SRConsent.allows('ads') ? 'yes' : 'no'; }
  var loaded = false;
  function load() {
    if (loaded || get() !== 'yes') return false;
    loaded = true;
    /* Meta lit l'adresse de la page : le massage et la durée choisis en sont retirés avant, seuls les repères de campagne restent. */
    try {
      var kept = new URLSearchParams();
      new URLSearchParams(location.search).forEach(function (v, k) { if (/^(utm_[a-z]+|fbclid|gclid|gbraid|wbraid|gad_[a-z]+)$/.test(k)) kept.append(k, v); });
      history.replaceState(history.state, '', location.pathname + (kept.toString() ? '?' + kept : '') + location.hash);
    } catch (e) {}
    /* Bibliothèque officielle de Meta, chargée seulement après consentement. */
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = true; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    /* Mode « manuel seulement » : Meta n'envoie ni clics de boutons ni métadonnées de page (Open Graph / Schema.org). Aucune donnée client n'est passée à init (pas de correspondance avancée manuelle). */
    window.fbq('set', 'autoConfig', false, PIXEL_ID);
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
    return true;
  }
  SR.load = load;
  SR.purchase = function (orderRef, value) {
    if (get() !== 'yes' || !/^gift-[0-9a-f]{16}$/.test(orderRef) || !Number.isFinite(value)) return false;
    var key = 'sr-meta-measured-' + orderRef;
    try { if (localStorage.getItem(key)) return false; localStorage.setItem(key, '1'); } catch (e) {}
    load();
    window.fbq('track', 'Purchase', { value: value, currency: 'CHF' }, { eventID: orderRef });
    return true;
  };

  // Changement de choix : l'accord charge Meta ; le retrait le révoque (consent.js efface ses cookies). Le formulaire reste intact.
  document.addEventListener('sr-consent', function () {
    if (get() === 'yes') { if (loaded && window.fbq) window.fbq('consent', 'grant'); else load(); }
    else if (loaded && window.fbq) window.fbq('consent', 'revoke');
  });
  document.addEventListener('DOMContentLoaded', function () {
    if (get() === 'yes') load();
    var c = document.getElementById('checkout');
    if (c) c.addEventListener('click', function () { if (get() === 'yes' && window.fbq) window.fbq('track', 'InitiateCheckout'); });
  });
})();
