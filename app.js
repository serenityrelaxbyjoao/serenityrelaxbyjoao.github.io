/* Serenity & Relax by João — script commun */
(function () {
  var SR = window.SR = window.SR || {};
  var isBookingPage = /\/reservation\/$/.test(location.pathname);
  var ADS = 'AW-18220930952';
  var GA4 = 'G-CCB168JXJR', analyticsStarted = false;
  window['ga-disable-' + GA4] = true;
  var LABELS = { bookingClick: 'bpnfCIP1ho8dEIivtfBD', whatsapp: '97HiCIb1ho8dEIivtfBD', phone: 'Q9zdCPn-jI8dEIivtfBD' };
  var loaded = false;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };

  // Choix du visiteur (consent.js) : « audience » = Google Analytics, « ads » = Google Ads. Absent = refus.
  function getC(purpose) { return window.SRConsent && window.SRConsent.allows(purpose) ? 'yes' : 'no'; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function consentState() {
    var audience = getC('audience') === 'yes' ? 'granted' : 'denied', ads = getC('ads') === 'yes' ? 'granted' : 'denied';
    return { ad_storage: ads, ad_user_data: ads, ad_personalization: 'denied', analytics_storage: audience };
  }
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
  gtag('set', 'ads_data_redaction', true);
  // Adresse sans aucun choix du visiteur (massage, date, heure) pour tous les envois à Google.
  gtag('set', { page_location: location.origin + location.pathname, page_referrer: document.referrer ? document.referrer.split('?')[0].split('#')[0] : '' });
  if (getC('audience') === 'yes' || getC('ads') === 'yes') gtag('consent', 'update', consentState());

  function loadAds() {
    if (loaded) return;
    loaded = true;
    // La bibliothèque Google est téléchargée après l'affichage (première interaction ou 3 s après le chargement).
    // Les événements émis entre-temps restent en file (dataLayer) et partent dès que la bibliothèque arrive.
    var injected = false;
    var inject = function () {
      if (injected) return;
      injected = true;
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ADS;
      document.head.appendChild(s);
    };
    ['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(function (ev) { window.addEventListener(ev, inject, { once: true, passive: true }); });
    if (document.readyState === 'complete') setTimeout(inject, 3000);
    else window.addEventListener('load', function () { setTimeout(inject, 3000); });
    gtag('js', new Date());
    configAds();
  }
  // Google Ads : configuré seulement avec l'accord « publicité » (aucun signal publicitaire sans accord).
  var adsConfigured = false;
  function configAds() {
    if (adsConfigured || getC('ads') !== 'yes') return;
    adsConfigured = true;
    gtag('config', ADS, { page_location: location.origin + location.pathname, page_referrer: document.referrer ? document.referrer.split('?')[0].split('#')[0] : '' });
  }

  function conv(label, extra) {
    if (!loaded || getC('ads') !== 'yes') return;
    var p = { send_to: ADS + '/' + label, transport_type: 'beacon' };
    for (var k in (extra || {})) p[k] = extra[k];
    gtag('event', 'conversion', p);
  }

  // Adresse transmise à Google Analytics : seuls les identifiants d'annonce et de campagne sont gardés (liste fermée), sinon les visites venant d'une annonce sont comptées comme « recherche » ou « direct ».
  var CAMPAIGN_KEYS = /^(gclid|gbraid|wbraid|gad_source|gad_campaignid|utm_source|utm_medium|utm_campaign|utm_term|utm_content|utm_id)$/;
  function campaignUrl() {
    var kept = [];
    try {
      new URLSearchParams(location.search).forEach(function (v, k) {
        if (CAMPAIGN_KEYS.test(k) && /^[A-Za-z0-9\u00C0-\u00FF _.~+|()-]{1,200}$/.test(v)) kept.push(k + '=' + encodeURIComponent(v));
      });
    } catch (e) {}
    return location.origin + location.pathname + (kept.length ? '?' + kept.join('&') : '');
  }

  function startAnalytics() {
    window['ga-disable-' + GA4] = false;
    if (analyticsStarted) return;
    analyticsStarted = true;
    gtag('config', GA4, {
      send_page_view: !isBookingPage,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: campaignUrl(),
      page_referrer: document.referrer ? document.referrer.split('?')[0].split('#')[0] : ''
    });
  }

  // Consentement de base : la bibliothèque Google n'est chargée qu'après un accord (mesure ou publicité), jamais avant.
  function consentGiven() { return getC('audience') === 'yes' || getC('ads') === 'yes'; }
  if (consentGiven()) loadAds();
  if (getC('audience') === 'yes') startAnalytics();

  // Only called after the booking API confirms success. Never pass patient data.
  // value = montant à payer pour la séance en CHF (0 si réglée par un bon cadeau, déjà compté à l'achat).
  var measuredBookings = {};
  SR.trackBooking = function (id, value) {
    if (typeof id !== 'string' || !/^booking-[a-z0-9-]+$/i.test(id) || measuredBookings[id]) return false;
    var consent = getC('audience') === 'yes', adsConsent = getC('ads') === 'yes';
    var key = 'sr-measured-' + id;
    if (consent || adsConsent) { try { if (sessionStorage.getItem(key)) return false; } catch (e) {} }
    measuredBookings[id] = true;
    var safePage = location.origin + '/reservation/';
    var money = (typeof value === 'number' && value >= 0 && value <= 2000) ? { value: value, currency: 'CHF' } : {};
    var ads = { page_location: safePage, page_title: 'Réservation confirmée' };
    for (var m in money) ads[m] = money[m];
    if (!consent && !adsConsent) {
      // Refus ou pas de réponse : rien n’est envoyé (conv ne part qu’avec l’accord « publicité »).
      conv('JmD-CMfCmKYdEIivtfBD', ads);
      return true;
    }
    try { sessionStorage.setItem(key, '1'); } catch (e) {}
    if (adsConsent) ads.transaction_id = id;
    if (!consent) { conv('JmD-CMfCmKYdEIivtfBD', ads); return true; }
    startAnalytics();
    var ga = {
      send_to: GA4,
      event_id: id,
      page_location: safePage,
      page_title: 'Réservation confirmée',
      page_referrer: document.referrer ? document.referrer.split('?')[0].split('#')[0] : ''
    };
    for (var g in money) ga[g] = money[g];
    gtag('event', 'booking_complete', ga);
    conv('JmD-CMfCmKYdEIivtfBD', ads);
    return true;
  };

  // Événements de mesure : jamais sans consentement, seulement des valeurs de catalogue (aucune donnée personnelle).
  SR.event = function (evt, params) {
    if (getC('audience') !== 'yes' || !/^(select_service|booking_start)$/.test(evt)) return false;
    var clean = {};
    if (params && typeof params.service_id === 'string' && /^[a-z0-9-]{1,40}$/.test(params.service_id)) clean.service_id = params.service_id;
    startAnalytics();
    clean.send_to = GA4;
    gtag("event", evt, clean);
    return true;
  };

  function bookingUrl(service) {
    var base = '/reservation/?lang=' + 'fr';
    return base + (service ? '&service=' + encodeURIComponent(service) : '');
  }

  function goBooking(service, replaceHistory) {
    var url = bookingUrl(service || '');
    if (replaceHistory) window.location.replace(url);
    else window.location.assign(url);
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/wa\.me|whatsapp\.com/i.test(h)) conv(LABELS.whatsapp);
    else if (/^tel:/i.test(h)) conv(LABELS.phone);
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    var header = $('header'), mbar = $('.mbar');

    function onScroll() {
      if (!header) return;
      header.classList.toggle('solid', window.scrollY > 40 || header.classList.contains('open'));
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    var burger = $('.burger');
    if (burger && header) burger.addEventListener('click', function () {
      var open = header.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
      onScroll();
    });
    $$('.menu a').forEach(function (a) {
      a.addEventListener('click', function () { if (header) header.classList.remove('open'); onScroll(); });
    });

    var lb = $('.lang-btn'), lm = $('.lang-menu');
    function langMenu(open) {
      if (!lb || !lm) return;
      lm.hidden = !open;
      lb.setAttribute('aria-expanded', open);
    }
    if (lb && lm) {
      lb.addEventListener('click', function (e) {
        e.stopPropagation();
        langMenu(lm.hidden);
        if (!lm.hidden) {
          var c = lm.querySelector('[aria-current]') || lm.querySelector('a');
          if (c) c.focus();
        }
      });
      document.addEventListener('click', function (e) {
        if (!lm.hidden && !lm.contains(e.target) && e.target !== lb) langMenu(false);
      });
      document.addEventListener('keydown', function (e) {
        if (lm.hidden) return;
        var list = $$('a', lm), i = list.indexOf(document.activeElement);
        if (!list.length) return;
        if (e.key === 'Escape') { langMenu(false); lb.focus(); }
        else if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1 + list.length) % list.length].focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
      });
      lm.addEventListener('focusout', function (e) {
        if (!lm.contains(e.relatedTarget) && e.relatedTarget !== lb) langMenu(false);
      });
    }

    var bar = $('#cookieBar');
    function syncBar() {
      if (!mbar) return;
      mbar.classList.toggle('hide', !!(bar && !bar.hidden));
    }
    document.addEventListener('sr-consent-bar', syncBar);
    document.addEventListener('sr-consent', function () {
      gtag('consent', 'update', consentState());
      if (consentGiven()) { loadAds(); configAds(); }
      if (getC('audience') === 'yes') startAnalytics(); else window['ga-disable-' + GA4] = true;
    });
    syncBar();

    $$('[data-book]').forEach(function (a) {
      a.setAttribute('href', bookingUrl(a.getAttribute('data-book') || ''));
      a.removeAttribute('target');
      a.removeAttribute('rel');
    });

    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-book]') : null;
      if (!a) return;
      e.preventDefault();
      conv(LABELS.bookingClick);
      SR.event('select_service', { service_id: a.getAttribute('data-book') || '' });
      goBooking(a.getAttribute('data-book') || '');
    });

    function checkHash() {
      if (/^#(reserver|reservar|book|booking|reservation)$/i.test(location.hash)) goBooking('', true);
    }
    checkHash();
    window.addEventListener('hashchange', checkHash);

    var res = $('#guideResult');
    if (res) {
      $$('.need').forEach(function (b) {
        b.addEventListener('click', function () {
          $$('.need').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
          var n = SR.needs && SR.needs[b.getAttribute('data-need')];
          if (!n) return;
          var html = '<p class="intro">' + n.intro + '</p><div class="picks">';
          n.picks.forEach(function (id, i) {
            var s = SR.services && SR.services[id];
            if (!s) return;
            html += '<article class="pick"><span class="tag">' + (i === 0 ? SR.t.best : SR.t.alt) + '</span><h3>' + s.name +
              '</h3><p>' + s.desc + '</p><div class="row"><span class="prices">' + s.prices.map(function (p) { return '<span>' + p + '</span>'; }).join('') +
              '</span><a class="btn small" href="' + bookingUrl(id) + '" data-book="' + id + '">' + SR.t.bookThis + '</a></div></article>';
          });
          res.innerHTML = html + '</div>';
        });
      });
    }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px' });
      $$('.reveal').forEach(function (el) { io.observe(el); });
    } else {
      $$('.reveal').forEach(function (el) { el.classList.add('in'); });
    }
  });
  /* Offre du mois : la carte du hero ouvre une fenêtre avec le détail et le bouton de réservation. */
  document.addEventListener('click', function (e) {
    var dlg = document.getElementById('offer-dialog');
    if (!dlg || !dlg.showModal) return;
    var openBtn = e.target.closest ? e.target.closest('.hero-offer') : null;
    if (openBtn) { dlg.showModal(); return; }
    var closeBtn = e.target.closest ? e.target.closest('.offer-dialog-close') : null;
    if (closeBtn || e.target === dlg) { dlg.close(); }
  });
})();
