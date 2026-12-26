/* Serenity & Relax · Bons cadeaux · aperçu non transactionnel */
(() => {
  'use strict';
  const ART_BASE = '/bons-cadeaux/artwork/';
  const serviceName = service => service.name;
  let services = [
    { id: 'therapeutique', name: 'Massage thérapeutique', prices: { 60: 110, 90: 150 } },
    { id: 'sportif', name: 'Massage sportif', prices: { 60: 110, 90: 150 } },
    { id: 'relaxant', name: 'Massage relaxant', prices: { 60: 110, 90: 150 } },
    { id: 'thai', name: 'Massage thaï aux huiles', prices: { 60: 110, 90: 150 } },
    { id: 'myofascial', name: 'Libération myofasciale', prices: { 60: 110, 90: 150 } },
    { id: 'deep-tissue', name: 'Deep Tissue', prices: { 60: 120, 90: 170 } },
    { id: 'deep-relax', name: 'Deep Relax', prices: { 60: 120, 90: 170 } },
    { id: 'drainage', name: 'Drainage lymphatique manuel', prices: { 60: 110 } },
    { id: 'signature', name: 'Serenity Signature', prices: { 60: 120, 90: 170, 120: 220 } },
    { id: 'pierres-chaudes', name: 'Massage aux pierres chaudes', prices: { 60: 110, 90: 150 } },
  ];
  const STANDARD_LABELS = {
    anniversaire: 'BON CADEAU · MASSAGE & BIEN-ÊTRE',
    remerciement: 'BON CADEAU · MASSAGE & BIEN-ÊTRE',
    'saint-valentin': 'BON CADEAU · SAINT-VALENTIN',
    'fete-meres': 'BON CADEAU · FÊTE DES MÈRES',
    'fete-peres': 'BON CADEAU · FÊTE DES PÈRES',
    mariage: 'BON CADEAU · MARIAGE',
  };
  const PDF_OCCASIONS = {};
  const DEFAULT_DEDICATIONS = {
    gift: 'Parce que vous méritez, vous aussi, de prendre soin de vous.\nUn moment de détente, rien que pour vous.',
    self: 'Parce que vous méritez, vous aussi, de prendre soin de vous.\nUn moment de détente, rien que pour vous.',
  };
  const $ = id => document.getElementById(id);
  // Modèles acceptés par le serveur de production actuel. Passer BACKEND_MODELES_V2 à true APRÈS le déploiement de la Gestion (nouveaux modèles, titre, PDF).
  const BACKEND_MODELES_V2 = true;
  const MODELES_SERVEUR_ACTUEL = ['anniversaire', 'saint-valentin', 'fete-meres', 'fete-peres', 'mariage', 'remerciement', 'toute-occasion'];
  if (!BACKEND_MODELES_V2) document.querySelectorAll('.model-tile').forEach(tile => {
    const input = tile.querySelector('input[name="offer"]');
    if (input && !MODELES_SERVEUR_ACTUEL.includes(input.value)) { tile.hidden = true; tile.style.display = 'none'; input.disabled = true; }
  });
  // Étape 1 : offres promotionnelles (prix fixe pour 90 min) ou occasions au tarif habituel.
  const PROMOS = { 'novembre-bleu': { price: 110, label: 'Novembre Bleu' } };
  const directBlackFriday = false;
  const titles = new Proxy({ 'novembre-bleu': 'Novembre Bleu' }, { get: (o, k) => o[k] || 'Bon cadeau' });
  const chosenChoice = () => document.querySelector('input[name="offer"]:checked')?.value || 'anniversaire';
  const chosenOffer = () => PROMOS[chosenChoice()] ? chosenChoice() : 'standard';
  const isPromo = offer => Boolean(PROMOS[offer]);
  const chosenService = () => services.find(service => service.id === $('service').value);
  // Black Friday : seulement les massages dont le tarif habituel 90 min est de 150 CHF (liste fournie par le serveur).
  let blackFridayIds = null;
  let christmas = null;
  let occasionChosen = false;
  document.addEventListener('change', event => { if (event.isTrusted && event.target.name === 'offer') occasionChosen = true; }, true);
  const blackFridayEligible = service => Boolean(service) && (blackFridayIds ? blackFridayIds.includes(service.id) : service.prices[90] === 150);
  const option = (value, label) => {
    const element = document.createElement('option');
    element.value = value;
    element.textContent = label;
    return element;
  };
  function fillServices() {
    const current = $('service').value;
    $('service').replaceChildren(...services.map(item => option(item.id, serviceName(item))));
    if (services.some(service => service.id === current)) $('service').value = current;
  }
  function synchronizeDurations() {
    const offer = chosenOffer();
    const service = chosenService();
    if (!service) return;
    if (isPromo(offer) && !blackFridayEligible(service)) {
      const fallback = services.find(blackFridayEligible);
      if (fallback && fallback.id !== service.id) { $('service').value = fallback.id; return synchronizeDurations(); }
    }
    const eligible = Object.keys(service.prices).map(Number).filter(duration => !isPromo(offer) || duration === 90);
    const previousDuration = Number($('duration').value);
    $('duration').replaceChildren(...eligible.map(d => option(String(d), d + ' minutes')));
    $('service').querySelectorAll('option').forEach(optionElement => {
      const selected = services.find(s => s.id === optionElement.value);
      optionElement.disabled = isPromo(offer) && !blackFridayEligible(selected);
    });
    if (!eligible.length) {
      const fallback = services.find(s => s.prices[90] !== undefined);
      $('service').value = fallback.id;
      return synchronizeDurations();
    }
    $('duration').value = String(eligible.includes(previousDuration) ? previousDuration : eligible[0]);
    updateSummary();
  }
  function quote() {
    const service = chosenService();
    const duration = Number($('duration').value);
    const offer = chosenOffer();
    const regular = service?.prices[duration];
    if (!Number.isFinite(regular)) return null;
    if (isPromo(offer) && duration !== 90) return null;
    const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
    const bonus = offer === 'standard' && christmas && today <= christmas.endsOn && duration >= christmas.minMinutes
      ? christmas.bonusMinutes : 0;
    return { service, duration, bonus, offer, amount: isPromo(offer) ? PROMOS[offer].price : regular };
  }
  function updateSummary() {
    const q = quote();
    if (!q) return;
    $('summaryService').textContent = 'Massage au choix';
    $('summaryDuration').textContent = q.bonus ? q.duration + ' min + ' + q.bonus + ' min offertes · ' + (q.duration + q.bonus) + ' minutes au total' : q.duration + ' min';
    $('summaryOffer').textContent = isPromo(q.offer) ? PROMOS[q.offer].label
      : q.bonus ? 'Offre de fin d’année : +30 minutes' : 'Tarif habituel';
    $('summaryTotal').textContent = q.amount + '.–';
    renderCertificate({ ...q });
  }
  function updatePersonalization() {
    $('recipientField').hidden = $('recipientMode').value !== 'gift';
    $('senderField').hidden = $('recipientMode').value !== 'gift';
    $('senderName').placeholder = $('fullName').value.trim() || 'Votre nom';
    $('dedicationField').hidden = $('dedicationMode').value !== 'custom';
    $('dedication').setCustomValidity('');
    updateSummary();
  }
  function checkEmails() {
    const email = $('email').value.trim();
    // L'adresse est confirmée par le code envoyé : plus besoin de la saisir deux fois.
    if (!email) {
      $('emailError').textContent = '';
      return false;
    }
    if (!$('email').checkValidity()) {
      $('emailError').textContent = 'Veuillez saisir une adresse e-mail valide.';
      return false;
    }
    $('emailError').textContent = '';
    return true;
  }
  function initializeWorldPhoneSelector() {
    const lib = window.libphonenumber;
    if (!lib?.getCountries || !lib?.getCountryCallingCode || !lib?.parsePhoneNumberFromString) {
      $('phoneError').textContent = 'Validation internationale momentanément indisponible.';
      return false;
    }
    const names = new Intl.DisplayNames(['fr'], { type: 'region' });
    const options = lib.getCountries().map(code => ({
      code,
      name: names.of(code) || code,
      callingCode: lib.getCountryCallingCode(code),
    })).sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    $('countryCode').replaceChildren(...options.map(item =>
      Object.assign(option(item.code, '+' + item.callingCode), { title: item.name })
    ));
    $('countryCode').value = 'CH';
    return true;
  }
  function validatedPhoneE164() {
    const lib = window.libphonenumber;
    if (!lib?.parsePhoneNumberFromString) return null;
    const raw = $('phone').value.trim();
    if (!raw) return null;
    try {
      const number = lib.parsePhoneNumberFromString(raw, $('countryCode').value);
      return number?.isValid() ? number.number : null;
    } catch { return null; }
  }
  function checkPhonePreview() {
    const raw = $('phone').value.trim();
    const formatted = validatedPhoneE164();
    $('phoneError').textContent = raw && !formatted ? 'Numéro incomplet ou invalide pour le pays choisi.' : '';
    return Boolean(formatted);
  }
  // Choisir une occasion règle aussi le modèle du bon (modifiable à l'étape 3).
  const ART = {'saint-valentin-rose':'../fonds/saint-valentin-rose','reveillon-or':'../fonds/reveillon-or','noel-bleu':'../fonds/noel-bleu','noel-or':'../fonds/noel-or','fete-meres-2':'../fonds/fete-meres-2','fete-peres-2':'../fonds/fete-peres-2',printemps:'../fonds/printemps',anniversaire:'../fonds/anniversaire',remerciement:'../fonds/remerciement',noel:'../fonds/noel','saint-valentin':'../fonds/saint-valentin','fete-meres':'../fonds/fete-des-meres','fete-peres':'../fonds/fete-des-peres',mariage:'../fonds/mariage','black-friday':'black-friday',paques:'../fonds/paques',ete:'../fonds/ete',elle:'../fonds/elle',lui:'../fonds/lui',carnaval:'../fonds/carnaval','reveillon-champagne':'../fonds/reveillon-champagne','reveillon-fogos':'../fonds/reveillon-fogos','toute-occasion':'../fonds/toute-occasion'};
  // « Toute occasion » : même visuel que la Cyber Week, au tarif habituel et avec les offres ordinaires.
  const lookOf = choice => choice === 'novembre-bleu' ? 'anniversaire' : choice;
  const SPECIAL_FIT = {
    'black-friday': { Message: [40, 22], Service: [64, 32], Duration: [52, 30], Recipient: [58, 30], Sender: [56, 30] },
  };
  const certificate = $('giftCertificate');
  const certificateFrame = certificate.parentElement;
  function resizeCertificate() {
    certificate.style.transform = 'scale(' + Math.min(1, certificateFrame.clientWidth / 1536) + ')';
  }

  new ResizeObserver(resizeCertificate).observe(certificateFrame);
  resizeCertificate();

  function fitCertificateText() {
    certificate.querySelectorAll('[data-fit]').forEach(node => {
      if (!node.getClientRects().length) return;
      const minimum = Number(node.dataset.min);
      let size = Number(node.dataset.fit);
      node.style.fontSize = size + 'px';
      const content = node.id === 'certificateRecipient' ? node : (node.firstElementChild || node);
      if (node.id === 'certificateRecipient') {
        node.classList.remove('gift-recipient--wrap');
        node.style.whiteSpace = 'nowrap';
      }
      const isSpecialMessage = node.id === 'certificatePromoMessage';
      const isSpecialName = node.classList.contains('gift-special-name');
      if (isSpecialName) node.classList.remove('gift-special-name--wide');
      if (isSpecialMessage) content.style.webkitLineClamp = '';
      const overflows = () => content.scrollHeight > node.clientHeight + 1 || content.scrollWidth > node.clientWidth + 1;
      while (size > minimum && overflows()) {
        size -= 1;
        node.style.fontSize = size + 'px';
      }
      if (isSpecialMessage && overflows()) {
        const lineHeight = parseFloat(getComputedStyle(content).lineHeight);
        // Le PDF utilise aussi une ellipse si le message déborde à la taille minimale.
        content.style.webkitLineClamp = Math.floor(node.clientHeight / lineHeight);
      }
      if (isSpecialName && overflows()) {
        // Le PDF aligne les noms très longs à gauche une fois la taille minimale atteinte.
        node.classList.add('gift-special-name--wide');
      }
      if (node.id === 'certificateRecipient' && overflows()) {
        node.classList.add('gift-recipient--wrap');
        node.style.whiteSpace = 'normal';
        node.style.textAlign = 'left';
        node.style.overflowWrap = 'anywhere';
        node.style.lineHeight = '1.05';
        while (size > 16 && overflows()) {
          size -= 1;
          node.style.fontSize = size + 'px';
        }
      }
    });
  }
  // Aperçu : dates réelles (émission aujourd'hui, usage recommandé 12 mois) au lieu du gabarit JJ.MM.AAAA.
  (function previewDates() {
    const [y, m, day] = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' }).split('-');
    const issued = day + '.' + m + '.' + y, until = day + '.' + m + '.' + (Number(y) + 1);
    certificate.querySelectorAll('.gift-meta b, .gift-meta-value').forEach(n => {
      if (n.textContent !== 'JJ.MM.AAAA') return;
      const before = n.parentElement.textContent.indexOf('avant le') >= 0;
      n.textContent = before ? until : issued;
    });
  })();
  void document.fonts.ready.then(fitCertificateText);

  // Teinte du texte automatique : fond clair -> texte foncé, fond sombre -> texte clair (zone où le texte est posé).
  function applyTone() {
    // luminance relative (linéaire) ; seuil 0,20 = point où le texte foncé et le texte clair ont le même contraste
    const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const img = $('certificateArtwork');
    const paint = () => {
      try {
        const w = img.naturalWidth, h = img.naturalHeight;
        if (!w || !h) return;
        const canvas = document.createElement('canvas');
        canvas.width = 24; canvas.height = 24;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, w * 0.39, h * 0.14, w * 0.5, h * 0.64, 0, 0, 24, 24);
        const data = ctx.getImageData(0, 0, 24, 24).data;
        let sum = 0;
        for (let i = 0; i < data.length; i += 4) sum += lum(data[i], data[i + 1], data[i + 2]);
        const light = sum / (data.length / 4) > 0.3;
        const foot = document.createElement('canvas');
        foot.width = 24; foot.height = 4;
        const wide = certificate.classList.contains('gift-design-anniversaire') || certificate.classList.contains('gift-design-toute-occasion');
        const fx = wide ? 0.04 : 0.27, fw = wide ? 0.8 : 0.58;
        const fctx = foot.getContext('2d', { willReadFrequently: true });
        fctx.drawImage(img, w * fx, h * 0.86, w * fw, h * 0.1, 0, 0, 24, 4);
        const fdata = fctx.getImageData(0, 0, 24, 4).data;
        let fsum = 0;
        for (let i = 0; i < fdata.length; i += 4) fsum += lum(fdata[i], fdata[i + 1], fdata[i + 2]);
        const footLight = fsum / (fdata.length / 4) > 0.3;
        certificate.style.setProperty('--gift-foot', footLight ? '#3a2418' : '#f1e3c0');
        certificate.style.setProperty('--gift-foot-accent', footLight ? '#8a5a10' : '#f2d28a');
        certificate.classList.toggle('gift-tone-light', light);
        certificate.classList.toggle('gift-tone-dark', !light);
      } catch (error) { /* lecture impossible : la teinte prévue pour le modèle reste appliquée */ }
    };
    if (img.complete) paint(); else img.addEventListener('load', paint, { once: true });
  }
  $('certificateArtwork').addEventListener('load', applyTone);

  function certificateDedication(design) {
    const message = $('dedicationMode').value === 'custom'
      ? $('dedication').value.trim()
      : DEFAULT_DEDICATIONS[$('recipientMode').value];
    // Le titre (« Joyeuse Saint-Valentin ») est déjà en haut du bon : la dédicace ne le répète plus.
    return message || '';
  }

  function renderCertificate({service, duration, bonus = 0}) {
    const choice = chosenChoice();
    const design = lookOf(choice);
    const isBlackFriday = design === 'black-friday';
    const isNoel = design === 'noel';
    const special = SPECIAL_FIT[design];
    const isGift = $('recipientMode').value === 'gift';
    const buyerName = $('fullName').value.trim();
    const recipient = isGift ? $('recipient').value.trim() : buyerName;
    const sender = isGift ? ($('senderName').value.trim() || buyerName) : '';
    const message = certificateDedication(choice);
    const version = isNoel ? '3' : '2';
    const artwork = ART_BASE + (ART[design] || ART.anniversaire) + '.webp?v=7';

    certificate.className = 'gift-certificate gift-design-' + design + (isBlackFriday ? '' : ' gift-new');
    certificate.classList.toggle('gift-certificate--has-sender', Boolean(special && sender));
    if ($('certificateArtwork').getAttribute('src') !== artwork) $('certificateArtwork').src = artwork;
    applyTone();
    $('certificateTitle').hidden = isNoel;
    $('certificateNoelTitle').hidden = true;
    $('certificateTitle').textContent = isBlackFriday ? 'BON CADEAU' : (STANDARD_LABELS[design] || STANDARD_LABELS.anniversaire);
    $('certificateStandard').hidden = Boolean(special);
    $('certificateStandardMeta').hidden = Boolean(special);
    $('certificateSpecial').hidden = !special;
    $('certificateSpecialMeta').hidden = !special;

    if (special) {
      Object.entries(special).forEach(([field, [max, min]]) => {
        const node = $('certificatePromo' + field);
        node.dataset.fit = max;
        node.dataset.min = min;
      });
      $('certificatePromoService').firstElementChild.textContent = serviceName(service);
      $('certificatePromoDuration').firstElementChild.textContent = duration + ' minutes';
      $('certificatePromoMessage').firstElementChild.textContent = message;
      $('certificatePromoMessage').hidden = !message;
      $('certificatePromoRule').hidden = !message;
      $('certificatePromoName').textContent = recipient;
      $('certificatePromoRecipient').hidden = !recipient;
      $('certificatePromoSenderName').textContent = sender;
      $('certificatePromoSender').hidden = !sender;
    } else {
      $('certificateOccasion').textContent = $('giftTitle').value.trim() || PDF_OCCASIONS[design] || titles[design];
      const recipientNode = $('certificateRecipient');
      recipientNode.replaceChildren();
      if (recipient) {
        const label = document.createElement('span');
        label.className = 'gift-recipient-label';
        label.textContent = 'Pour :';
        recipientNode.append(label, document.createTextNode(recipient));
      }
      $('certificateSender').textContent = sender ? 'De la part de : ' + sender : '';
      $('certificateSender').hidden = !sender;
      $('certificateDedication').textContent = message;
      $('certificateService').textContent = 'Massage au choix · ' + duration + ' minutes';
    }
    fitCertificateText();
  }
  function syncOffer(resetTitle) {
    const choice = chosenChoice();
    const blackFriday = choice === 'black-friday';
    const direct = directBlackFriday && blackFriday;
    $('offerPanel').hidden = direct;
    $('titleField').hidden = blackFriday || !BACKEND_MODELES_V2;
    $('giftTitle').disabled = blackFriday;
    if (resetTitle) { $('titlePreset').value = '__custom'; $('giftTitle').hidden = false; }
    if (resetTitle) $('giftTitle').value = PDF_OCCASIONS[lookOf(choice)] || titles[lookOf(choice)] || titles[choice] || '';
    ['serviceStep', 'personalizationStep', 'contactStep', 'termsStep'].forEach((id, index) => {
      $(id).textContent = index + (direct ? 1 : 2);
    });
    synchronizeDurations();
    updatePersonalization();
  }
  document.querySelectorAll('input[name="offer"]').forEach(radio => {
    radio.addEventListener('change', () => syncOffer(true));
  });
  // Les offres promotionnelles ne sont visibles que pendant leur période (le serveur le vérifie aussi).
  function showPromo(id, visible) {
    const label = document.querySelector('[data-promo="' + id + '"]');
    if (!label) return;
    label.hidden = !visible;
    if (!visible && label.querySelector('input').checked) document.querySelector('input[name="offer"][value="anniversaire"]').checked = true;
  }
  const swissToday = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
  const promoPreview = /[?&]bf=apercu(&|$)/.test(location.search);
  showPromo('novembre-bleu', false);
  // Grille de modèles : 3 miniatures puis « Voir tous les modèles » ; le modèle choisi reste repéré.
  const modelGrid = $('modelGrid');
  const modelTiles = [...modelGrid.querySelectorAll('.model-tile')].filter(tile => !tile.hidden);
  modelTiles.forEach((tile, index) => tile.classList.toggle('is-extra', index >= 3));
  function markSelectedModel() {
    modelGrid.querySelectorAll('.model-tile').forEach(tile => tile.classList.toggle('is-selected', tile.querySelector('input').checked));
  }
  document.querySelectorAll('input[name="offer"]').forEach(radio => radio.addEventListener('change', markSelectedModel));
  $('modelsToggle').addEventListener('click', () => {
    const open = modelGrid.classList.toggle('expanded');
    $('modelsToggle').setAttribute('aria-expanded', String(open));
    $('modelsToggle').textContent = open ? 'Voir moins de modèles' : 'Voir tous les modèles';
  });
  markSelectedModel();
  $('service').addEventListener('change', synchronizeDurations);
  $('duration').addEventListener('change', updateSummary);
  ['recipientMode', 'dedicationMode'].forEach(id => $(id).addEventListener('change', updatePersonalization));
  $('titlePreset').addEventListener('change', () => {
    const custom = $('titlePreset').value === '__custom';
    if (!custom) $('giftTitle').value = $('titlePreset').value;
    $('giftTitle').hidden = !custom;
    if (custom) $('giftTitle').focus();
    updatePersonalization();
  });
  ['giftTitle', 'recipient', 'senderName', 'dedication', 'fullName'].forEach(id => $(id).addEventListener('input', updatePersonalization));
  $('email').addEventListener('input', checkEmails);
  $('phone').addEventListener('input', checkPhonePreview);
  $('countryCode').addEventListener('change', checkPhonePreview);
  // Checkout stays disabled until backend, signed webhook, email ownership check,
  // consent pages, PDF and transactional delivery are validated in staging.
  const testConfig = window.SERENITY_GIFT_TEST_CONFIG || {};
  const testProjectId = String(testConfig.projectId || '');
  // Never send buyer information to the live clinic Firebase project from this preview.
  const validStagingProject = /^[a-z0-9][a-z0-9-]{3,58}-(test|staging|sandbox)$/.test(testProjectId) &&
    testProjectId !== 'serenity-relax-gestion';
  const hostname = window.location.hostname;
  const localPreview = hostname === 'localhost' || hostname === '127.0.0.1';
  // Seules origines acceptées par le serveur (CORS) : le domaine du site et son www. GitHub Pages redirige vers le domaine, sans paiement possible.
  const liveSite = /^(?:www\.)?serenityrelaxbyjoao\.ch$/.test(hostname);
  const localEmulator = localPreview && testConfig.localEmulator === true &&
    testProjectId.startsWith('demo-') && validStagingProject;
  // Production : seulement sur le site publié, avec le projet de la gestion et mode: 'live' explicite.
  const LIVE_PROJECT = 'serenity-relax-gestion';
  const liveMode = testConfig.mode === 'live' && testProjectId === LIVE_PROJECT && liveSite;
  const TERMS_VERSION = typeof testConfig.termsVersion === 'string' ? testConfig.termsVersion : '2026-11-21-draft';
  const base = liveMode
    ? 'https://europe-west6-' + LIVE_PROJECT + '.cloudfunctions.net/'
    : localEmulator
    ? 'http://127.0.0.1:5007/' + testProjectId + '/europe-west6/'
    : validStagingProject
    ? 'https://europe-west6-' + testProjectId + '.cloudfunctions.net/'
    : '';
  const CHECKOUT_TEST = Object.freeze({
    enabled: liveMode ? testConfig.enabled === true
      : testConfig.enabled === true && validStagingProject && !liveSite &&
        (testConfig.localEmulator !== true || localEmulator),
    endpoint: base + 'createGiftCheckoutTest',
    catalogEndpoint: base + 'getGiftCatalogTest',
    sendCodeEndpoint: base + 'requestGiftEmailCodeTest',
    confirmCodeEndpoint: base + 'confirmGiftEmailCodeTest',
  });
  let verifiedEmail = '';
  let emailProof = '';
  let catalogReady = false;
  async function sendEmailCodeTest() {
    if (!CHECKOUT_TEST.enabled || !CHECKOUT_TEST.sendCodeEndpoint || !checkEmails()) return;
    $('sendEmailCode').disabled = true;
    $('emailVerifyStatus').textContent = 'Envoi du code…';
    try {
      const result = await fetch(CHECKOUT_TEST.sendCodeEndpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: $('email').value.trim(), emailConfirmation: $('email').value.trim() }),
      });
      if (!result.ok) throw new Error((await result.json()).error || 'Envoi impossible.');
      $('emailVerifyStatus').textContent = 'Consultez votre messagerie et saisissez le code à 6 chiffres.';
      $('confirmEmailCode').disabled = false;
    } catch (error) {
      $('emailVerifyStatus').textContent = error instanceof Error ? error.message : 'Envoi impossible.';
    } finally {
      $('sendEmailCode').disabled = !CHECKOUT_TEST.enabled;
    }
  }
  async function confirmEmailCodeTest() {
    if (!CHECKOUT_TEST.enabled || !CHECKOUT_TEST.confirmCodeEndpoint || !checkEmails()) return;
    $('confirmEmailCode').disabled = true;
    const email = $('email').value.trim();
    const emailConfirmation = email;
    try {
      const result = await fetch(CHECKOUT_TEST.confirmCodeEndpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email, emailConfirmation,
          code: $('emailCode').value.trim(),
        }),
      });
      const confirmation = await result.json();
      if (!result.ok || typeof confirmation.emailProof !== 'string') {
        throw new Error(confirmation.error || 'Code incorrect.');
      }
      if ($('email').value.trim() !== email) return;
      verifiedEmail = email.toLowerCase();
      emailProof = confirmation.emailProof;
      $('emailVerifyStatus').textContent = 'Adresse e-mail vérifiée.';
      $('checkout').disabled = !catalogReady;
      $('checkout').textContent = liveMode ? 'Procéder au paiement' : 'Payer avec Stripe (test)';
    } catch (error) {
      verifiedEmail = '';
      emailProof = '';
      $('emailVerifyStatus').textContent = error instanceof Error ? error.message : 'Vérification impossible.';
      $('confirmEmailCode').disabled = false;
    }
  }
  $('sendEmailCode').addEventListener('click', () => { void sendEmailCodeTest(); });
  $('confirmEmailCode').addEventListener('click', () => { void confirmEmailCodeTest(); });
  ['email'].forEach(id => $(id).addEventListener('input', () => {
    verifiedEmail = '';
    emailProof = '';
    $('checkout').disabled = true;
    $('checkout').textContent = 'Vérifiez votre adresse e-mail pour continuer';
    $('emailVerifyStatus').textContent = 'Adresse e-mail à vérifier.';
  }));
  async function startCheckoutTest() {
    if (!CHECKOUT_TEST.enabled || !CHECKOUT_TEST.endpoint || !catalogReady || !emailProof) return;
    const q = quote();
    // Réponse obligatoire, accord libre ; elle ne concerne que l'acheteur.
    // Page anglaise (en pause) : la question n'y figure pas, aucune réponse n'est envoyée.
    const newsletterChoice = document.querySelector('input[name="newsletterChoice"]:checked')?.value || undefined;
    if ($('newsletterError')) $('newsletterError').textContent = newsletterChoice ? '' : 'Merci de sélectionner « Oui » ou « Non » pour continuer.';
    const firstMissing = $('giftForm').querySelector('input:invalid,select:invalid,textarea:invalid');
    if (firstMissing && firstMissing.name === 'newsletterChoice') {
      // Message du site, sous la question : la bulle du navigateur cacherait la réponse « Non ».
      firstMissing.focus();
      return;
    }
    if (!q || !checkEmails() || !$('giftForm').reportValidity() || !$('acceptTerms').checked ||
        verifiedEmail !== $('email').value.trim().toLowerCase()) return;
    const phoneE164 = validatedPhoneE164();
    if (!phoneE164) {
      $('phoneError').textContent = 'Veuillez vérifier le pays et le numéro de téléphone.';
      return;
    }
    const recipientMode = $('recipientMode').value;
    if (recipientMode === 'gift' && !$('recipient').value.trim()) {
      $('recipient').focus();
      return;
    }
    const model = chosenChoice();
    const dedication = certificateDedication(model);
    if (dedication.length > 300) {
      $('dedication').setCustomValidity('Le message doit comporter 300 caractères maximum.');
      $('dedication').reportValidity();
      return;
    }
    $('checkout').disabled = true;
    $('checkout').textContent = 'Ouverture du paiement sécurisé…';
    try {
      const response = await fetch(CHECKOUT_TEST.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: q.service.id,
          durationMinutes: q.duration,
          offerId: q.offer,
          buyerName: $('fullName').value.trim(),
          email: $('email').value.trim(),
          emailConfirmation: $('email').value.trim(),
          phoneE164,
          emailProof,
          recipientMode,
          recipient: $('recipient').value.trim(),
          senderName: recipientMode === 'gift' ? $('senderName').value.trim() : '',
          design: model === 'novembre-bleu' ? 'anniversaire' : model,
          dedication,
          title: $('giftTitle').value.trim().slice(0, 40),
          acceptedTerms: true,
          newsletterChoice,
          acceptedTermsVersion: TERMS_VERSION,
          lang: 'fr',
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Paiement indisponible.');
      const redirect = new URL(result.checkoutUrl);
      if (redirect.protocol !== 'https:' || redirect.hostname !== 'checkout.stripe.com') {
        throw new Error('Adresse de paiement non reconnue.');
      }
      location.assign(redirect.href);
    } catch (error) {
      $('checkout').textContent = error instanceof Error ? error.message : 'Paiement indisponible.';
      $('checkout').disabled = false;
    }
  }
  document.querySelectorAll('input[name="newsletterChoice"]').forEach(radio => radio.addEventListener('change', () => { $('newsletterError').textContent = ''; }));
  $('checkout').addEventListener('click', () => { void startCheckoutTest(); });
  $('giftForm').addEventListener('submit', event => event.preventDefault());
  async function loadCatalogWhenConfigured() {
    if (!CHECKOUT_TEST.enabled || !CHECKOUT_TEST.catalogEndpoint) return;
    try {
      const response = await fetch(CHECKOUT_TEST.catalogEndpoint, { method: 'GET', cache: 'no-store' });
      if (!response.ok) throw new Error('Catalogue indisponible.');
      const catalogue = await response.json();
      if (!Array.isArray(catalogue.services) || catalogue.currency !== 'chf') {
        throw new Error('Catalogue invalide.');
      }
      services = catalogue.services.filter(item =>
        item && typeof item.id === 'string' && typeof item.name === 'string' &&
        item.prices && typeof item.prices === 'object'
      );
      if (!services.length) throw new Error('Aucune prestation disponible.');
      const campaign = catalogue.offers?.christmas;
      christmas = campaign?.enabled === true && campaign.bonusMinutes === 30 ? campaign : null;
      document.querySelectorAll('[data-christmas-gift]').forEach(node => { node.hidden = !christmas; });
      fillServices();
      if (Array.isArray(catalogue.offers?.blackFriday?.serviceIds)) blackFridayIds = catalogue.offers.blackFriday.serviceIds;
      const previousChoice = chosenChoice();
      showPromo('novembre-bleu', catalogue.offers?.novembreBleu?.enabled === true);
      syncOffer(previousChoice !== chosenChoice());
      // En décembre, « Noël » est proposé d'office ; un choix déjà fait par la personne n'est jamais remplacé.
      const noel = document.querySelector('input[name="offer"][value="noel-or"]');
      if (christmas && noel && !noel.disabled && !occasionChosen && !directBlackFriday && chosenChoice() === 'anniversaire'
        && new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' }) <= christmas.endsOn) {
        noel.checked = true;
        noel.dispatchEvent(new Event('change', { bubbles: true }));
      }
      catalogReady = true;
      $('checkout').disabled = !emailProof;
    } catch (error) {
      $('checkout').disabled = true;
      $('checkout').textContent = 'Tarifs indisponibles, réessayez plus tard';
      console.warn('Impossible de charger les tarifs officiels', error);
    }
  }
  fillServices();
  initializeWorldPhoneSelector();
  $('sendEmailCode').disabled = !CHECKOUT_TEST.enabled;
  if (CHECKOUT_TEST.enabled) {
    $('previewTerms').textContent = liveMode ? '' : 'Aperçu de test. Utilisez uniquement une carte de test Stripe.';
    $('checkout').textContent = 'Vérifiez votre adresse e-mail pour continuer';
    $('checkoutStatus').textContent = liveMode
      ? 'Paiement sécurisé par Stripe. Le bon cadeau en PDF est envoyé à votre adresse e-mail (pas directement au destinataire) dès la confirmation du paiement.'
      : 'Le PDF est envoyé après confirmation du paiement simulé.';
  }
  const requested = new URLSearchParams(window.location.search).get('offre');
  const requestedInput = requested && document.querySelector('input[name="offer"][value="' + CSS.escape(requested) + '"]');
  if (requestedInput && !requestedInput.closest('label').hidden) { requestedInput.checked = true; occasionChosen = true; }
  // Choix faits sur l'accueil (?service=…&duree=…&pour=offrir) : valeurs du catalogue seulement, modifiables ici.
  const link = new URLSearchParams(window.location.search);
  const linkedService = services.find(item => item.id === link.get('service'));
  if (linkedService) $('service').value = linkedService.id;
  if (link.get('pour') === 'offrir') $('recipientMode').value = 'gift';
  syncOffer(true);
  if (linkedService && linkedService.prices[link.get('duree')]) { $('duration').value = link.get('duree'); updateSummary(); }
  void loadCatalogWhenConfigured();
})();
