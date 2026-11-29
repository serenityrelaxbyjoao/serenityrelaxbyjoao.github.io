(function () {
  'use strict';
  var BASE = 'https://europe-west6-serenity-relax-gestion.cloudfunctions.net/';
  var $ = function (id) { return document.getElementById(id); };
  var T = {
    fr: {
      title: 'Compléter ma fiche', intro: 'Ces informations préparent votre séance. Elles sont lues uniquement par João et enregistrées après sa relecture. Environ 5 minutes.',
      s_contact: 'Vos coordonnées', phone: 'Téléphone mobile *', phone_hint: 'Avec l’indicatif du pays, par exemple +41 78 333 68 23.', email: 'E-mail', dob: 'Date de naissance *', gender: 'Genre', choose: '—', g_f: 'Femme', g_m: 'Homme', g_o: 'Autre', profession: 'Profession',
      s_address: 'Adresse', address: 'Rue et numéro *', postal: 'Code postal *', city: 'Localité *', country: 'Pays *',
      s_emergency: 'Contact en cas d’urgence (facultatif)', e_name: 'Nom', e_rel: 'Lien (conjoint, parent…)', e_phone: 'Téléphone',
      s_health: 'Votre santé (facultatif)', health_hint: 'Seulement ce que vous souhaitez partager. Une ligne par élément.', lines_hint: 'Une ligne par élément.', history: 'Antécédents (opérations, hernie, migraines…)', treatments: 'Traitements ou médicaments en cours', allergies: 'Allergies', contra: 'Contre-indications connues', posture: 'Posture de travail', activity: 'Activité physique', sleep: 'Sommeil', goals: 'Ce que vous attendez du massage', notes: 'Autres remarques', language: 'Langue préférée',
      s_consent: 'Votre accord', c_data: 'J’accepte le traitement de mes données personnelles dans le cadre de mon suivi au cabinet.', c_care: 'Je consens à la réalisation de soins de massothérapie.', reviewed: 'Vos réponses sont relues par João avant d’être ajoutées à votre fiche.',
      send: 'Envoyer', sending: 'Envoi…', checking: 'Vérification du lien…', thanks: 'Merci ! Vos informations ont été transmises à João.', bad: 'Ce lien n’est pas valable.', fix: 'Veuillez vérifier les champs indiqués.', net: 'Envoi impossible pour le moment. Réessayez dans un instant.', hello: 'Bonjour '
    },
    pt: {
      title: 'Completar a minha ficha', intro: 'Estas informações preparam a sua sessão. Só o João as lê e são guardadas depois da sua revisão. Cerca de 5 minutos.',
      s_contact: 'Os seus contactos', phone: 'Telemóvel *', phone_hint: 'Com o indicativo do país, por exemplo +41 78 333 68 23.', email: 'E-mail', dob: 'Data de nascimento *', gender: 'Género', choose: '—', g_f: 'Mulher', g_m: 'Homem', g_o: 'Outro', profession: 'Profissão',
      s_address: 'Morada', address: 'Rua e número *', postal: 'Código postal *', city: 'Localidade *', country: 'País *',
      s_emergency: 'Contacto de emergência (facultativo)', e_name: 'Nome', e_rel: 'Relação (cônjuge, pai…)', e_phone: 'Telefone',
      s_health: 'A sua saúde (facultativo)', health_hint: 'Apenas o que desejar partilhar. Uma linha por item.', lines_hint: 'Uma linha por item.', history: 'Antecedentes (cirurgias, hérnia, enxaquecas…)', treatments: 'Tratamentos ou medicamentos atuais', allergies: 'Alergias', contra: 'Contraindicações conhecidas', posture: 'Postura no trabalho', activity: 'Atividade física', sleep: 'Sono', goals: 'O que espera da massagem', notes: 'Outras observações', language: 'Língua preferida',
      s_consent: 'O seu acordo', c_data: 'Aceito o tratamento dos meus dados pessoais no âmbito do meu acompanhamento no gabinete.', c_care: 'Consinto a realização de cuidados de massoterapia.', reviewed: 'As suas respostas são revistas pelo João antes de serem adicionadas à sua ficha.',
      send: 'Enviar', sending: 'A enviar…', checking: 'A verificar a ligação…', thanks: 'Obrigado! As suas informações foram enviadas ao João.', bad: 'Esta ligação não é válida.', fix: 'Verifique os campos indicados.', net: 'Envio impossível de momento. Tente novamente daqui a pouco.', hello: 'Olá '
    },
    en: {
      title: 'Complete my file', intro: 'This information prepares your session. Only João reads it, and it is saved after his review. About 5 minutes.',
      s_contact: 'Your details', phone: 'Mobile phone *', phone_hint: 'With the country code, for example +41 78 333 68 23.', email: 'E-mail', dob: 'Date of birth *', gender: 'Gender', choose: '—', g_f: 'Woman', g_m: 'Man', g_o: 'Other', profession: 'Occupation',
      s_address: 'Address', address: 'Street and number *', postal: 'Postal code *', city: 'City *', country: 'Country *',
      s_emergency: 'Emergency contact (optional)', e_name: 'Name', e_rel: 'Relationship (partner, parent…)', e_phone: 'Phone',
      s_health: 'Your health (optional)', health_hint: 'Only what you wish to share. One line per item.', lines_hint: 'One line per item.', history: 'History (surgery, hernia, migraines…)', treatments: 'Current treatments or medication', allergies: 'Allergies', contra: 'Known contraindications', posture: 'Work posture', activity: 'Physical activity', sleep: 'Sleep', goals: 'What you expect from the massage', notes: 'Other remarks', language: 'Preferred language',
      s_consent: 'Your consent', c_data: 'I accept the processing of my personal data as part of my follow-up at the practice.', c_care: 'I consent to massage therapy care.', reviewed: 'João reviews your answers before they are added to your file.',
      send: 'Send', sending: 'Sending…', checking: 'Checking the link…', thanks: 'Thank you! Your information has been sent to João.', bad: 'This link is not valid.', fix: 'Please check the highlighted fields.', net: 'Sending is not possible right now. Please try again shortly.', hello: 'Hello '
    }
  };
  var lang = 'fr', firstName = '', token = '', ready = false;
  var t = function (k) { return T[lang][k] || k; };

  function render() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.getAttribute('data-t')); });
    $('title').textContent = (firstName ? t('hello') + firstName + ' — ' : '') + t('title');
    $('intro').textContent = t('intro');
    $('send').textContent = t('send');
    document.querySelectorAll('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-l') === lang)); });
  }
  function showState(text, ok) { var s = $('state'); s.hidden = !text; s.textContent = text || ''; s.className = 'msg' + (ok ? ' ok' : ''); }

  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { lang = b.getAttribute('data-l'); render(); if (!ready) showState($('state').hidden ? '' : $('state').textContent); });
  });

  // Le jeton est dans le fragment (#…) : il n'est jamais envoyé aux serveurs du site ni aux journaux d'accès.
  token = (location.hash || '').slice(1);
  if (token && history.replaceState) history.replaceState(null, '', location.pathname);
  var nav = (navigator.language || 'fr').slice(0, 2);
  if (T[nav]) lang = nav;
  render();

  function post(name, body) {
    return fetch(BASE + name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store', referrerPolicy: 'no-referrer' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, json: j }; }); });
  }

  if (!/^[A-Za-z0-9_-]{40,64}$/.test(token)) { showState(t('bad')); return; }
  showState(t('checking'));
  post('getPatientUpdateForm', { token: token }).then(function (res) {
    if (res.status !== 200) { showState(res.json.error || t('bad')); return; }
    firstName = res.json.firstName || '';
    if (T[{ 'Français': 'fr', 'Português': 'pt', 'English': 'en' }[res.json.language]]) lang = { 'Français': 'fr', 'Português': 'pt', 'English': 'en' }[res.json.language];
    ready = true; showState(''); $('form').hidden = false; render();
  }).catch(function () { showState(t('net')); });

  var val = function (id) { return $(id).value; };
  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!ready) return;
    document.querySelectorAll('[data-err]').forEach(function (p) { p.textContent = ''; });
    $('formErr').textContent = '';
    var data = {
      phone: val('phone'), email: val('email'), dateOfBirth: val('dateOfBirth'), gender: val('gender'), profession: val('profession'),
      address: val('address'), postalCode: val('postalCode'), city: val('city'), country: val('country'),
      emergencyContactName: val('emergencyContactName'), emergencyContactRelation: val('emergencyContactRelation'), emergencyContactPhone: val('emergencyContactPhone'),
      preferredLanguage: val('preferredLanguage'),
      consents: { personalData: $('personalData').checked, massageCare: $('massageCare').checked },
      anamnesis: {
        medicalHistory: val('medicalHistory'), currentTreatments: val('currentTreatments'), allergies: val('allergies'), contraindications: val('contraindications'),
        workPosture: val('workPosture'), physicalActivity: val('physicalActivity'), sleepQuality: val('sleepQuality'), therapeuticGoals: val('therapeuticGoals'), notes: val('notes')
      }
    };
    var btn = $('send'); btn.disabled = true; btn.textContent = t('sending');
    post('submitPatientUpdate', { token: token, website: val('website'), data: data }).then(function (res) {
      if (res.status === 200) { $('form').hidden = true; showState(t('thanks'), true); window.scrollTo(0, 0); return; }
      if (res.status === 400 && res.json.fields) {
        Object.keys(res.json.fields).forEach(function (k) { var p = document.querySelector('[data-err="' + k + '"]'); if (p) p.textContent = res.json.fields[k]; });
        $('formErr').textContent = t('fix');
      } else if (res.status === 410) { $('form').hidden = true; showState(res.json.error || t('bad')); }
      else { $('formErr').textContent = t('net'); }
      btn.disabled = false; btn.textContent = t('send');
    }).catch(function () { $('formErr').textContent = t('net'); btn.disabled = false; btn.textContent = t('send'); });
  });
})();
