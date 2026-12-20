/* Serenity & Relax · Bons cadeaux · aperçu non transactionnel */
(() => {
  'use strict';
  const EN = document.documentElement.lang === 'en';
  const L = (fr, en) => (EN ? en : fr);
  const ART_BASE = '/bons-cadeaux/artwork/';
  const SERVICE_EN = { therapeutique: 'Therapeutic massage', sportif: 'Sports massage', relaxant: 'Relaxing massage', thai: 'Thai oil massage', myofascial: 'Myofascial release', 'deep-tissue': 'Deep Tissue', 'deep-relax': 'Deep Relax', drainage: 'Manual lymphatic drainage', signature: 'Serenity Signature', 'pierres-chaudes': 'Hot stone massage' };
  const serviceName = service => (EN && SERVICE_EN[service.id]) || service.name;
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
    anniversaire: L('BON CADEAU · MASSAGE & BIEN-ÊTRE', 'GIFT VOUCHER · MASSAGE & WELLNESS'),
    remerciement: L('BON CADEAU · MASSAGE & BIEN-ÊTRE', 'GIFT VOUCHER · MASSAGE & WELLNESS'),
    'saint-valentin': L('BON CADEAU · SAINT-VALENTIN', 'GIFT VOUCHER · VALENTINE’S DAY'),
    'fete-meres': L('BON CADEAU · FÊTE DES MÈRES', 'GIFT VOUCHER · MOTHER’S DAY'),
    'fete-peres': L('BON CADEAU · FÊTE DES PÈRES', 'GIFT VOUCHER · FATHER’S DAY'),
    mariage: L('BON CADEAU · MARIAGE', 'GIFT VOUCHER · WEDDING'),
  };
  const PDF_OCCASIONS = {
    'fete-meres': L('Bonne fête Maman', 'Happy Mother’s Day'),
    'fete-peres': L('Bonne fête Papa', 'Happy Father’s Day'),
    mariage: L('Félicitations', 'Congratulations'),
  };
  const DEFAULT_DEDICATIONS = {
    gift: L('Parce que tu mérites aussi de prendre soin de toi.\nUn moment de détente, rien que pour toi.', 'Because you deserve to look after yourself too.\nA moment of relaxation, just for you.'),
    self: L('Parce que je mérite aussi de prendre soin de moi.\nUn moment de détente, rien que pour moi.', 'Because I deserve to look after myself too.\nA moment of relaxation, just for me.'),
  };
  const $ = id => document.getElementById(id);
  // Étape 1 : offres promotionnelles (prix fixe pour 90 min) ou occasions au tarif habituel.
  const PROMOS = { 'black-friday': { price: 90, label: 'Cyber Week' }, 'novembre-bleu': { price: 110, label: L('Novembre Bleu', 'Blue November') } };
  const directBlackFriday = new URLSearchParams(location.search).get('offre') === 'black-friday';
  const titles = {
    anniversaire: L('Joyeux anniversaire', 'Happy birthday'), noel: '',
    'saint-valentin': L('Joyeuse Saint-Valentin', 'Happy Valentine’s Day'), 'fete-meres': L('Joyeuse fête des Mères', 'Happy Mother’s Day'),
    'fete-peres': L('Joyeuse fête des Pères', 'Happy Father’s Day'), mariage: L('Félicitations pour votre mariage', 'Congratulations on your wedding'),
    remerciement: L('Juste un remerciement', 'Just a thank you'), 'novembre-bleu': L('Novembre Bleu', 'Blue November'), 'black-friday': 'Cyber Week',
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
    $('duration').replaceChildren(...eligible.map(d => option(String(d), d + L(' minutes', ' minutes'))));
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
    $('summaryDuration').textContent = (q.duration + q.bonus) + ' min' + (q.bonus ? L(' (dont 30 offertes)', ' (30 extra minutes included)') : '');
    $('summaryOffer').textContent = isPromo(q.offer) ? PROMOS[q.offer].label
      : q.bonus ? L('Offre de décembre : +30 minutes', 'December offer: 30 extra minutes') : L('Tarif habituel', 'Regular price');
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
      $('emailError').textContent = L('Veuillez saisir une adresse email valide.', 'Please enter a valid email address.');
      return false;
    }
    $('emailError').textContent = '';
    return true;
  }
  function initializeWorldPhoneSelector() {
    const lib = window.libphonenumber;
    if (!lib?.getCountries || !lib?.getCountryCallingCode || !lib?.parsePhoneNumberFromString) {
      $('phoneError').textContent = L('Validation internationale momentanément indisponible.', 'International number validation is temporarily unavailable.');
      return false;
    }
    const names = new Intl.DisplayNames([EN ? 'en' : 'fr'], { type: 'region' });
    const options = lib.getCountries().map(code => ({
      code,
      name: names.of(code) || code,
      callingCode: lib.getCountryCallingCode(code),
    })).sort((a, b) => a.name.localeCompare(b.name, EN ? 'en' : 'fr'));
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
    $('phoneError').textContent = raw && !formatted ? L('Numéro incomplet ou invalide pour le pays choisi.', 'Phone number incomplete or invalid for the chosen country.') : '';
    return Boolean(formatted);
  }
  // Choisir une occasion règle aussi le modèle du bon (modifiable à l'étape 3).
  const ART = {anniversaire:'anniversaire',remerciement:'anniversaire',noel:'noel','saint-valentin':'saint-valentin','fete-meres':'fete-des-meres','fete-peres':'fete-des-peres',mariage:'mariage','black-friday':'black-friday'};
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
  void document.fonts.ready.then(fitCertificateText);

  function certificateDedication(design) {
    const message = $('dedicationMode').value === 'custom'
      ? $('dedication').value.trim()
      : DEFAULT_DEDICATIONS[$('recipientMode').value];
    // Les modèles à titre fixe n'impriment que la dédicace sous le titre.
    const title = SPECIAL_FIT[design] ? '' : $('giftTitle').value.trim();
    return [title, message].filter(Boolean).join('\n');
  }

  function renderCertificate({service, duration}) {
    const choice = chosenChoice();
    const design = choice === 'novembre-bleu' ? 'anniversaire' : choice;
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
    $('certificateTitle').textContent = isBlackFriday ? L('BON CADEAU', 'GIFT VOUCHER') : (STANDARD_LABELS[design] || STANDARD_LABELS.anniversaire);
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
      $('certificateService').textContent = L('Soin offert · ', 'Treatment offered · ') + serviceName(service) + ' · ' + duration + ' minutes';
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
    $('titleField').hidden = Boolean(SPECIAL_FIT[choice]);
    $('giftTitle').disabled = Boolean(SPECIAL_FIT[choice]);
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
    $('emailVerifyStatus').textContent = L('Envoi du code…', 'Sending the code…');
    try {
      const result = await fetch(CHECKOUT_TEST.sendCodeEndpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: $('email').value.trim(), emailConfirmation: $('email').value.trim() }),
      });
      if (!result.ok) throw new Error((await result.json()).error || L('Envoi impossible.', 'Could not send the code.'));
      $('emailVerifyStatus').textContent = L('Consultez votre messagerie et saisissez le code à 6 chiffres.', 'Check your inbox and enter the 6-digit code.');
      $('confirmEmailCode').disabled = false;
    } catch (error) {
      $('emailVerifyStatus').textContent = error instanceof Error ? error.message : L('Envoi impossible.', 'Could not send the code.');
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
        throw new Error(confirmation.error || L('Code incorrect.', 'Incorrect code.'));
      }
      if ($('email').value.trim() !== email) return;
      verifiedEmail = email.toLowerCase();
      emailProof = confirmation.emailProof;
      $('emailVerifyStatus').textContent = L('Adresse email vérifiée.', 'Email address verified.');
      $('checkout').disabled = !catalogReady;
      $('checkout').textContent = liveMode ? L('Procéder au paiement', 'Proceed to payment') : L('Payer avec Stripe (test)', 'Pay with Stripe (test)');
    } catch (error) {
      verifiedEmail = '';
      emailProof = '';
      $('emailVerifyStatus').textContent = error instanceof Error ? error.message : L('Vérification impossible.', 'Verification failed.');
      $('confirmEmailCode').disabled = false;
    }
  }
  $('sendEmailCode').addEventListener('click', () => { void sendEmailCodeTest(); });
  $('confirmEmailCode').addEventListener('click', () => { void confirmEmailCodeTest(); });
  ['email'].forEach(id => $(id).addEventListener('input', () => {
    verifiedEmail = '';
    emailProof = '';
    $('checkout').disabled = true;
    $('checkout').textContent = L('Vérifiez votre adresse email pour continuer', 'Verify your email address to continue');
    $('emailVerifyStatus').textContent = L('Adresse email à vérifier.', 'Email address to verify.');
  }));
  async function startCheckoutTest() {
    if (!CHECKOUT_TEST.enabled || !CHECKOUT_TEST.endpoint || !catalogReady || !emailProof) return;
    const q = quote();
    // Réponse obligatoire, accord libre ; elle ne concerne que l'acheteur.
    // Page anglaise (en pause) : la question n'y figure pas, aucune réponse n'est envoyée.
    const newsletterChoice = document.querySelector('input[name="newsletterChoice"]:checked')?.value || undefined;
    if ($('newsletterError')) $('newsletterError').textContent = newsletterChoice ? '' : L('Merci de sélectionner « Oui » ou « Non » pour continuer.', 'Please select “Yes” or “No” to continue.');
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
      $('phoneError').textContent = L('Veuillez vérifier le pays et le numéro de téléphone.', 'Please check the country and phone number.');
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
      $('dedication').setCustomValidity(L('Le titre et le message doivent totaliser 300 caractères maximum.', 'The title and message must total 300 characters or fewer.'));
      $('dedication').reportValidity();
      return;
    }
    $('checkout').disabled = true;
    $('checkout').textContent = L('Ouverture du paiement sécurisé…', 'Opening secure payment…');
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
          lang: EN ? 'en' : 'fr',
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || L('Paiement indisponible.', 'Payment unavailable.'));
      const redirect = new URL(result.checkoutUrl);
      if (redirect.protocol !== 'https:' || redirect.hostname !== 'checkout.stripe.com') {
        throw new Error(L('Adresse de paiement non reconnue.', 'Payment address not recognised.'));
      }
      location.assign(redirect.href);
    } catch (error) {
      $('checkout').textContent = error instanceof Error ? error.message : L('Paiement indisponible.', 'Payment unavailable.');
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
      $('checkout').textContent = L('Tarifs indisponibles, réessayez plus tard', 'Prices unavailable, please try again later');
      console.warn('Impossible de charger les tarifs officiels', error);
    }
  }
  fillServices();
  initializeWorldPhoneSelector();
  $('sendEmailCode').disabled = !CHECKOUT_TEST.enabled;
  if (CHECKOUT_TEST.enabled) {
    $('previewTerms').textContent = liveMode ? '' : L('Aperçu de test. Utilisez uniquement une carte de test Stripe.', 'Test preview. Use a Stripe test card only.');
    $('checkout').textContent = L('Vérifiez votre adresse email pour continuer', 'Verify your email address to continue');
    $('checkoutStatus').textContent = liveMode
      ? L('Paiement sécurisé par Stripe. Le bon cadeau en PDF est envoyé à votre adresse e-mail (pas directement au destinataire) dès la confirmation du paiement.', 'Secure payment by Stripe. Your gift voucher is emailed to you (not directly to the recipient) as a PDF as soon as the payment is confirmed.')
      : L('Le PDF est envoyé après confirmation du paiement simulé.', 'The PDF is sent after the simulated payment is confirmed.');
  }
  const requested = new URLSearchParams(window.location.search).get('offre');
  const requestedInput = requested && document.querySelector('input[name="offer"][value="' + CSS.escape(requested) + '"]');
  if (requestedInput && !requestedInput.closest('label').hidden) requestedInput.checked = true;
  syncOffer(true);
  void loadCatalogWhenConfigured();
})();
