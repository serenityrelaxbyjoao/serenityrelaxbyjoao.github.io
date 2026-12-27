/* Après la réservation : ajouter la séance à son agenda. Heure de Genève, aucune donnée de santé ni nom du patient. */
(function (root) {
  'use strict';
  var TITLE = 'Massage chez Serenity & Relax by João';
  var DETAILS = 'Contact : +41 78 333 68 23 ou contact@serenityrelaxbyjoao.ch. Changement gratuit selon disponibilités ; annulation gratuite jusqu’à 24 heures avant.';
  var ZONE = ['BEGIN:VTIMEZONE', 'TZID:Europe/Zurich', 'BEGIN:DAYLIGHT', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
    'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'END:DAYLIGHT', 'BEGIN:STANDARD', 'DTSTART:19701025T030000',
    'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'END:STANDARD', 'END:VTIMEZONE'];

  function stamp(ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').slice(0, 15); }
  function text(v) { return String(v).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n'); }
  // Une ligne iCalendar fait 75 octets au plus ; la suite commence par une espace.
  function fold(line) {
    var out = '', size = 0;
    Array.from(line).forEach(function (c) {
      var n = unescape(encodeURIComponent(c)).length;
      if (size + n > 74) { out += '\r\n '; size = 1; }
      out += c; size += n;
    });
    return out;
  }

  // Renvoie null si la date, l'heure ou la durée ne sont pas sûres : mieux vaut pas de bouton qu'un mauvais horaire.
  function build(s, now) {
    var d = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s.date || ''), h = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(s.time || ''), min = Number(s.minutes);
    if (!d || !h || !(min > 0 && min <= 480)) return null;
    // Heure murale de Genève, calculée en UTC pour ne pas dépendre du fuseau du téléphone.
    var start = Date.UTC(+d[1], d[2] - 1, +d[3], +h[1], +h[2]);
    if (new Date(start).getUTCDate() !== +d[3]) return null;
    var from = stamp(start), to = stamp(start + min * 60000), place = s.place || 'Cointrin, Genève';
    var details = (s.service ? s.service + '. ' : '') + DETAILS;
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Serenity & Relax by João//Reservation//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'].concat(ZONE, [
      'BEGIN:VEVENT', 'UID:' + from + '-' + min + '@serenityrelaxbyjoao.ch', 'DTSTAMP:' + stamp(now || Date.now()) + 'Z',
      'DTSTART;TZID=Europe/Zurich:' + from, 'DTEND;TZID=Europe/Zurich:' + to, 'SUMMARY:' + text(TITLE), 'LOCATION:' + text(place),
      'DESCRIPTION:' + text(details), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + text(TITLE), 'TRIGGER:-PT3H', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR']).map(fold).join('\r\n') + '\r\n';
    var google = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(TITLE) + '&dates=' + from + '/' + to +
      '&ctz=Europe%2FZurich&location=' + encodeURIComponent(place) + '&details=' + encodeURIComponent(details);
    return { ics: ics, google: google };
  }

  function show(box, s) {
    var ev = box && build(s);
    if (!ev) return;
    box.querySelector('[data-agenda="google"]').href = ev.google;
    var file = box.querySelector('[data-agenda="ics"]');
    file.href = URL.createObjectURL(new Blob([ev.ics], { type: 'text/calendar;charset=utf-8' }));
    file.download = 'seance-serenity-relax.ics';
    box.hidden = false;
  }

  if (typeof module === 'object' && module.exports) module.exports = { build: build };
  else root.serenityAgenda = { build: build, show: show };
})(this);
