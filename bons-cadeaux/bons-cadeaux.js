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
    { id: 'signature', name: 'Serenity Signature', prices: { 90: 170, 120: 220 } },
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
  const PDF_OCCASIONS = {
    'fete-meres': 'Bonne fête Maman',
    'fete-peres': 'Bonne fête Papa',
    mariage: 'Félicitations',
  };
  const DEFAULT_DEDICATIONS = {
    gift: 'Parce que vous méritez, vous aussi, de prendre soin de vous.\nUn moment de détente, rien que pour vous.',
    self: 'Parce que vous méritez, vous aussi, de prendre soin de vous.\nUn moment de détente, rien que pour vous.',
  };
  const $ = id => document.getElementById(id);
  // Étape 1 : offres promotionnelles (prix fixe pour 90 min) ou occasions au tarif habituel.
  const PROMOS = { 'black-friday': { price: 90, label: 'Cyber Week' }, 'novembre-bleu': { price: 110, label: 'Novembre Bleu' } };
  const directBlackFriday = new URLSearchParams(location.search).get('offre') === 'black-friday';
  const titles = {
    anniversaire: 'Joyeux anniversaire', noel: '',
    'saint-valentin': 'Joyeuse Saint-Valentin', 'fete-meres': 'Joyeuse fête des Mères',
    'fete-peres': 'Joyeuse fête des Pères', mariage: 'Félicitations pour votre mariage',
    remerciement: 'Pour dire merci', 'novembre-bleu': 'Novembre Bleu', 'black-friday': 'Cyber Week', 'toute-occasion': '',
  };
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
    $('summaryService').textContent = serviceName(q.service);
    $('summaryDuration').textContent = q.bonus ? q.duration + ' min + ' + q.bonus + ' min offertes · ' + (q.duration + q.bonus) + ' minutes au total' : q.duration + ' min';
    $('summaryOffer').textContent = isPromo(q.offer) ? PROMOS[q.offer].label
      : q.bonus ? 'Offre de décembre : +30 minutes' : 'Tarif habituel';
    $('summaryTotal').textContent = q.amount + ' CHF';
    renderCertificate({ ...q, duration: q.duration + q.bonus });
  }
  function updatePersonalization() {
    $('recipientField').hidden = $('recipientMode').value !== 'gift';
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
      option(item.code, item.name + ' (+' + item.callingCode + ')')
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
  const ART = {anniversaire:'anniversaire',remerciement:'anniversaire',noel:'noel','saint-valentin':'saint-valentin','fete-meres':'fete-des-meres','fete-peres':'fete-des-peres',mariage:'mariage','black-friday':'black-friday'};
  // « Toute occasion » : même visuel que la Cyber Week, au tarif habituel et avec les offres ordinaires.
  const lookOf = choice => choice === 'novembre-bleu' ? 'anniversaire' : choice === 'toute-occasion' ? 'black-friday' : choice;
  const SPECIAL_FIT = {
    noel: { Message: [38, 22], Service: [60, 32], Duration: [46, 28], Recipient: [48, 26], Sender: [34, 20] },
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
      const content = node.firstElementChild || node;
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

  function certificateDedication(design) {
    const message = $('dedicationMode').value === 'custom'
      ? $('dedication').value.trim()
      : DEFAULT_DEDICATIONS[$('recipientMode').value];
    // Les modèles à titre fixe n'impriment que la dédicace sous le titre.
    const title = SPECIAL_FIT[lookOf(design)] ? '' : $('giftTitle').value.trim();
    return [title, message].filter(Boolean).join('\n');
  }

  function renderCertificate({service, duration}) {
    const choice = chosenChoice();
    const design = lookOf(choice);
    const isBlackFriday = design === 'black-friday';
    const isNoel = design === 'noel';
    const special = SPECIAL_FIT[design];
    const isGift = $('recipientMode').value === 'gift';
    const buyerName = $('fullName').value.trim();
    const recipient = isGift ? $('recipient').value.trim() : buyerName;
    const sender = isGift ? buyerName : '';
    const message = certificateDedication(choice);
    const version = isNoel ? '3' : '2';
    const artwork = ART_BASE + (ART[design] || 'anniversaire') + '.webp?v=' + version;

    certificate.className = 'gift-certificate gift-design-' + design;
    certificate.classList.toggle('gift-certificate--has-sender', Boolean(special && sender));
    if ($('certificateArtwork').getAttribute('src') !== artwork) $('certificateArtwork').src = artwork;
    $('certificateTitle').hidden = isNoel;
    $('certificateNoelTitle').hidden = !isNoel;
    $('certificateTitle').textContent = isBlackFriday ? 'BON CADEAU' : (STANDARD_LABELS[design] || STANDARD_LABELS.anniversaire);
    $('certificateBlackFriday').hidden = !isBlackFriday;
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
      $('certificateOccasion').textContent = PDF_OCCASIONS[design] || titles[design];
      $('certificateRecipient').textContent = recipient;
      $('certificateDedication').textContent = message;
      $('certificateService').textContent = 'Soin offert · ' + serviceName(service) + ' · ' + duration + ' minutes';
    }
    fitCertificateText();
  }
  function syncOffer(resetTitle) {
    const choice = chosenChoice();
    const blackFriday = choice === 'black-friday';
    const direct = directBlackFriday && blackFriday;
    $('offerPanel').hidden = direct;
    $('directOffer').hidden = !direct;
    $('offerUnavailable').hidden = !directBlackFriday || blackFriday;
    $('titleField').hidden = Boolean(SPECIAL_FIT[lookOf(choice)]);
    $('giftTitle').disabled = Boolean(SPECIAL_FIT[lookOf(choice)]);
    if (resetTitle) $('giftTitle').value = titles[choice];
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
  showPromo('black-friday', promoPreview || (swissToday >= '2026-11-25' && swissToday <= '2026-12-06'));
  showPromo('novembre-bleu', false);
  $('service').addEventListener('change', synchronizeDurations);
  $('duration').addEventListener('change', updateSummary);
  ['recipientMode', 'dedicationMode'].forEach(id => $(id).addEventListener('change', updatePersonalization));
  ['giftTitle', 'recipient', 'dedication', 'fullName'].forEach(id => $(id).addEventListener('input', updatePersonalization));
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
  const liveSite = /^(?:[a-z0-9-]+\.)*(?:serenityrelaxbyjoao\.ch|serenityrelaxbyjoao\.github\.io)$/.test(hostname);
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
      $('dedication').setCustomValidity('Le titre et le message doivent totaliser 300 caractères maximum.');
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
          design: model === 'novembre-bleu' ? 'anniversaire' : model,
          dedication,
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
      showPromo('black-friday', catalogue.offers?.blackFriday?.enabled === true);
      showPromo('novembre-bleu', catalogue.offers?.novembreBleu?.enabled === true);
      syncOffer(previousChoice !== chosenChoice());
      // En décembre, « Noël » est proposé d'office ; un choix déjà fait par la personne n'est jamais remplacé.
      const noel = document.querySelector('input[name="offer"][value="noel"]');
      if (christmas && noel && !occasionChosen && !directBlackFriday && chosenChoice() === 'anniversaire'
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
