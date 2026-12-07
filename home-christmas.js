const christmas = document.querySelector('.home-christmas');
const todayInGeneva = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
if (christmas && todayInGeneva >= '2026-12-07' && todayInGeneva <= '2026-12-31') {
  christmas.hidden = false;
}
