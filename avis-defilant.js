// Accueil : avis Google en cartes, défilement automatique.
// Sans clé (data-cle vide sur #rvCar), en cas d'erreur ou de quota atteint : les avis déjà dans la page restent.
// Avec clé : un seul appel à Google par visite de la section, rien n'est conservé (règle Google).
// Quota à garder dans Google Cloud : 32 GetPlaceRequest par jour, sinon le service devient payant.
(function () {
  var car = document.getElementById('rvCar'), nav = document.getElementById('rvNav');
  if (!car || !nav || car.children.length < 2) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)');
  var paused = false, held = false, seen = false, timer;
  function step() { return car.children[1].offsetLeft - car.children[0].offsetLeft; }
  function last() { return Math.max(0, Math.round((car.scrollWidth - car.clientWidth) / step())); }
  function move(d) {
    var n = last() + 1, i = Math.round(car.scrollLeft / step());
    car.scrollTo({ left: ((i + d + n) % n) * step(), behavior: calm.matches ? 'instant' : 'smooth' });
  }
  function play() {
    clearInterval(timer);
    if (!paused && !held && seen && !document.hidden) timer = setInterval(function () { move(1); }, 5000);
  }
  function button(text, label, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = text; b.setAttribute('aria-label', label); b.onclick = fn;
    nav.appendChild(b); return b;
  }
  button('‹', 'Avis précédent', function () { move(-1); play(); });
  var stop = button('Pause', 'Arrêter le défilement', function () {
    paused = !paused;
    stop.textContent = paused ? 'Défiler' : 'Pause';
    stop.setAttribute('aria-label', paused ? 'Reprendre le défilement' : 'Arrêter le défilement');
    play();
  });
  button('›', 'Avis suivant', function () { move(1); play(); });
  function hold(v) { return function () { held = v; play(); }; }
  car.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hold(true)(); });
  car.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hold(false)(); });
  car.addEventListener('focusin', hold(true));
  car.addEventListener('focusout', hold(false));
  car.addEventListener('touchstart', hold(true), { passive: true });
  car.addEventListener('touchend', hold(false), { passive: true });
  car.addEventListener('touchcancel', hold(false), { passive: true });
  document.addEventListener('visibilitychange', play);
  if ('IntersectionObserver' in window) new IntersectionObserver(function (x) { seen = x[x.length - 1].isIntersecting; play(); }, { threshold: 0.3 }).observe(car);
  else { seen = true; play(); }

  var key = car.getAttribute('data-cle');
  if (!key || !('IntersectionObserver' in window)) return;
  function el(tag, text, cls) {
    var n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function link(text, url) {
    var a = el('a', text);
    if (/^https:\/\//.test(url || '')) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  function card(r) {
    var who = r.authorAttribution || {}, body = r.text || r.originalText || {}, n = r.rating;
    if (!body.text || !who.displayName || !(n >= 1 && n <= 5)) return null;
    var f = el('figure', '', 'q'), s = el('span', '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(n), 'stars'), c = el('cite');
    s.setAttribute('role', 'img'); s.setAttribute('aria-label', n + ' étoiles sur 5');
    if (/^https:\/\//.test(who.photoUri || '')) {
      var i = el('img'); i.alt = ''; i.width = i.height = 28; i.referrerPolicy = 'no-referrer'; i.src = who.photoUri; c.append(i);
    }
    var from = r.originalText && r.originalText.languageCode, done = from && body.languageCode && from.slice(0, 2) !== body.languageCode.slice(0, 2);
    c.append(link(who.displayName, who.uri), ' · ', link('Avis Google', r.googleMapsUri), (done ? ', traduit' : '') + (r.relativePublishTimeDescription ? ' · ' + r.relativePublishTimeDescription : ''));
    f.append(s, el('p', '« ' + body.text.trim() + ' »'), c);
    return f;
  }
  function live() {
    // Réponse trop lente : on garde les avis de la page, pour ne pas changer les cartes pendant la lecture.
    var stop = new AbortController(), limit = setTimeout(function () { stop.abort(); }, 5000);
    fetch('https://places.googleapis.com/v1/places/ChIJlWuC86F7jEcRk5HXPHpgX24?languageCode=fr', {
      signal: stop.signal, credentials: 'omit', referrerPolicy: 'origin', cache: 'no-store',
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount,reviews' }
    }).then(function (x) { if (!x.ok) throw new Error(x.status); return x.json(); }).then(function (d) {
      clearTimeout(limit);
      var cards = (d.reviews || []).map(card).filter(Boolean);
      if (cards.length < 3 || !(d.rating >= 1 && d.rating <= 5) || !(d.userRatingCount > 0)) return;
      car.replaceChildren.apply(car, cards); car.scrollLeft = 0;
      var note = d.rating.toFixed(1).replace('.', ',');
      document.getElementById('rvTotal').textContent = note + ' · ' + d.userRatingCount + ' avis, lire sur Google →';
      document.getElementById('rvNote').hidden = false;
      play();
    }).catch(function () {});
  }
  var near = new IntersectionObserver(function (x) {
    if (x.some(function (i) { return i.isIntersecting; })) { near.disconnect(); live(); }
  }, { rootMargin: '200px 0px' });
  near.observe(car);
}());
