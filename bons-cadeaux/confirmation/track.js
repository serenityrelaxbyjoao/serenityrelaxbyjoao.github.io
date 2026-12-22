/* Mesure de l'achat d'un bon cadeau : seulement si (1) le visiteur a accepté la mesure d'audience sur le site et
   (2) le serveur confirme que la commande est RÉELLEMENT payée. Aucun e-mail, nom ni montant saisi n'est transmis :
   uniquement un identifiant opaque de commande et le montant en CHF. Un clic vers la page de paiement n'est jamais un achat. */
(function () {
  'use strict';
  // Mesure réelle : uniquement sur le domaine de production (jamais depuis un aperçu, GitHub Pages ou un poste local).
  if (!/^(www\.)?serenityrelaxbyjoao\.ch$/.test(location.hostname)) return;
  var GA4 = 'G-CCB168JXJR';
  var API = 'https://europe-west6-serenity-relax-gestion.cloudfunctions.net/getGiftPurchaseStatusTest';
  var params = new URLSearchParams(location.search);
  var sid = params.get('session_id') || '';
  if (sid) { try { history.replaceState(null, '', location.pathname); } catch (e) {} }   // l'identifiant Stripe ne reste pas dans l'adresse
  var C = window.SRConsent, audience = !!(C && C.allows('audience')), metaOk = !!(C && C.allows('ads'));
  if ((!audience && !metaOk) || !/^cs_live_[A-Za-z0-9]{10,200}$/.test(sid)) return;
  var attempts = 0;
  function check() {
    attempts += 1;
    fetch(API + '?session_id=' + encodeURIComponent(sid), { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.paid === true && /^gift-[0-9a-f]{16}$/.test(d.orderRef) && Number.isFinite(d.valueCHF)) return send(d);
        if (attempts < 8) setTimeout(check, 3000);   // le paiement est confirmé par Stripe quelques secondes plus tard
      })
      .catch(function () { if (attempts < 8) setTimeout(check, 3000); });
  }
  function send(d) {
    // Meta : seulement si le visiteur a accepté Meta sur la page des bons cadeaux (finalité « publicité » de l'avis unique, consent.js).
    if (metaOk && window.SRMeta && window.SRMeta.purchase) window.SRMeta.purchase(d.orderRef, d.valueCHF);
    if (!audience) return;
    var key = 'sr-measured-' + d.orderRef;
    try { if (localStorage.getItem(key)) return; localStorage.setItem(key, '1'); } catch (e) {}
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4; document.head.appendChild(s);
    gtag('consent', 'default', { ad_storage: metaOk ? 'granted' : 'denied', ad_user_data: metaOk ? 'granted' : 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA4, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname, page_referrer: location.origin + '/bons-cadeaux/' });
    gtag('event', 'purchase', { send_to: GA4, transaction_id: d.orderRef, value: d.valueCHF, currency: 'CHF',
      items: [{ item_id: 'bon-cadeau', item_name: 'Bon cadeau' }] });
  }
  check();
})();
