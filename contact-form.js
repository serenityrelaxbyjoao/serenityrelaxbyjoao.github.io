/* Formulaire de contact : validation locale, anti-spam (champ piège), aucune donnée de santé.
   Envoi : si data-endpoint est renseigné (service d'envoi validé par João), POST JSON ; sinon ouverture du courriel
   pré-rempli vers l'adresse du cabinet. Rien n'est stocké dans le navigateur. */
(function () {
  var f = document.getElementById('cform'), st = document.getElementById('cstatus');
  if (!f) return;
  var started = Date.now();
  function say(m, ok) { st.textContent = m; st.className = 'cf-status ' + (ok ? 'ok' : 'err'); }
  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var d = new FormData(f), prenom = (d.get('prenom') || '').trim(), email = (d.get('email') || '').trim(), msg = (d.get('message') || '').trim(), tel = (d.get('tel') || '').trim();
    if (d.get('site')) return say('Merci, votre message a été pris en compte.', true);
    if (!prenom || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || msg.length < 5 || !d.get('consent')) return say('Merci de remplir votre prénom, une adresse e-mail valide, votre message et d’accepter la case de consentement.', false);
    if (Date.now() - started < 3000) return say('Un instant, puis réessayez.', false);
    var ep = f.getAttribute('data-endpoint'), to = f.getAttribute('data-to');
    if (ep) {
      var b = f.querySelector('button'); b.disabled = true;
      fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prenom: prenom, email: email, tel: tel, message: msg }) })
        .then(function (r) { if (!r.ok) throw 0; f.reset(); say('Merci, votre message est envoyé. Je vous réponds rapidement.', true); })
        .catch(function () { say('Envoi impossible pour le moment. Écrivez-moi à ' + to + ' ou par WhatsApp.', false); })
        .then(function () { b.disabled = false; });
      return;
    }
    var body = 'Prénom : ' + prenom + '\nE-mail : ' + email + (tel ? '\nTéléphone : ' + tel : '') + '\n\n' + msg;
    location.href = 'mailto:' + to + '?subject=' + encodeURIComponent('Message depuis le site') + '&body=' + encodeURIComponent(body);
    say('Votre application de messagerie s’ouvre avec le message prêt à envoyer.', true);
  });
})();
