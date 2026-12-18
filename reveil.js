/* Réveil du serveur de réservation (18.12.2026).
   Après ~15 min sans visite, le serveur s'arrête et le premier patient attendait ~5 s
   (« Chargement… », « Recherche des horaires… »). Dès l'arrivée sur la page, on lui envoie
   un simple « réveille-toi » (GET ?warm=1) : aucune donnée envoyée ni reçue, pas de cookie.
   Au plus une fois toutes les 5 minutes par visiteur. */
(function () {
  'use strict';
  var host = location.hostname;
  var base = /^(www\.)?serenityrelaxbyjoao\.ch$/.test(host) ? 'https://europe-west6-serenity-relax-gestion.cloudfunctions.net/'
    : /^(localhost|127\.0\.0\.1)$/.test(host) ? 'http://127.0.0.1:5001/demo-serenity-bookings/europe-west6/' : null;
  var me = document.currentScript;
  if (!base || !me || !window.fetch) return;
  var names = { config: 'getBookingConfig', availability: 'getAvailability', book: 'createBookingV2' };
  var wanted = (me.getAttribute('data-reveil') || 'config,availability').split(',');
  try {
    var key = 'srReveil:' + wanted.join(',');
    var last = Number(sessionStorage.getItem(key) || 0);
    if (Date.now() - last < 5 * 60 * 1000) return;
    sessionStorage.setItem(key, String(Date.now()));
  } catch (e) { /* navigation privée : on réveille quand même */ }
  function wake() {
    wanted.forEach(function (k) {
      var fn = names[k.trim()];
      if (fn) fetch(base + fn + '?warm=1', { mode: 'no-cors', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer' }).catch(function () {});
    });
  }
  // La page du patient passe d'abord : on réveille juste après son chargement.
  if (document.readyState === 'complete') setTimeout(wake, 0);
  else window.addEventListener('load', function () { setTimeout(wake, 0); }, { once: true });
}());
