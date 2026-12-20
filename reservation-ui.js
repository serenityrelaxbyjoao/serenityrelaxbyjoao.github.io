/* Page de réservation « Quiet Luxury » : habillage seulement. Le moteur (prix, disponibilités, codes, bons, envoi)
   reste dans reservation.js, qui transmet ici un état lisible (uiView) sans clé de bon ni jeton de lien. */
(function () {
  'use strict';
  var lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'fr';
  var T = {
    fr: {p1:'Massage',p2:'Jour et heure',p3:'Coordonnées',p4:'Confirmer',s1:'Votre massage',s2:'Jour et heure',s3:'Vos coordonnées',s4:'Confirmer',
      otherDate:'Autre date',aside:'Votre rendez-vous',fine:'Confirmation par e-mail. 7 jours sur 7, sur rendez-vous, selon disponibilités.',
      change:'Changer de massage',prev:'Jours précédents',next:'Jours suivants',days:'Choisir un jour',
      first:'Première date avec des horaires libres : ',noSlots:'Choisissez un autre jour.',pickFirst:'Choisissez d’abord votre massage ci-dessus.',
      parts:['Matin','Après-midi','Soir'],rows:['Massage','Durée','Jour','Heure','Lieu','Total'],todo:'À choisir',free:'dont {n} offertes',
      goTime:'Choisir l’heure',goInfo:'Mes coordonnées',goEnd:'Vérifier',goBook:'Confirmer',
      offerTitle:'{n} minutes offertes',offer:'Ajoutées automatiquement dès {m} minutes, au même prix, pour une séance réalisée jusqu’au {d}. Pour tous les patients, non cumulable.',required:'À compléter',badMail:'Vérifiez votre adresse e-mail.'},
    en: {p1:'Massage',p2:'Day and time',p3:'Your details',p4:'Confirm',s1:'Your massage',s2:'Day and time',s3:'Your details',s4:'Confirm',
      otherDate:'Another date',aside:'Your appointment',fine:'Confirmation by email. 7 days a week, by appointment, subject to availability.',
      change:'Change massage',prev:'Previous days',next:'Next days',days:'Choose a day',
      first:'First date with available times: ',noSlots:'Please choose another day.',pickFirst:'Choose your massage above first.',
      parts:['Morning','Afternoon','Evening'],rows:['Massage','Duration','Day','Time','Location','Total'],todo:'To choose',free:'incl. {n} free',
      goTime:'Choose a time',goInfo:'My details',goEnd:'Review',goBook:'Confirm',
      offerTitle:'{n} minutes free',offer:'Added automatically from {m} minutes, at the same price, for a session taking place by {d}. For all patients, cannot be combined.',required:'Please complete',badMail:'Please check your email address.'}
  }[lang];
  // Textes déjà publiés sur les pages Massages (FR et EN).
  var GROUPS = [
    {t:{fr:'Sur mesure',en:'Tailor-made'},s:{
      signature:{fr:'Mon massage sur mesure, qui associe plusieurs techniques selon vos besoins.',en:'My tailor-made massage, combining several techniques according to your needs.'}}},
    {t:{fr:'Soulager les tensions',en:'Relieve tension'},s:{
      therapeutique:{fr:'Un travail ciblé sur vos zones de tension, adapté à vos besoins du jour.',en:'Targeted work on your areas of tension, adapted to how you feel that day.'},
      sportif:{fr:'Pour préparer ou récupérer après l’effort, avec un travail adapté à votre pratique.',en:'To prepare for or recover after exercise, tailored to your activity.'},
      deep_tissue:{fr:'Des pressions lentes et profondes pour dénouer les tensions installées.',en:'Slow, deep pressure to release long-standing tension.'},
      myofasciale:{fr:'Des pressions lentes et des étirements pour relâcher les tissus tendus.',en:'Slow pressure and stretching to release tight tissue.'}}},
    {t:{fr:'Se détendre',en:'Unwind'},s:{
      relaxant:{fr:'Des gestes enveloppants et un rythme lent pour un vrai moment de détente.',en:'Enveloping strokes and a slow rhythm for a true moment of calm.'},
      deep_relax:{fr:'Une séance de relaxation profonde, pensée pour déconnecter complètement.',en:'A deep relaxation session designed to help you fully switch off.'},
      pierres_chaudes:{fr:'La chaleur des pierres associée au massage pour détendre les muscles.',en:'The warmth of the stones combined with massage to ease tight muscles.'},
      thai:{fr:'Des pressions et des étirements inspirés du massage thaï, réalisés avec de l’huile.',en:'Pressure and stretching inspired by Thai massage, performed with oil.'}}},
    {t:{fr:'Soin spécifique',en:'Specific treatment'},s:{
      drainage:{fr:'Une technique douce et rythmée, en une zone, deux zones ou sur le corps entier.',en:'A gentle, rhythmic technique for one area, two areas or the whole body.'}}}
  ];
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  var root = document.documentElement;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  function goTo(node, block) { if (node) node.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: block || 'start' }); }
  function addDays(iso, n) { var d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function fmt(iso, opt) { return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'fr-CH', Object.assign({ timeZone: 'UTC' }, opt)).format(new Date(iso + 'T12:00:00Z')); }
  function longDate(iso) { return fmt(iso, { weekday: 'long', day: 'numeric', month: 'long' }); }

  var engine = null, view = null, weekStart = '', shownDate = '', reopened = false, listKey = '', weekKey = '';
  var auto = { date: '', tries: 0, touched: false, timer: 0 };

  function render(v) {
    view = v;
    renderServices(); renderOffer(); renderWeek(); renderSlots(); renderSummary(); autoDate();
  }

  // 1. Massage : un seul appui choisit le massage et sa durée ; la liste se replie ensuite sur le choix.
  function renderServices() {
    var v = view, box = $('qlServices');
    var chosen = v.services.filter(function (s) { return s.id === v.serviceId; })[0];
    var open = !chosen || reopened;
    var key = JSON.stringify([v.services, v.serviceId, v.minutes, open]);
    if (key === listKey) return;
    listKey = key;
    box.textContent = '';
    box.className = 'ql-services' + (open ? '' : ' one');
    $('step1').classList.toggle('ql-picked', !open);
    if (!open) {
      var c = card(chosen, false), b = el('button', 'ql-change', T.change);
      b.type = 'button';
      b.onclick = function () {
        reopened = true; renderServices();
        var on = box.querySelector('.ql-pill[aria-pressed=true]') || box.querySelector('.ql-pill');
        if (on) on.focus({ preventScroll: true });
        goTo($('step1'));
      };
      c.appendChild(b); box.appendChild(c);
      return;
    }
    var left = v.services.slice();
    GROUPS.forEach(function (g) {
      var list = Object.keys(g.s).map(function (id) { return left.filter(function (s) { return s.id === id; })[0]; }).filter(Boolean);
      if (!list.length) return;
      box.appendChild(el('h3', 'ql-group', g.t[lang]));
      list.forEach(function (s) { left.splice(left.indexOf(s), 1); box.appendChild(card(s, true)); });
    });
    left.forEach(function (s) { box.appendChild(card(s, true)); });
  }
  function describe(id) {
    for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].s[id]) return GROUPS[i].s[id][lang];
    return '';
  }
  function card(s, pills) {
    var c = el('div', 'ql-card' + (s.id === 'signature' ? ' star' : '') + (s.id === view.serviceId ? ' on' : ''));
    c.appendChild(el('strong', 'ql-name', s.name));
    if (describe(s.id)) c.appendChild(el('span', 'ql-desc', describe(s.id)));
    if (!pills) return c;
    var row = el('div', 'ql-pills');
    s.options.forEach(function (o) {
      var price = o.price != null ? o.price + ' CHF' : '', b = el('button', 'ql-pill');
      b.type = 'button';
      b.appendChild(el('span', '', o.shown + ' min'));
      if (price) b.appendChild(el('b', '', price));
      b.setAttribute('aria-label', s.name + ', ' + o.shown + ' min' + (price ? ', ' + price : ''));
      b.setAttribute('aria-pressed', s.id === view.serviceId && o.minutes === view.minutes ? 'true' : 'false');
      b.onclick = function () { reopened = false; engine.pick(s.id, o.minutes); goTo($('step2')); };
      row.appendChild(b);
    });
    c.appendChild(row);
    return c;
  }
  // Offre automatique en cours, telle que le serveur l'annonce (disparaît seule à sa date de fin).
  function renderOffer() {
    var o = view.offer, p = $('qlOffer');
    p.hidden = !o;
    if (!o) return;
    p.textContent = '';
    p.appendChild(el('strong', '', T.offerTitle.replace('{n}', o.extraMinutes)));
    p.appendChild(el('span', '', T.offer.replace('{m}', o.minMinutes).replace('{d}', fmt(o.end, { day: 'numeric', month: 'long' }))));
  }

  // 2. Jour et heure.
  function renderWeek() {
    var v = view, box = $('qlDays');
    $('qlWeek').hidden = v.shared || !v.min;
    if (v.shared || !v.min) return;
    if (!weekStart || weekStart < v.min) weekStart = v.min;
    if (v.date && v.date !== shownDate && v.date >= v.min && (!v.max || v.date <= v.max)) {
      shownDate = v.date;
      if (v.date < weekStart || v.date > addDays(weekStart, 6)) {
        var gap = Math.round((Date.parse(v.date) - Date.parse(v.min)) / 864e5);
        weekStart = addDays(v.min, gap - gap % 7);
      }
    }
    var key = weekStart + '|' + v.date;
    if (key === weekKey) return;
    weekKey = key;
    var focused = box.contains(document.activeElement);
    box.textContent = '';
    for (var i = 0; i < 7; i++) box.appendChild(day(addDays(weekStart, i)));
    if (focused) { var on = box.querySelector('[aria-pressed=true]'); if (on) on.focus({ preventScroll: true }); }
    $('qlPrev').disabled = weekStart <= v.min;
    $('qlNext').disabled = !!(v.max && addDays(weekStart, 7) > v.max);
  }
  function day(iso) {
    var b = el('button', 'ql-day');
    b.type = 'button';
    b.appendChild(el('span', 'dw', fmt(iso, { weekday: 'short' }).replace('.', '')));
    b.appendChild(el('b', '', String(Number(iso.slice(8)))));
    b.appendChild(el('span', 'dm', fmt(iso, { month: 'short' }).replace('.', '')));
    b.setAttribute('aria-label', longDate(iso));
    b.setAttribute('aria-pressed', iso === view.date ? 'true' : 'false');
    b.disabled = !!(view.max && iso > view.max);
    b.onclick = function () { auto.touched = true; engine.setDate(iso); };
    return b;
  }
  function shift(n) {
    var w = addDays(weekStart, n);
    weekStart = w < view.min ? view.min : w;
    renderWeek();
  }
  // Premier jour libre proposé d'office (au plus 5 jours essayés) ; s'arrête dès que la personne choisit une date.
  function autoDate() {
    var v = view, note = $('qlAuto'), text = '';
    if (!v.serviceId || !v.minutes) text = v.date || v.shared ? '' : T.pickFirst;
    else if (v.shared || v.voucherPending) text = '';
    else if (!v.date && !auto.touched) { if (v.min) later(v.min); }
    else if (!auto.touched && v.date !== auto.date) auto.touched = true;
    else if (!auto.touched && v.slotsState === 'empty') { if (auto.tries < 5) later(addDays(v.date, 1)); else text = T.noSlots; }
    else if (v.slotsState === 'empty') text = T.noSlots;
    else if (!auto.touched && v.slotsState === 'ok') text = T.first + longDate(v.date) + '.';
    if (note.textContent !== text) note.textContent = text;
  }
  function later(d) {
    if (auto.timer || (view.max && d > view.max)) return;
    auto.timer = setTimeout(function () {
      auto.timer = 0;
      if (auto.touched || (view.date && view.date !== auto.date)) return;
      auto.date = d; auto.tries++;
      engine.setDate(d);
    }, 0);
  }
  function renderSlots() {
    var box = $('slots'), last = -1;
    if (view.slotsState !== 'ok' || box.querySelector('.slot-part')) return;
    Array.from(box.querySelectorAll('.slot')).forEach(function (b) {
      var h = b.textContent, part = h < '12:00' ? 0 : h < '18:00' ? 1 : 2;
      if (part !== last) { last = part; box.insertBefore(el('p', 'slot-part', T.parts[part]), b); }
    });
  }

  // Résumé : colonne à droite sur ordinateur, barre en bas sur téléphone. Durée et prix du serveur dès sa réponse.
  function facts() {
    var v = view, q = v.quote;
    var s = v.services.filter(function (x) { return x.id === v.serviceId; })[0];
    var o = s && s.options.filter(function (x) { return x.minutes === v.minutes; })[0];
    return {
      name: s ? s.name : '',
      min: q ? q.totalMinutes + ' min' : o ? o.shown + ' min' : '',
      free: q && q.extraMinutes ? ' (' + T.free.replace('{n}', q.extraMinutes) + ')' : '',
      total: !o ? '' : v.voucherLabel || (q && q.price != null ? q.price : o.price) + ' CHF'
    };
  }
  function missing() {
    return ['firstName', 'lastName', 'email', 'phoneNumber', 'birthDate', 'street', 'zip', 'city', 'country'].filter(function (id) { return !$(id).value.trim(); });
  }
  function renderSummary() {
    var v = view, f = facts(), rows = $('qlRows');
    rows.textContent = '';
    [f.name, f.min + f.free, v.date ? longDate(v.date) : '', v.time || '', v.location, f.total].forEach(function (x, i) {
      var d = el('div', i === 5 ? 'total' : '');
      d.appendChild(el('dt', '', T.rows[i]));
      d.appendChild(el('dd', x ? '' : 'todo', x || T.todo));
      rows.appendChild(d);
    });
    progress();
  }
  // Accords et question newsletter encore sans réponse, dans l’ordre de la page.
  function openConsents() {
    var open = [];
    if (!$('accepted').checked) open.push('accepted');
    if (!$('healthOk').checked) open.push('healthOk');
    if (!document.querySelector('input[name="newsletterChoice"]:checked')) open.push('newsletterChoice');
    return open;
  }
  function progress() {
    if (!view) return;
    var v = view, f = facts();
    var done = [!!(v.serviceId && v.minutes), !!(v.date && v.time), !missing().length, !openConsents().length];
    var current = done.indexOf(false);
    if (current < 0) current = 3;
    Array.from($('qlSteps').children).forEach(function (li, i) {
      li.className = i === current ? 'current' : done[i] ? 'done' : '';
      if (i === current) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    var label = !done[0] ? '' : !done[1] ? T.goTime : !done[2] ? T.goInfo : !done[3] ? T.goEnd : T.goBook;
    $('qlBarGo').textContent = $('qlAsideGo').textContent = label;
    $('qlAsideGo').hidden = !label;
    $('qlBar').hidden = !label || $('bookingCard').hidden;
    var t = $('qlBarText');
    t.textContent = '';
    t.appendChild(el('strong', '', [f.min, f.total].filter(Boolean).join(' · ')));
    t.appendChild(el('span', '', v.time && v.date ? fmt(v.date, { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + v.time : f.name));
  }
  function next() {
    var v = view, m = missing();
    if (!(v.serviceId && v.minutes)) return goTo($('step1'));
    if (!(v.date && v.time)) return goTo($('step2'));
    if (m.length) return goTo($('step3'));
    goTo($('step4'));
    var open = openConsents();
    if (!open.length) return $('submit').click();
    if (view.date && $('accepted').checked) $('submit').click(); // montre la question restée sans réponse
  }

  // Après un refus du formulaire : le premier champ à corriger est montré et signalé, pas seulement le message du bas.
  function flag(id, text) {
    var f = $(id), n = $(id + 'Todo') || el('span', 'ql-todo');
    n.id = id + 'Todo'; n.textContent = text;
    f.setAttribute('aria-invalid', 'true');
    f.setAttribute('aria-describedby', n.id);
    f.parentNode.insertBefore(n, f.nextSibling);
  }
  function unflag(f) {
    var n = f.id && $(f.id + 'Todo');
    if (!n) return;
    n.remove(); f.removeAttribute('aria-invalid'); f.removeAttribute('aria-describedby');
  }
  function showProblems() {
    if (!view || !/error/.test($('msg').className)) return;
    if (!(view.serviceId && view.minutes)) return goTo($('step1'));
    if (!(view.date && view.time)) return goTo($('step2'));
    var m = missing();
    m.forEach(function (id) { if (id !== 'phoneNumber') flag(id, T.required); });
    if (!m.length && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($('email').value.trim())) { flag('email', T.badMail); m = ['email']; }
    if (m.length) { $(m[0]).focus({ preventScroll: true }); return goTo($(m[0]), 'center'); }
    var open = openConsents()[0];
    if (!open) return;
    var target = open === 'newsletterChoice' ? document.querySelector('input[name="newsletterChoice"]') : $(open);
    $('newsletterChoice').classList.toggle('missing', open === 'newsletterChoice');
    target.focus({ preventScroll: true }); goTo(open === 'newsletterChoice' ? $(open) : target, 'center');
  }

  window.SRBookingUI = {
    attach: function (api) { engine = api; },
    render: render,
    done: function () { $('qlBar').hidden = true; $('doneCard').focus({ preventScroll: true }); }
  };

  document.querySelectorAll('[data-ql]').forEach(function (n) { n.textContent = T[n.getAttribute('data-ql')]; });
  $('qlPrev').setAttribute('aria-label', T.prev);
  $('qlNext').setAttribute('aria-label', T.next);
  $('qlDays').setAttribute('aria-label', T.days);
  // Le choix natif reste dans la page pour le moteur ; les cartes le remplacent à l'écran et au clavier.
  $('service').tabIndex = -1;
  document.querySelector('.ql-native').setAttribute('aria-hidden', 'true');
  root.classList.add('ql-on');
  $('qlPrev').onclick = function () { shift(-7); };
  $('qlNext').onclick = function () { shift(7); };
  $('qlBarGo').onclick = $('qlAsideGo').onclick = next;
  $('date').addEventListener('change', function () { auto.touched = true; });
  ['input', 'change'].forEach(function (type) {
    $('bookingCard').addEventListener(type, function (e) { unflag(e.target); if (e.target.name === 'newsletterChoice') $('newsletterChoice').classList.remove('missing'); progress(); });
  });
  // La case des conditions est cochée par la fenêtre des conditions, sans événement « change ».
  document.addEventListener('click', function (e) { if (e.target.classList && e.target.classList.contains('cg-ok')) setTimeout(progress, 0); });
  $('submit').addEventListener('click', function () { setTimeout(showProblems, 0); });
  // Barre du bas : masquée quand « Confirmer » est à l'écran et pendant la saisie au clavier.
  if ('IntersectionObserver' in window) new IntersectionObserver(function (x) { root.classList.toggle('ql-end', x[0].isIntersecting); }).observe($('submit'));
  document.addEventListener('focusin', function (e) { root.classList.toggle('ql-typing', e.target.matches('input:not([type=checkbox]):not([type=radio]),textarea,select')); });
  document.addEventListener('focusout', function () { root.classList.remove('ql-typing'); });
}());
