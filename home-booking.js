/* Accueil, « Réservez votre séance » : massages, prix et horaires du moteur de réservation (lecture seule).
   Rien n'est réservé ici : les choix passent dans le lien et /reservation/ vérifie de nouveau la disponibilité. */
(function () {
  'use strict';
  var root = document.getElementById('reserver'), api = window.serenityBookingV2;
  if (!root || !api) return;
  var $ = function (id) { return document.getElementById(id); };
  var cfg = null, service = null, minutes = 0, date = '', time = '', week = '', quote = null, noSlots = false;
  var seq = 0, tries = 0, touched = false, started = false;
  var LOST = 'Horaires momentanément indisponibles. Continuez vers la page de réservation ou réessayez.';

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function addDays(iso, n) { var d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function fmt(iso, opt) { return new Intl.DateTimeFormat('fr-CH', Object.assign({ timeZone: 'UTC' }, opt)).format(new Date(iso + 'T12:00:00Z')); }
  function longDate(iso) { return fmt(iso, { weekday: 'long', day: 'numeric', month: 'long' }); }
  function option() { return service.options.filter(function (o) { return Number(o.minutes) === minutes; })[0]; }
  function chip(text, on, pick) {
    var b = el('button', 'hb-chip', text);
    b.type = 'button'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.onclick = pick;
    return b;
  }
  // Après un choix, la liste est redessinée : le bouton choisi garde le focus du clavier.
  function redraw(box, fill) {
    var had = box.contains(document.activeElement);
    box.textContent = ''; fill();
    if (had) { var on = box.querySelector('[aria-pressed=true]'); if (on) on.focus({ preventScroll: true }); }
  }

  function renderDurations() {
    redraw($('hbDurations'), function () {
      service.options.forEach(function (o) {
        var b = chip(o.minutes + ' min', Number(o.minutes) === minutes, function () { minutes = Number(o.minutes); renderDurations(); load(); });
        b.appendChild(el('small', '', o.price + '.–'));
        $('hbDurations').appendChild(b);
      });
    });
  }
  function renderWeek() {
    redraw($('hbDays'), function () {
      for (var i = 0; i < 7; i++) (function (iso) {
        var b = el('button', 'hb-day');
        b.type = 'button';
        b.appendChild(el('span', '', fmt(iso, { weekday: 'short' }).replace('.', '')));
        b.appendChild(el('b', '', String(Number(iso.slice(8)))));
        b.appendChild(el('span', '', fmt(iso, { month: 'short' }).replace('.', '')));
        b.setAttribute('aria-label', longDate(iso));
        b.setAttribute('aria-pressed', iso === date ? 'true' : 'false');
        b.disabled = !!(cfg.lastDate && iso > cfg.lastDate);
        b.onclick = function () { touched = true; date = iso; renderWeek(); load(); };
        $('hbDays').appendChild(b);
      }(addDays(week, i)));
    });
    $('hbPrev').disabled = week <= cfg.today;
    $('hbNext').disabled = !!(cfg.lastDate && addDays(week, 7) > cfg.lastDate);
  }
  function renderSlots(slots) {
    redraw($('hbSlots'), function () {
      slots.forEach(function (h) {
        $('hbSlots').appendChild(chip(h, h === time, function () { touched = true; time = h; renderSlots(slots); summary(); }));
      });
    });
  }
  function summary() {
    var o = option();
    $('hbSumService').textContent = service.name;
    $('hbSumDuration').textContent = (quote && quote.extraMinutes ? (quote.totalMinutes - quote.extraMinutes) + ' min + ' + quote.extraMinutes + ' min offertes = ' + quote.totalMinutes + ' min' : (quote ? quote.totalMinutes : minutes) + ' min');
    // Un jour sans horaire libre n’est pas un choix valable : il reste « À choisir ».
    $('hbSumDate').textContent = date && !noSlots ? longDate(date) : 'À choisir';
    $('hbSumTime').textContent = time || 'À choisir';
    $('hbSumTotal').textContent = (quote && quote.price != null ? quote.price : o.price) + '.–';
    var q = new URLSearchParams({ lang: 'fr', service: service.id, minutes: String(minutes) });
    if (date && (!noSlots || touched)) q.set('date', date); // jour choisi à la main : conservé, même sans horaire libre (la réservation l'indique)
    if (date && time) q.set('heure', time);
    $('hbGo').href = '/reservation/?' + q;
  }
  async function load() {
    var mine = ++seq, wanted = time;
    time = ''; quote = null; noSlots = false; summary();
    $('hbSlots').textContent = '';
    $('hbNote').textContent = 'Recherche des horaires…';
    var res = null;
    try { res = await api.call('availability', { serviceId: service.id, minutes: minutes, code: '', date: date, lang: 'fr' }); } catch (e) { /* message ci-dessous */ }
    if (mine !== seq) return;
    if (!res || !res.ok) { $('hbNote').textContent = LOST; return; }
    var slots = res.slots || [];
    quote = res.quote || null;
    if (!slots.length) {
      noSlots = true; summary();
      // Premier jour libre proposé d'office, tant que la personne n'a pas choisi de jour.
      if (!touched && tries < 5 && (!cfg.lastDate || addDays(date, 1) <= cfg.lastDate)) {
        tries++; date = addDays(date, 1);
        if (date > addDays(week, 6)) week = addDays(week, 7);
        renderWeek(); return load();
      }
      $('hbNote').textContent = 'Aucun horaire libre ce jour-là. Choisissez un autre jour.';
      return;
    }
    if (slots.indexOf(wanted) >= 0) time = wanted;
    $('hbNote').textContent = wanted && !time ? 'L’horaire de ' + wanted + ' n’est plus libre. Choisissez-en un autre.' : 'Horaires libres le ' + longDate(date) + ' :';
    renderSlots(slots); summary();
  }
  function pickService(id) {
    service = cfg.services.filter(function (s) { return s.id === id; })[0] || cfg.services[0];
    if (!service.options.some(function (o) { return Number(o.minutes) === minutes; })) minutes = Number(service.options[0].minutes);
    renderDurations(); load();
  }
  async function start() {
    if (started) return;
    started = true;
    try {
      cfg = await api.call('config', {});
      if (!cfg || !cfg.ok || !cfg.onlineBookingEnabled || !cfg.today || !cfg.services.length) throw new Error('config');
    } catch (e) { started = false; cfg = null; $('hbNote').textContent = LOST; return; }
    $('hbService').replaceChildren.apply($('hbService'), cfg.services.map(function (s) { return new Option(s.name, s.id); }));
    $('hbService').value = cfg.services.some(function (s) { return s.id === 'relaxant'; }) ? 'relaxant' : cfg.services[0].id;
    $('hbService').disabled = false;
    week = date = cfg.today; minutes = 60;
    renderWeek(); pickService($('hbService').value);
  }
  $('hbService').onchange = function () { pickService(this.value); };
  $('hbPrev').onclick = function () { week = addDays(week, -7); if (week < cfg.today) week = cfg.today; renderWeek(); };
  $('hbNext').onclick = function () { week = addDays(week, 7); renderWeek(); };
  // Retour sur la page (bouton « précédent ») : les horaires sont relus.
  window.addEventListener('pageshow', function (e) { if (e.persisted && cfg) load(); });
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (x) { if (x.some(function (i) { return i.isIntersecting; })) { seen.disconnect(); start(); } }, { rootMargin: '900px 0px' });
    seen.observe(root);
  } else start();
}());
