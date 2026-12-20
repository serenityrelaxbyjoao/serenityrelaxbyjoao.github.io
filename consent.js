/* Choix des cookies : un seul avis pour tout le site (Google et Meta).
   Deux finalités séparées : « audience » (Google Analytics) et « ads » (Google Ads et Meta).
   Sans réponse ou en cas de refus : rien n'est accordé. Les autres scripts lisent SRConsent et écoutent « sr-consent ». */
(function () {
  'use strict';
  var KEY = 'sr-consent', me = document.currentScript, quiet = !!(me && me.hasAttribute('data-quiet'));
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function stored() {
    var m = /^a([01])p([01])$/.exec(read(KEY) || '');
    if (m) return { audience: m[1] === '1', ads: m[2] === '1' };
    // Ancien refus conservé. Un ancien accord ne couvrait que Google : la question est posée à nouveau.
    if (read('sr-cookies') === 'no' && read('sr-meta') !== 'yes') return { audience: false, ads: false };
    return null;
  }
  var choice = stored(), bar = null, details = null;
  var API = window.SRConsent = {
    answered: function () { return !!choice; },
    allows: function (purpose) { return !!(choice && choice[purpose]); },
    open: function () { show(true); }
  };
  function clear(re) {
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (!re.test(n)) return;
      ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (d) {
        document.cookie = n + '=; Max-Age=0; path=/' + d;
      });
    });
  }
  function clean() {
    if (!API.allows('audience')) clear(/^_ga(_|$)/);
    if (!API.allows('ads')) clear(/^(_gcl_|_gac_|_fbp$|_fbc$)/);
  }
  function emit(name) { document.dispatchEvent(new CustomEvent(name)); }
  function save(audience, ads) {
    choice = { audience: audience, ads: ads };
    try {
      localStorage.setItem(KEY, 'a' + (audience ? 1 : 0) + 'p' + (ads ? 1 : 0));
      localStorage.removeItem('sr-cookies'); localStorage.removeItem('sr-meta');
    } catch (e) {}
    emit('sr-consent');
    clean();
    bar.hidden = true;
    emit('sr-consent-bar');
  }
  var TEXT = {
    fr: { text: 'Avec votre accord, nous utilisons des cookies pour mesurer l’audience du site et l’efficacité de nos publicités. Vous pouvez changer d’avis à tout moment.',
      ok: 'Accepter', no: 'Refuser', more: 'En savoir plus', save: 'Enregistrer mes choix', manage: 'Gérer les cookies',
      audience: 'Mesure d’audience', audienceText: 'Google Analytics compte les visites et les réservations.',
      ads: 'Publicité', adsText: 'Google Ads et Meta (Facebook, Instagram) mesurent si une annonce mène à une réservation ou à l’achat d’un bon cadeau.',
      note: 'En cas de refus, Google ne reçoit que des signaux techniques limités, sans cookies publicitaires. Aucune donnée de santé n’est transmise.', policy: 'Politique de confidentialité' },
    en: { text: 'With your consent, we use cookies to measure visits to the site and how well our advertising works. You can change your mind at any time.',
      ok: 'Accept', no: 'Decline', more: 'Learn more', save: 'Save my choices', manage: 'Cookie settings',
      audience: 'Audience measurement', audienceText: 'Google Analytics counts visits and bookings.',
      ads: 'Advertising', adsText: 'Google Ads and Meta (Facebook, Instagram) measure whether an ad leads to a booking or a gift voucher purchase.',
      note: 'If you decline, Google receives only limited technical signals, without advertising cookies. No health data is sent.', policy: 'Privacy policy (in French)' }
  };
  var CSS = '#cookieBar{position:fixed;box-sizing:border-box;left:16px;right:16px;bottom:16px;z-index:1000;max-width:600px;max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;margin:0 auto;padding:20px;background:#fffdf7;color:#38302a;border:1px solid rgba(138,116,96,.36);border-radius:16px;box-shadow:0 12px 40px rgba(44,72,89,.2);font:400 16px/1.5 Jost,system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left}' +
    '#cookieBar[hidden],#cookieBar [hidden]{display:none}#cookieBar p{margin:0 0 12px;font-size:16px;color:inherit}' +
    '#cookieBar .ck-btns{display:flex;gap:10px}#cookieBar button{font:500 16px/1.2 Jost,system-ui,sans-serif;min-height:48px;margin:0;padding:10px 16px;border-radius:24px;border:1px solid #34586b;background:#fffdf7;color:#2c4859;cursor:pointer;flex:1;width:auto;min-width:0}' +
    '#cookieBar button.ck-ok,#cookieBar button.ck-no{background:#34586b;color:#fffdf7}#cookieBar button.ck-more{display:block;border:0;background:none;width:100%;margin-top:6px;min-height:44px;text-decoration:underline;text-underline-offset:3px}' +
    '#cookieBar label{display:flex;gap:12px;align-items:flex-start;margin:0 0 12px;font:inherit;font-weight:400;color:inherit;cursor:pointer}#cookieBar input{appearance:auto;-webkit-appearance:auto;width:22px;height:22px;min-height:0;margin:2px 0 0;padding:0;flex:none;accent-color:#34586b}' +
    '#cookieBar .ck-details{border-top:1px solid rgba(138,116,96,.36);margin-top:8px;padding-top:16px}#cookieBar .ck-note{font-size:15px;color:#5f544a}#cookieBar a{color:#34586b}#cookieBar button:focus-visible,#cookieBar input:focus-visible,#cookieBar a:focus-visible{outline:3px solid #9b7a3e;outline-offset:2px}';
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function button(cls, id, text, fn) { var b = el('button', cls, text); b.type = 'button'; if (id) b.id = id; b.addEventListener('click', fn); return b; }
  function option(id, title, text) {
    var l = el('label'), i = el('input'), s = el('span'); i.type = 'checkbox'; i.id = id;
    s.appendChild(el('strong', '', title)); s.appendChild(document.createElement('br')); s.appendChild(document.createTextNode(text));
    l.appendChild(i); l.appendChild(s); return l;
  }
  function expand(on) {
    details.hidden = !on;
    bar.querySelector('.ck-more').setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) { document.getElementById('ckAudience').checked = API.allows('audience'); document.getElementById('ckAds').checked = API.allows('ads'); }
  }
  function show(open) {
    bar.hidden = false; expand(!!open);
    if (open) document.getElementById('ckAudience').focus();
    emit('sr-consent-bar');
  }
  document.addEventListener('DOMContentLoaded', function () {
    var T = /^en/i.test(document.documentElement.lang || '') ? TEXT.en : TEXT.fr;
    var st = el('style'); st.textContent = CSS; document.head.appendChild(st);
    bar = document.getElementById('cookieBar');
    if (!bar) { bar = el('div'); bar.id = 'cookieBar'; bar.hidden = true; document.body.appendChild(bar); }
    bar.setAttribute('role', 'dialog'); bar.setAttribute('aria-label', 'Cookies');
    bar.textContent = '';
    bar.appendChild(el('p', '', T.text));
    var btns = el('div', 'ck-btns');
    btns.appendChild(button('ck-no', 'ckNo', T.no, function () { save(false, false); }));
    btns.appendChild(button('ck-ok', 'ckOk', T.ok, function () { save(true, true); }));
    bar.appendChild(btns);
    bar.appendChild(button('ck-more', 'ckMore', T.more, function () { expand(details.hidden); }));
    details = el('div', 'ck-details'); details.id = 'ckDetails'; details.hidden = true;
    details.appendChild(option('ckAudience', T.audience, T.audienceText));
    details.appendChild(option('ckAds', T.ads, T.adsText));
    var note = el('p', 'ck-note', T.note + ' '), a = el('a', '', T.policy);
    a.href = '/conditions.html#cookies'; a.target = '_blank'; a.rel = 'noopener'; note.appendChild(a); details.appendChild(note);
    var sv = el('div', 'ck-btns');
    sv.appendChild(button('', 'ckSave', T.save, function () { save(document.getElementById('ckAudience').checked, document.getElementById('ckAds').checked); }));
    details.appendChild(sv); bar.appendChild(details);
    bar.querySelector('.ck-more').setAttribute('aria-controls', 'ckDetails');
    if (!document.querySelector('[data-cookies]')) {
      var p = el('p'), m = el('a', '', T.manage); p.style.cssText = 'text-align:center;margin:24px 16px;font-size:15px';
      m.href = '#'; m.setAttribute('data-cookies', ''); p.appendChild(m); document.body.appendChild(p);
    }
    document.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-cookies]') : null;
      if (t) { e.preventDefault(); show(true); }
    });
    if (choice) clean(); else if (!quiet) show(false);
  });
})();
