/* Accueil, « Offrez un moment de bien-être » : aperçu du vrai modèle de bon (bons-cadeaux/gift-certificate.css).
   Les textes et tailles viennent de bons-cadeaux.js ; tests/accueil-blocs.test.cjs vérifie qu'ils restent identiques.
   Rien n'est acheté ici : les choix passent dans le lien vers la page d'achat. */
(function () {
  'use strict';
  var root = document.getElementById('offrir');
  if (!root) return;
  var $ = function (id) { return document.getElementById(id); };
  var LABELS = { anniversaire: 'BON CADEAU · MASSAGE & BIEN-ÊTRE', remerciement: 'BON CADEAU · MASSAGE & BIEN-ÊTRE', 'saint-valentin': 'BON CADEAU · SAINT-VALENTIN', 'fete-meres': 'BON CADEAU · FÊTE DES MÈRES', 'fete-peres': 'BON CADEAU · FÊTE DES PÈRES', mariage: 'BON CADEAU · MARIAGE' };
  var HEADINGS = { anniversaire: 'Joyeux anniversaire', 'saint-valentin': 'Joyeuse Saint-Valentin', 'fete-meres': 'Bonne fête Maman', 'fete-peres': 'Bonne fête Papa', mariage: 'Félicitations', remerciement: 'Pour dire merci' };
  // Titre repris au-dessus de la dédicace, comme sur la page d'achat avant personnalisation.
  var TITLES = { anniversaire: 'Joyeux anniversaire', 'saint-valentin': 'Joyeuse Saint-Valentin', 'fete-meres': 'Joyeuse fête des Mères', 'fete-peres': 'Joyeuse fête des Pères', mariage: 'Félicitations pour votre mariage', remerciement: 'Pour dire merci' };
  var DEDICATION = 'Parce que vous méritez, vous aussi, de prendre soin de vous.\nUn moment de détente, rien que pour vous.';
  var ART = { anniversaire: 'anniversaire', remerciement: 'anniversaire', noel: 'noel', 'saint-valentin': 'saint-valentin', 'fete-meres': 'fete-des-meres', 'fete-peres': 'fete-des-peres', mariage: 'mariage', 'toute-occasion': 'black-friday' };
  // Modèles à titre fixe : Noël, et « Toute occasion » (visuel de la Cyber Week, au tarif habituel).
  var SPECIAL_FIT = { noel: { Message: [38, 22], Service: [60, 32], Duration: [46, 28] }, 'toute-occasion': { Message: [40, 22], Service: [64, 32], Duration: [52, 30] } };
  var production = /^(www\.)?serenityrelaxbyjoao\.ch$/.test(location.hostname);
  var CATALOG = (production ? 'https://europe-west6-serenity-relax-gestion.cloudfunctions.net/' : 'http://127.0.0.1:5007/demo-serenity-gifts-test/europe-west6/') + 'getGiftCatalogTest';
  // Tarifs publiés, remplacés par ceux du serveur dès leur arrivée.
  var services = [
    { id: 'therapeutique', name: 'Massage thérapeutique', prices: { 60: 110, 90: 150 } }, { id: 'sportif', name: 'Massage sportif', prices: { 60: 110, 90: 150 } },
    { id: 'relaxant', name: 'Massage relaxant', prices: { 60: 110, 90: 150 } }, { id: 'thai', name: 'Massage thaï aux huiles', prices: { 60: 110, 90: 150 } },
    { id: 'myofascial', name: 'Libération myofasciale', prices: { 60: 110, 90: 150 } }, { id: 'deep-tissue', name: 'Deep Tissue', prices: { 60: 120, 90: 170 } },
    { id: 'deep-relax', name: 'Deep Relax', prices: { 60: 120, 90: 170 } }, { id: 'drainage', name: 'Drainage lymphatique manuel', prices: { 60: 110 } },
    { id: 'signature', name: 'Serenity Signature', prices: { 60: 120, 90: 170, 120: 220 } }, { id: 'pierres-chaudes', name: 'Massage aux pierres chaudes', prices: { 60: 110, 90: 150 } }
  ];
  var christmas = null, minutes = 60, chosen = false, shown = false;
  var certificate = $('giftCertificate'), frame = certificate.parentElement;
  // Aperçu : dates réelles (émission aujourd’hui, usage recommandé 12 mois) au lieu du gabarit JJ.MM.AAAA.
  (function () {
    var d = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' }).split('-');
    var issued = d[2] + '.' + d[1] + '.' + d[0], until = d[2] + '.' + d[1] + '.' + (Number(d[0]) + 1);
    certificate.querySelectorAll('.gift-meta b, .gift-meta-value').forEach(function (n) {
      if (n.textContent !== 'JJ.MM.AAAA') return;
      n.textContent = n.parentElement.textContent.indexOf('avant le') >= 0 ? until : issued;
    });
  })();

  function current() { return services.filter(function (s) { return s.id === $('hgService').value; })[0] || services[0]; }
  function occasion() { return $('hgOccasion').value; }
  function bonus() {
    var today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
    return christmas && today <= christmas.endsOn && minutes >= christmas.minMinutes ? christmas.bonusMinutes : 0;
  }
  function fit() {
    certificate.querySelectorAll('[data-fit]').forEach(function (node) {
      if (!node.getClientRects().length) return;
      var size = Number(node.dataset.fit), min = Number(node.dataset.min), content = node.firstElementChild || node;
      node.style.fontSize = size + 'px';
      while (size > min && (content.scrollHeight > node.clientHeight + 1 || content.scrollWidth > node.clientWidth + 1)) node.style.fontSize = --size + 'px';
    });
  }
  function certificateText(service, total) {
    var o = occasion(), noel = o === 'noel', special = SPECIAL_FIT[o], gold = o === 'toute-occasion';
    certificate.className = 'gift-certificate gift-design-' + (gold ? 'black-friday' : o);
    if (shown) {
      var art = '/bons-cadeaux/artwork/' + ART[o] + '.webp?v=' + (noel ? '3' : '2');
      if ($('certificateArtwork').getAttribute('src') !== art) $('certificateArtwork').src = art;
    }
    $('certificateTitle').hidden = noel; $('certificateNoelTitle').hidden = !noel;
    $('certificateStandard').hidden = $('certificateStandardMeta').hidden = Boolean(special);
    $('certificateSpecial').hidden = $('certificateSpecialMeta').hidden = !special;
    $('certificateBlackFriday').hidden = !gold;
    if (gold) $('certificateTitle').textContent = 'BON CADEAU';
    if (special) {
      Object.keys(special).forEach(function (k) { var n = $('certificatePromo' + k); n.dataset.fit = special[k][0]; n.dataset.min = special[k][1]; });
      $('certificatePromoService').firstElementChild.textContent = service.name;
      $('certificatePromoDuration').firstElementChild.textContent = total + ' minutes';
      $('certificatePromoMessage').firstElementChild.textContent = DEDICATION;
    } else {
      $('certificateTitle').textContent = LABELS[o];
      $('certificateOccasion').textContent = HEADINGS[o];
      $('certificateDedication').textContent = TITLES[o] + '\n' + DEDICATION;
      $('certificateService').textContent = 'Soin offert · ' + service.name + ' · ' + total + ' minutes';
    }
    fit();
  }
  function render() {
    var service = current(), durations = Object.keys(service.prices).map(Number), box = $('hgDurations');
    if (durations.indexOf(minutes) < 0) minutes = durations[0];
    var extra = bonus(), had = box.contains(document.activeElement);
    box.textContent = '';
    durations.forEach(function (d) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'hb-chip'; b.textContent = d + ' min';
      b.setAttribute('aria-pressed', d === minutes ? 'true' : 'false');
      b.onclick = function () { minutes = d; render(); };
      box.appendChild(b);
      if (had && d === minutes) b.focus({ preventScroll: true });
    });
    $('hgPrice').textContent = service.prices[minutes] + ' CHF';
    $('hgBonus').textContent = extra ? minutes + ' min + ' + extra + ' min offertes · ' + (minutes + extra) + ' minutes au total' : minutes + ' minutes';
    $('hgGo').href = '/bons-cadeaux/?' + new URLSearchParams({ offre: occasion(), service: service.id, duree: String(minutes), pour: 'offrir' }) + '#acheter';
    certificateText(service, minutes + extra);
  }
  function fillServices() {
    var keep = $('hgService').value || 'relaxant';
    $('hgService').replaceChildren.apply($('hgService'), services.map(function (s) { return new Option(s.name, s.id); }));
    $('hgService').value = services.some(function (s) { return s.id === keep; }) ? keep : services[0].id;
  }
  async function start() {
    shown = true; render();
    try {
      var c = await fetch(CATALOG, { cache: 'no-store', credentials: 'omit' }).then(function (r) { return r.json(); });
      if (c.currency !== 'chf' || !Array.isArray(c.services) || !c.services.length) return;
      services = c.services;
      var campaign = c.offers && c.offers.christmas;
      christmas = campaign && campaign.enabled === true && campaign.bonusMinutes === 30 ? campaign : null;
      fillServices();
      // Pendant l'offre de Noël, « Noël » est proposé d'office, comme sur la page d'achat ; un choix déjà fait est gardé.
      if (!chosen && bonus()) $('hgOccasion').value = 'noel';
      render();
    } catch (e) { /* les tarifs publiés restent affichés ; la page d'achat relit ceux du serveur */ }
  }
  root.addEventListener('change', function (e) { if (e.target.name === 'hgOccasion') chosen = true; render(); });
  new ResizeObserver(function () { certificate.style.transform = 'scale(' + frame.clientWidth / 1536 + ')'; }).observe(frame);
  fillServices(); render();
  document.fonts.ready.then(fit);
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (x) { if (x.some(function (i) { return i.isIntersecting; })) { seen.disconnect(); start(); } }, { rootMargin: '900px 0px' });
    seen.observe(root);
  } else start();
}());
