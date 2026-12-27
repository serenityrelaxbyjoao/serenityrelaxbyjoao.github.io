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
      s_health: 'Votre santé', health_hint: 'Répondez aux questions essentielles. Indiquez « Aucun » ou « À discuter au cabinet » si nécessaire.', lines_hint: 'Une ligne par élément.', history: 'Antécédents (opérations, hernie, migraines…)', treatments: 'Traitements ou médicaments en cours', allergies: 'Allergies', contra: 'Contre-indications connues', posture: 'Posture de travail', activity: 'Activité physique', sleep: 'Sommeil', goals: 'Ce que vous attendez du massage', notes: 'Autres remarques', language: 'Langue préférée',
      s_consent: 'Votre accord', c_data: 'J’accepte le traitement de mes données personnelles dans le cadre de mon suivi au cabinet.', c_care: 'Je consens à la réalisation de soins de massothérapie.', reviewed: 'Vos réponses sont relues par João avant d’être ajoutées à votre fiche.',
      send: 'Envoyer', sending: 'Envoi…', checking: 'Vérification du lien…', thanks: 'Merci ! Vos informations ont été transmises à João.', bad: 'Ce lien n’est pas valable.', fix: 'Veuillez vérifier les champs indiqués.', net: 'Envoi impossible pour le moment. Réessayez dans un instant.', hello: 'Bonjour '
    },
    en: {
      title: 'Complete my file', intro: 'This information prepares your session. Only João reads it, and it is saved after his review. About 5 minutes.',
      s_contact: 'Your details', phone: 'Mobile phone *', phone_hint: 'With the country code, for example +41 78 333 68 23.', email: 'E-mail', dob: 'Date of birth *', gender: 'Gender', choose: '—', g_f: 'Woman', g_m: 'Man', g_o: 'Other', profession: 'Occupation',
      s_address: 'Address', address: 'Street and number *', postal: 'Postal code *', city: 'City *', country: 'Country *',
      s_emergency: 'Emergency contact (optional)', e_name: 'Name', e_rel: 'Relationship (partner, parent…)', e_phone: 'Phone',
      s_health: 'Your health', health_hint: 'Answer the essential questions. Use None or Discuss at the practice if appropriate.', lines_hint: 'One line per item.', history: 'History (surgery, hernia, migraines…)', treatments: 'Current treatments or medication', allergies: 'Allergies', contra: 'Known contraindications', posture: 'Work posture', activity: 'Physical activity', sleep: 'Sleep', goals: 'What you expect from the massage', notes: 'Other remarks', language: 'Preferred language',
      s_consent: 'Your consent', c_data: 'I accept the processing of my personal data as part of my follow-up at the practice.', c_care: 'I consent to massage therapy care.', reviewed: 'João reviews your answers before they are added to your file.',
      send: 'Send', sending: 'Sending…', checking: 'Checking the link…', thanks: 'Thank you! Your information has been sent to João.', bad: 'This link is not valid.', fix: 'Please check the highlighted fields.', net: 'Sending is not possible right now. Please try again shortly.', hello: 'Hello '
    }
  };
  Object.assign(T.fr,{s_session:'Motif et symptômes de la séance',reason:'Motif de la séance',duration:'Depuis quand ressentez-vous ces symptômes ?',d_none:'Pas de symptôme particulier',d_lt1w:'Moins d’une semaine',d_1to4w:'1 à 4 semaines',d_1to3m:'1 à 3 mois',d_3to12m:'3 à 12 mois',d_gt1y:'Plus d’un an',no_change:'Aucun changement de mon état de santé depuis ma dernière séance',changes:'Changements de votre état de santé depuis la dernière séance'});
  Object.assign(T.en,{s_session:'Reason and symptoms',reason:'Reason for the session',duration:'How long have you had these symptoms?',d_none:'No particular symptom',d_lt1w:'Less than a week',d_1to4w:'1 to 4 weeks',d_1to3m:'1 to 3 months',d_3to12m:'3 to 12 months',d_gt1y:'More than a year',no_change:'No change in my health since my last session',changes:'Changes in your health since the last session'});
  Object.assign(T.fr,{"painZones":"Zones douloureuses","painLevel":"Douleur (0 à 10)","stressLevel":"Stress (0 à 10)","tobaccoConsumption":"Tabac","alcoholConsumption":"Alcool","never":"Jamais","occasional":"Occasionnel","regular":"Régulier","former":"Ancien fumeur","daily":"Quotidien","undisclosed":"Préfère ne pas répondre","zone0":"Cervicales","zone1":"Trapèzes","zone2":"Épaules","zone3":"Haut du dos (Dorsales)","zone4":"Bas du dos (Lombaires L4-L5/L5-S1)","zone5":"Hanches / Glutéaux / Piriforme","zone6":"Ischio-jambiers","zone7":"Mollets / Tendon d'Achille","zone8":"Bras / Avant-bras","zone9":"Autre zone"}); Object.assign(T.en,{"painZones":"Pain areas","painLevel":"Pain (0 to 10)","stressLevel":"Stress (0 to 10)","tobaccoConsumption":"Tobacco","alcoholConsumption":"Alcohol","never":"Never","occasional":"Occasional","regular":"Regular","former":"Former smoker","daily":"Daily","undisclosed":"Prefer not to say","zone0":"Neck","zone1":"Trapezius","zone2":"Shoulders","zone3":"Upper back","zone4":"Lower back","zone5":"Hips / glutes","zone6":"Hamstrings","zone7":"Calves / Achilles tendon","zone8":"Arms / forearms","zone9":"Other area"});
  Object.assign(T.fr,{s_contact:'Coordonnées déjà enregistrées · modifier si nécessaire',s_address:'Adresse déjà enregistrée · modifier si nécessaire',noPain:'Aucune douleur'});
  Object.assign(T.en,{s_contact:'Saved contact details · edit if necessary',s_address:'Saved address · edit if necessary',noPain:'No pain'});
  ['reason','duration','history','treatments','allergies','contra','posture','activity','sleep','goals','painZones','painLevel','stressLevel'].forEach(function(k){T.fr[k]+=' *';T.en[k]+=' *';});
  document.querySelectorAll('textarea').forEach(function(el){el.addEventListener('input',function(){el.style.height='auto';el.style.height=el.scrollHeight+'px';});});
  var lang = 'fr', firstName = '', token = '', ready = false, stateKey='', stateOk=false;
  var t = function (k) { return T[lang][k] || k; };

  function render() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.getAttribute('data-t')); });
    $('title').textContent = (firstName ? t('hello') + firstName + ' — ' : '') + t('title');
    $('intro').textContent = t('intro');
    $('send').textContent = t('send');
  }
  function showState(key, ok) { stateKey=key; stateOk=!!ok; var s = $('state'); s.hidden = !key; s.textContent = key ? t(key) : ''; s.className = 'msg' + (ok ? ' ok' : ''); }

  // Le jeton est dans le fragment (#…) : il n'est jamais envoyé aux serveurs du site ni aux journaux d'accès.
  token = (location.hash || '').slice(1);
  if (token && history.replaceState) history.replaceState(null, '', location.pathname);
  render();

  function post(name, body) {
    return fetch(BASE + name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store', referrerPolicy: 'no-referrer' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, json: j }; }); });
  }

  if (!/^[A-Za-z0-9_-]{40,64}$/.test(token)) { showState('bad'); return; }
  showState('checking');
  post('getPatientUpdateForm', { token: token }).then(function (res) {
    if (res.status !== 200) { showState('bad'); return; }
    firstName = res.json.firstName || '';
    var prefill=res.json.prefill||{}; ['phone','email','dateOfBirth','gender','profession','address','postalCode','city','country','emergencyContactName','emergencyContactRelation','emergencyContactPhone','preferredLanguage'].forEach(function(k){if(typeof prefill[k]==='string'&&prefill[k])$(k).value=prefill[k];});
    if (!prefill.phone || !prefill.dateOfBirth) $('contactPanel').open=true;
    if (!(prefill.address && prefill.postalCode && prefill.city)) $('addressPanel').querySelector('summary').textContent='Adresse (à compléter si nécessaire)';
    // Première fiche : pas de question sur les changements depuis la dernière séance.
    if (res.json.mode === 'premiere') $('changesBlock').hidden = true;
    ready = true; showState(''); $('form').hidden = false; render();
  }).catch(function () { showState('net'); });

  var val = function (id) { return $(id).value; };
  $('noPain').addEventListener('change',function(){if(this.checked){document.querySelectorAll('[name=painZone]').forEach(function(el){el.checked=false;});$('painLevel').value='0';}});
  document.querySelectorAll('[name=painZone]').forEach(function(el){el.addEventListener('change',function(){if(this.checked)$('noPain').checked=false;});});
  $('noHealthChange').addEventListener('change', function () { $('healthChangesField').hidden = $('noHealthChange').checked; });
  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!ready || $('send').disabled) return;
    document.querySelectorAll('[data-err]').forEach(function (p) { p.textContent = ''; });
    $('formErr').textContent = '';
    var data = {
      phone: val('phone'), email: val('email'), dateOfBirth: val('dateOfBirth'), gender: val('gender'), profession: val('profession'),
      address: $('addressPanel').open ? val('address') : '', postalCode: $('addressPanel').open ? val('postalCode') : '', city: $('addressPanel').open ? val('city') : '', country: $('addressPanel').open ? val('country') : '',
      emergencyContactName: val('emergencyContactName'), emergencyContactRelation: val('emergencyContactRelation'), emergencyContactPhone: val('emergencyContactPhone'),
      preferredLanguage: val('preferredLanguage'),
      consents: { personalData: $('personalData').checked, massageCare: $('massageCare').checked },
      anamnesis: {
        medicalHistory: val('medicalHistory'), currentTreatments: val('currentTreatments'), allergies: val('allergies'), contraindications: val('contraindications'),
        workPosture: val('workPosture'), physicalActivity: val('physicalActivity'), sleepQuality: val('sleepQuality'), therapeuticGoals: val('therapeuticGoals'), notes: val('notes'), noPain:$('noPain').checked, painZones:Array.from(document.querySelectorAll('[name=painZone]:checked')).map(function(el){return el.value;}), ...(val('painLevel')!==''?{painLevel:Number(val('painLevel'))}:{}), ...(val('stressLevel')!==''?{stressLevel:Number(val('stressLevel'))}:{}), tobaccoConsumption:val('tobaccoConsumption'), alcoholConsumption:val('alcoholConsumption'),
        sessionReason: val('sessionReason'), symptomDuration: val('symptomDuration'), noHealthChange: !$('changesBlock').hidden && $('noHealthChange').checked, healthChanges: $('changesBlock').hidden || $('noHealthChange').checked ? '' : val('healthChanges')
      }
    };
    var btn = $('send'); btn.disabled = true; btn.textContent = t('sending');
    post('submitPatientUpdate', { token: token, formVersion: 2, website: val('website'), data: data }).then(function (res) {
      if (res.status === 200) { ready=false; $('form').reset(); $('form').hidden = true; showState('thanks', true); window.scrollTo(0, 0); return; }
      if (res.status === 400 && res.json.fields) {
        Object.keys(res.json.fields).forEach(function (k) { var p = document.querySelector('[data-err="' + k + '"]'); if (p) {p.textContent = lang==='fr' ? res.json.fields[k] : 'Please check this field.';var panel=p.closest('details');if(panel)panel.open=true;} });
        $('formErr').textContent = t('fix'); var first=Array.from(document.querySelectorAll('[data-err]')).find(function(p){return p.textContent;});if(first)first.scrollIntoView({block:'center'});
      } else if (res.status === 410) { ready=false; $('form').reset(); $('form').hidden = true; showState('bad'); }
      else { $('formErr').textContent = t('net'); }
      btn.disabled = false; btn.textContent = t('send');
    }).catch(function () { $('formErr').textContent = t('net'); btn.disabled = false; btn.textContent = t('send'); });
  });
})();
