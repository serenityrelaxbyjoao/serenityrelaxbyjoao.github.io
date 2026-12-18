(() => {
  const root = document.querySelector('#avis');
  const list = root?.querySelector('.reviews');
  if (!list) return;
  const en = document.documentElement.lang.startsWith('en');
  const t = (fr, eng) => en ? eng : fr;
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  const button = (label, fn) => {
    const b = el('button', label);
    b.type = 'button';
    b.onclick = fn;
    return b;
  };
  const book = el('a', t('Réserver mon massage','Book a massage'), 'btn gold small');
  book.href = '/reservation/?lang=' + (en ? 'en' : 'fr');
  root.querySelector('.more').append(book);
  list.setAttribute('role','region');
  list.setAttribute('aria-label', t('Avis des patients','Patient reviews'));
  const rail = el('div', '', 'rail');
  const count = el('span');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduce.matches, visible = false, timer;
  const step = () => list.children[1]?.offsetLeft - list.children[0].offsetLeft || list.clientWidth;
  function position() {
    const max = Math.max(0, Math.round((list.scrollWidth-list.clientWidth)/step()));
    return {max, i: Math.min(max, Math.round(list.scrollLeft/step()))};
  }
  function move(delta) {
    const {max,i} = position();
    list.scrollTo({left: ((i+delta+max+1)%(max+1))*step(), behavior:reduce.matches?'instant':'smooth'});
  }
  function play() {
    clearInterval(timer);
    pause.textContent = paused ? t('Défiler','Play') : 'Pause';
    if (!paused && visible && !document.hidden && !rail.hidden)
      timer = setInterval(() => move(1), 8500);
  }
  function stop() { paused = true; play(); }
  const pause = button('', () => { paused = !paused; play(); });
  const prev = button('‹', () => {stop(); move(-1);});
  const next = button('›', () => {stop(); move(1);});
  prev.setAttribute('aria-label',t('Avis précédent','Previous review'));
  next.setAttribute('aria-label',t('Avis suivant','Next review'));
  rail.append(prev,count,pause,next);
  list.after(rail);
  function update() {
    const {max,i} = position();
    count.textContent = (i+1)+' / '+(max+1);
    rail.hidden = max === 0;
    rail.style.display = max ? '' : 'none';
  }
  function layout() {
    // Écritures d'abord, puis toutes les mesures, puis les écritures finales :
    // une seule mise en page au lieu d'une par avis (page plus fluide sur téléphone).
    const cards = [];
    for (const card of list.children) {
      const q = card.querySelector('blockquote');
      if (!q) continue;
      let more = card.querySelector('button');
      if (!more) {
        more = button(t('Lire plus','Read more'), () => {
          stop();
          const open = card.classList.toggle('open');
          more.setAttribute('aria-expanded',String(open));
          more.textContent = open ? t('Réduire','Show less') : t('Lire plus','Read more');
        });
        more.setAttribute('aria-expanded','false');
        q.after(more);
      }
      cards.push({card, q, more});
    }
    const hide = cards.map(({card,q}) => !card.classList.contains('open') && q.scrollHeight <= q.clientHeight+1);
    cards.forEach(({more}, i) => { more.hidden = hide[i]; });
    update(); play();
  }
  list.addEventListener('scroll',update);
  for (const event of ['focusin','pointerdown','wheel']) list.addEventListener(event,stop,{passive:true});
  reduce.addEventListener('change',stop);
  document.addEventListener('visibilitychange',play);
  new ResizeObserver(layout).observe(list);
  document.fonts.ready.then(layout);
  layout();
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    play();
  }).observe(list);


})();
