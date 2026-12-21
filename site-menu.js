/* Menu du téléphone, identique sur toutes les pages (en-tête de scripts/commun.cjs). */
(function () {
  var header = document.querySelector('header.sh'), btn = header && header.querySelector('.sh-burger');
  if (!btn) return;
  function set(open) { header.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); }
  btn.addEventListener('click', function () { set(!header.classList.contains('open')); });
  document.addEventListener('click', function (e) { if (header.classList.contains('open') && !header.contains(e.target)) set(false); });
  header.querySelectorAll('.sh-menu a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && header.classList.contains('open')) { set(false); btn.focus(); } });
})();
