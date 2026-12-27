// Accueil : avis Google en cartes, défilement automatique. Aucun appel externe : textes déjà dans la page.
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
}());
