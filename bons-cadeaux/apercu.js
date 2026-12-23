/* Aperçu partagé d'un bon cadeau : même marque, même CSS (gift-certificate.css) et mêmes règles d'ajustement que bons-cadeaux.js.
   Utilisé par la Gestion (iframe) ; tests/apercu-partage.test.cjs vérifie que les tables restent identiques à celles de la page d'achat.
   Paramètres : design, title, recipient, sender, message, service, duration, number, issued, until. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const ART_BASE = '/bons-cadeaux/artwork/';
  const STANDARD_LABELS = {
    anniversaire: 'BON CADEAU · MASSAGE & BIEN-ÊTRE',
    remerciement: 'BON CADEAU · MASSAGE & BIEN-ÊTRE',
    'saint-valentin': 'BON CADEAU · SAINT-VALENTIN',
    'fete-meres': 'BON CADEAU · FÊTE DES MÈRES',
    'fete-peres': 'BON CADEAU · FÊTE DES PÈRES',
    mariage: 'BON CADEAU · MARIAGE',
  };
  const ART = {'saint-valentin-rose':'../fonds/saint-valentin-rose','reveillon-or':'../fonds/reveillon-or','noel-bleu':'../fonds/noel-bleu','noel-or':'../fonds/noel-or','fete-meres-2':'../fonds/fete-meres-2','fete-peres-2':'../fonds/fete-peres-2',printemps:'../fonds/printemps',anniversaire:'../fonds/anniversaire',remerciement:'../fonds/remerciement',noel:'../fonds/noel','saint-valentin':'../fonds/saint-valentin','fete-meres':'../fonds/fete-des-meres','fete-peres':'../fonds/fete-des-peres',mariage:'../fonds/mariage','black-friday':'black-friday',paques:'../fonds/paques',ete:'../fonds/ete',elle:'../fonds/elle',lui:'../fonds/lui',carnaval:'../fonds/carnaval','reveillon-champagne':'../fonds/reveillon-champagne','reveillon-fogos':'../fonds/reveillon-fogos','toute-occasion':'../fonds/toute-occasion'};
  const SPECIAL_FIT = {
    'black-friday': { Message: [40, 22], Service: [64, 32], Duration: [52, 30], Recipient: [58, 30], Sender: [56, 30] },
  };
  const design = ART[q.get('design')] ? q.get('design') : 'anniversaire';
  const isBlackFriday = design === 'black-friday';
  const special = SPECIAL_FIT[design];
  const certificate = $('giftCertificate');
  const frame = certificate.parentElement;

  function resize() { certificate.style.transform = 'scale(' + Math.min(1, frame.clientWidth / 1536) + ')'; }
  new ResizeObserver(resize).observe(frame);
  resize();

  function fit() {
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
      const isMessage = node.id === 'certificatePromoMessage';
      const isName = node.classList.contains('gift-special-name');
      if (isName) node.classList.remove('gift-special-name--wide');
      if (isMessage) content.style.webkitLineClamp = '';
      const overflows = () => content.scrollHeight > node.clientHeight + 1 || content.scrollWidth > node.clientWidth + 1;
      while (size > minimum && overflows()) { size -= 1; node.style.fontSize = size + 'px'; }
      if (isMessage && overflows()) content.style.webkitLineClamp = Math.floor(node.clientHeight / parseFloat(getComputedStyle(content).lineHeight));
      if (isName && overflows()) node.classList.add('gift-special-name--wide');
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

  // Teinte du texte : fond clair -> texte foncé, fond sombre -> texte clair (identique à la page d'achat).
  function tone() {
    const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const img = $('certificateArtwork');
    const paint = () => {
      try {
        const w = img.naturalWidth, h = img.naturalHeight;
        if (!w || !h) return;
        const mean = (sx, sy, sw, sh, cw, ch) => {
          const c = document.createElement('canvas'); c.width = cw; c.height = ch;
          const x = c.getContext('2d', { willReadFrequently: true });
          x.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
          const d = x.getImageData(0, 0, cw, ch).data; let sum = 0;
          for (let i = 0; i < d.length; i += 4) sum += lum(d[i], d[i + 1], d[i + 2]);
          return sum / (d.length / 4);
        };
        const light = mean(w * 0.39, h * 0.14, w * 0.5, h * 0.64, 24, 24) > 0.3;
        const wide = design === 'anniversaire' || design === 'toute-occasion';
        const footLight = mean(w * (wide ? 0.04 : 0.27), h * 0.86, w * (wide ? 0.8 : 0.58), h * 0.1, 24, 4) > 0.3;
        certificate.style.setProperty('--gift-foot', footLight ? '#3a2418' : '#f1e3c0');
        certificate.style.setProperty('--gift-foot-accent', footLight ? '#8a5a10' : '#f2d28a');
        certificate.classList.toggle('gift-tone-light', light);
        certificate.classList.toggle('gift-tone-dark', !light);
      } catch (e) { /* lecture impossible : teinte prévue pour le modèle */ }
    };
    if (img.complete) paint(); else img.addEventListener('load', paint, { once: true });
  }

  const recipient = (q.get('recipient') || '').trim(), sender = (q.get('sender') || '').trim();
  const message = (q.get('message') || '').trim(), service = q.get('service') || 'Massage au choix';
  const duration = q.get('duration') || '60', bonus = Number(q.get('bonus')) || 0;
  certificate.className = 'gift-certificate gift-design-' + design + (isBlackFriday ? '' : ' gift-new');
  certificate.classList.toggle('gift-certificate--has-sender', Boolean(special && sender));
  $('certificateArtwork').src = ART_BASE + ART[design] + '.webp?v=7';
  tone();
  $('certificateNoelTitle').hidden = true;
  $('certificateTitle').textContent = isBlackFriday ? 'BON CADEAU' : (STANDARD_LABELS[design] || 'BON CADEAU');
  $('certificateStandard').hidden = Boolean(special);
  $('certificateStandardMeta').hidden = Boolean(special);
  $('certificateSpecial').hidden = !special;
  $('certificateSpecialMeta').hidden = !special;
  if (special) {
    Object.entries(special).forEach(([field, [max, min]]) => { const n = $('certificatePromo' + field); if (n) { n.dataset.fit = max; n.dataset.min = min; } });
    $('certificatePromoService').firstElementChild.textContent = service;
    $('certificatePromoDuration').firstElementChild.textContent = duration + ' minutes';
    $('certificatePromoMessage').firstElementChild.textContent = message;
    $('certificatePromoMessage').hidden = !message;
    if ($('certificatePromoRule')) $('certificatePromoRule').hidden = !message;
    $('certificatePromoName').textContent = recipient;
    $('certificatePromoRecipient').hidden = !recipient;
    $('certificatePromoSenderName').textContent = sender;
    $('certificatePromoSender').hidden = !sender;
  } else {
    $('certificateOccasion').textContent = (q.get('title') || '').trim() || 'Bon cadeau';
    const r = $('certificateRecipient'); r.replaceChildren();
    if (recipient) {
      const label = document.createElement('span'); label.className = 'gift-recipient-label'; label.textContent = 'Pour :';
      r.append(label, document.createTextNode(recipient));
    }
    $('certificateSender').textContent = sender ? 'De la part de : ' + sender : '';
    $('certificateSender').hidden = !sender;
    $('certificateDedication').textContent = message;
    $('certificateService').textContent = service + ' · ' + duration + ' minutes';
  }
  // Numéro et dates réels du bon (sinon gabarit de la page d'achat).
  const today = new Date().toLocaleDateString('fr-CH', { timeZone: 'Europe/Zurich', day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '.');
  const number = q.get('number') || 'À l’achat', issued = q.get('issued') || today, until = q.get('until');
  const codeEl = certificate.querySelector('.gift-code strong');
  if (codeEl && !q.get('number')) codeEl.textContent = 'À l’achat';
  certificate.querySelectorAll('.gift-meta b, .gift-meta-value').forEach(n => {
    const t = n.textContent;
    const before = n.parentElement.textContent.indexOf('avant le') >= 0;
    if (number && /^APER/.test(t)) n.textContent = number;
    else if (t === 'JJ.MM.AAAA') n.textContent = (before ? until : issued) || t;
    else if (until && t === 'Dans les 12 mois') n.textContent = until;
  });
  void document.fonts.ready.then(fit);
  window.addEventListener('load', fit);
})();
