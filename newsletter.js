/* Newsletter du site : demande d'inscription (accueil) puis confirmation ou désinscription (page /newsletter/).
   OUVERTE passe à true seulement quand le serveur accepte les inscriptions. En préproduction, le formulaire est toujours visible. */
(function () {
  'use strict';
  var OUVERTE = false;
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = local ? 'http://127.0.0.1:5001/demo-serenity-bookings/europe-west6/' : 'https://europe-west6-serenity-relax-gestion.cloudfunctions.net/';
  function $(id) { return document.getElementById(id); }
  function post(name, body) {
    return fetch(API + name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d }; }); });
  }
  var OFFLINE = 'Connexion impossible. Réessayez dans un instant.';

  var form = $('newsForm');
  if (form && (OUVERTE || local)) {
    var email = $('newsEmail'), msg = $('newsMsg'), send = form.querySelector('button');
    $('newsletter').hidden = false;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!email.value.trim() || !email.checkValidity()) {
        msg.textContent = 'Indiquez une adresse e-mail valide.'; email.setAttribute('aria-invalid', 'true'); email.focus(); return;
      }
      email.removeAttribute('aria-invalid'); send.disabled = true; msg.textContent = 'Envoi…';
      post('requestNewsletter', { email: email.value.trim(), website: $('newsWebsite').value }).then(function (r) {
        if (!r.ok) { msg.textContent = r.data.error || OFFLINE; return; }
        msg.textContent = 'Merci. Ouvrez l’e-mail que je viens de vous envoyer pour confirmer votre inscription.';
        form.reset();
        // Émulateur seulement : aucun e-mail ne part, le lien de l'e-mail est proposé ici.
        if (local && r.data.previewToken) {
          var a = document.createElement('a'); a.href = '/newsletter/#' + r.data.previewToken; a.textContent = 'Préproduction : ouvrir le lien de l’e-mail';
          msg.appendChild(document.createElement('br')); msg.appendChild(a);
        }
      }, function () { msg.textContent = OFFLINE; }).then(function () { send.disabled = false; });
    });
  }

  var yes = $('newsConfirm'), no = $('newsLeave');
  if (yes && no) {
    var token = location.hash.slice(1), out = $('newsResult'), title = $('newsTitle'), text = $('newsText');
    // Le jeton quitte la barre d'adresse et l'historique dès l'ouverture.
    if (token) history.replaceState(null, '', location.pathname);
    if (!/^[0-9a-f]{64}\.[0-9a-f]{64}$/.test(token)) {
      yes.hidden = no.hidden = true; text.textContent = 'Ouvrez le lien reçu par e-mail pour confirmer ou annuler votre inscription.'; return;
    }
    var answer = function (action) {
      yes.disabled = no.disabled = true; out.textContent = 'Un instant…';
      post('answerNewsletter', { token: token, action: action }).then(function (r) {
        yes.disabled = no.disabled = false;
        if (!r.ok) { out.textContent = OFFLINE; return; }
        out.textContent = '';
        if (!r.data.ok) { title.textContent = 'Ce lien n’est plus valable'; text.textContent = 'Demandez un nouvel e-mail depuis la page d’accueil.'; yes.hidden = no.hidden = true; title.focus(); return; }
        yes.hidden = true; no.hidden = action === 'unsubscribe';
        title.textContent = action === 'confirm' ? 'Votre inscription est confirmée' : 'Vous êtes désinscrit';
        text.textContent = action === 'confirm' ? 'Merci et à bientôt. Vous pouvez vous désinscrire à tout moment avec le lien reçu par e-mail.' : 'Vous ne recevrez plus la newsletter.';
        title.focus();
      }, function () { yes.disabled = no.disabled = false; out.textContent = OFFLINE; });
    };
    yes.addEventListener('click', function () { answer('confirm'); });
    no.addEventListener('click', function () { answer('unsubscribe'); });
  }
})();
