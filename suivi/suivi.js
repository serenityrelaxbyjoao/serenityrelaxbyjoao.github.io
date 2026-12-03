(() => {
  'use strict';
  const messages = {
    fr: {
      title: 'Après votre massage', intro: 'Votre retour aide João à préparer vos prochaines séances.',
      'feeling-label': 'Comment vous sentez-vous depuis la séance ?', choose: 'Choisir une réponse',
      better: 'Mieux', same: 'Pareil', worse: 'Moins bien', 'notes-label': 'Remarques (facultatif)',
      submit: 'Envoyer', invalid: 'Ce lien personnel est invalide, expiré ou déjà utilisé.',
      sent: 'Merci ! Votre réponse a été envoyée.', failed: 'Impossible d’envoyer votre réponse. Réessayez dans un instant.',
    },
    en: {
      title: 'After your massage', intro: 'Your feedback helps João prepare for your next appointments.',
      'feeling-label': 'How have you felt since your session?', choose: 'Choose an answer',
      better: 'Better', same: 'About the same', worse: 'Worse', 'notes-label': 'Comments (optional)',
      submit: 'Send', invalid: 'This personal link is invalid, expired or already used.',
      sent: 'Thank you! Your feedback was submitted.', failed: 'Your response could not be sent. Please try again shortly.',
    },
  };
  const token = location.hash.slice(1);
  if (token) history.replaceState(null, '', location.pathname + location.search);
  const form = document.querySelector('#followup');
  const button = document.querySelector('#submit');
  const switches = document.querySelectorAll('[data-lang]');
  let lang = navigator.language.toLowerCase().startsWith('en') ? 'en' : 'fr';
  let status = /^[A-Za-z0-9_-]{40,64}$/.test(token) ? '' : 'invalid';
  function render() {
    const copy = messages[lang];
    document.documentElement.lang = lang;
    document.title = copy.title + ' | Serenity & Relax by João';
    Object.entries(copy).forEach(([key, value]) => {
      const el = document.getElementById(key);
      if (el) el.textContent = value;
    });
    switches.forEach(el => el.setAttribute('aria-pressed', String(el.dataset.lang === lang)));
    document.getElementById('status').textContent = status ? copy[status] : '';
    form.hidden = status === 'invalid' || status === 'sent';
  }
  switches.forEach(el => el.addEventListener('click', () => { lang = el.dataset.lang; render(); }));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    try {
      const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
      const base = local
        ? 'http://127.0.0.1:5001/demo-serenity-bookings/europe-west6/'
        : 'https://europe-west6-serenity-relax-gestion.cloudfunctions.net/';
      const response = await fetch(base + 'submitAppointmentFollowup', {
        method: 'POST', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, feeling: document.getElementById('feeling').value, notes: document.getElementById('notes').value }),
      });
      status = response.ok ? 'sent' : response.status === 410 || response.status === 400 ? 'invalid' : 'failed';
      if (status === 'sent') form.reset();
    } catch {
      status = 'failed';
    } finally {
      button.disabled = false;
      render();
    }
  });
  render();
})();
