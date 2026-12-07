const christmas = document.querySelector('.home-christmas');
const todayInGeneva = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
if (christmas && todayInGeneva >= '2026-12-07' && todayInGeneva <= '2026-12-31') {
  const track = christmas.querySelector('.home-christmas-track');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  christmas.querySelectorAll('[data-christmas-slide]').forEach(button => {
    button.addEventListener('click', () => {
      const card = document.getElementById(button.dataset.christmasSlide);
      track.scrollTo({
        left: card.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft,
        behavior: reducedMotion.matches ? 'instant' : 'smooth'
      });
    });
  });
  christmas.hidden = false;
}
