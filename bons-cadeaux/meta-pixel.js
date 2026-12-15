/* Mesure Meta (Pixel) pour la vente de bons cadeaux. Inactive tant que PIXEL_ID est vide.
   - Aucun chargement de Meta, aucun cookie, aucune requête vers Meta sans clic sur « Accepter » (clé de consentement propre : sr-meta).
   - Seuls PageView, InitiateCheckout (sans valeur) et Purchase (identifiant de commande opaque + montant en CHF) sont envoyés.
   - Aucun nom, e-mail, téléphone ni texte saisi n'est transmis. Purchase n'est envoyé que si le serveur confirme le paiement. */
(function () {
  'use strict';
  var PIXEL_ID = '4647738065537096';   // identifiant du Pixel (10 à 20 chiffres), à renseigner quand João l'a créé dans le Gestionnaire d'événements Meta
  var KEY = 'sr-meta';
  var SR = window.SRMeta = window.SRMeta || {};
  var enabled = /^\d{10,20}$/.test(PIXEL_ID);
  SR.enabled = enabled;
  if (!enabled) { SR.purchase = function () { return false; }; return; }

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  var loaded = false;
  function load() {
    if (loaded || get() !== 'yes') return false;
    loaded = true;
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

  /* Bandeau de consentement (page bons cadeaux seulement) */
  var en = /^en/i.test(document.documentElement.lang || '');
  var T = en
    ? { p: 'With your prior consent, this page uses the Meta Pixel (Facebook / Instagram) to measure whether an ad leads to a gift voucher purchase. If you accept, Meta may receive technical information (IP address, browser, cookies), the start of your order and, after a confirmed payment, the amount and a technical order ID. We send no name, e-mail, phone number or health data. You can withdraw your consent at any time from the link at the bottom of this page.', no: 'Decline', ok: 'Accept', more: 'Meta privacy policy', href: 'https://www.facebook.com/privacy/policy/', manage: 'Manage Meta consent' }
    : { p: 'Avec votre consentement préalable, cette page utilise le Pixel Meta (Facebook / Instagram) pour mesurer si une annonce mène à l’achat d’un bon cadeau. Si vous acceptez, Meta peut recevoir des informations techniques (adresse IP, navigateur, cookies), le début de votre commande et, après un paiement confirmé, le montant et un identifiant technique de commande. Nous n’envoyons ni nom, ni e-mail, ni téléphone, ni donnée de santé. Vous pouvez retirer votre consentement à tout moment avec le lien en bas de cette page.', no: 'Refuser', ok: 'Accepter', more: 'Politique de confidentialité de Meta', href: 'https://www.facebook.com/privacy/policy/', manage: 'Gérer le consentement Meta' };
  function clearCookies() {
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^(_fbp|_fbc)$/.test(n)) {
        document.cookie = n + '=; Max-Age=0; path=/';
        document.cookie = n + '=; Max-Age=0; path=/; domain=' + location.hostname;
        document.cookie = n + '=; Max-Age=0; path=/; domain=.' + location.hostname.replace(/^www\./, '');
      }
    });
  }
  function banner(force) {
    var old = document.getElementById('metaBar');
    if (old && force) { old.hidden = false; return; }
    if ((!force && get()) || old) return;
    var st = document.createElement('style');
    st.textContent = '#metaBar{position:fixed;box-sizing:border-box;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;overscroll-behavior:contain;left:16px;right:16px;bottom:16px;z-index:999;max-width:640px;margin:0 auto;background:#fff;color:#26392e;border:1px solid #e1d8c8;border-radius:18px;box-shadow:0 12px 40px rgba(0,0,0,.18);padding:18px 20px;font:15px/1.5 system-ui,sans-serif}#metaBar[hidden]{display:none}#metaBar p{margin:0 0 12px}#metaBar a{color:#264b37}#metaBar .btns{display:flex;gap:10px;flex-wrap:wrap}#metaBar button{flex:1;min-width:120px;padding:11px 14px;border-radius:999px;font:500 15px system-ui,sans-serif;cursor:pointer;border:1px solid #264b37}#metaBar .ok{background:#264b37;color:#fff}#metaBar .no{background:#fff;color:#264b37}';
    document.head.appendChild(st);
    var b = document.createElement('div');
    b.id = 'metaBar'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Meta');
    b.innerHTML = '<p></p><div class="btns"><button class="no" type="button"></button><button class="ok" type="button"></button></div>';
    b.querySelector('p').textContent = T.p + ' ';
    var a = document.createElement('a'); a.href = T.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = T.more; b.querySelector('p').appendChild(a);
    b.querySelector('.no').textContent = T.no; b.querySelector('.ok').textContent = T.ok;
    b.querySelector('.no').onclick = function () {
      var was = get() === 'yes';
      set('no');
      b.hidden = true;
      // Retrait de l'accord : on révoque et on efface seulement si l'accord avait été donné ;
      // le formulaire reste en mémoire, sans enregistrer de coordonnées.
      if (was) {
        try {
          if (loaded && window.fbq) window.fbq('consent', 'revoke');
        } finally { clearCookies(); }
      }
    };
    b.querySelector('.ok').onclick = function () {
      set('yes');
      b.hidden = true;
      if (loaded && window.fbq && get() === 'yes') window.fbq('consent', 'grant');
      else load();
    };
    document.body.appendChild(b);
  }
  document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('giftForm')) {
      var p = document.createElement('p');
      p.style.cssText = 'text-align:center;margin:24px 16px;font:14px system-ui,sans-serif';
      var m = document.createElement('a'); m.href = '#'; m.id = 'metaManage'; m.textContent = T.manage; m.style.color = '#264b37';
      m.addEventListener('click', function (e) { e.preventDefault(); banner(true); });
      p.appendChild(m); document.body.appendChild(p);
    }
    if (get() === 'yes') load(); else banner();
    var c = document.getElementById('checkout');
    if (c) c.addEventListener('click', function () { if (get() === 'yes' && window.fbq) window.fbq('track', 'InitiateCheckout'); });
  });
})();
