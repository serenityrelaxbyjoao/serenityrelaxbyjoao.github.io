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
      more.hidden = !card.classList.contains('open') && q.scrollHeight <= q.clientHeight+1;
    }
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
    if (visible && key) { const token = key; key = ''; refresh(token).catch(() => {}); }
  }).observe(list);

  // Inactive by default. Only enable after billing, quota, privacy and
  // website/API restrictions are approved. No persistent storage of reviews.
  let key = root.dataset.placesKey || '';
  async function refresh(token) {
    const url = new URL('https://places.googleapis.com/v1/places/ChIJlWuC86F7jEcRk5HXPHpgX24');
    url.searchParams.set('languageCode',en?'en':'fr');
    const response = await fetch(url,{credentials:'omit',referrerPolicy:'origin',
      cache:'no-store',signal:AbortSignal.timeout(5000),
      headers:{'X-Goog-Api-Key':token,'X-Goog-FieldMask':'rating,userRatingCount,reviews'}});
    if (!response.ok) return;
    const {rating,userRatingCount,reviews} = await response.json();
    if (!(rating>=1 && rating<=5) || !Number.isInteger(userRatingCount) || !Array.isArray(reviews)) return;
    const stars = n => '★'.repeat(n)+'☆'.repeat(5-n);
    const cards = [];
    for (const r of reviews) {
      const author = r.authorAttribution;
      const body = r.originalText?.text;
      if (!body || !author?.displayName || !Number.isInteger(r.rating) || r.rating<1 || r.rating>5) continue;
      const card = el('figure','','review');
      const cite = el('cite');
      const a = el('a',author.displayName);
      if (author.uri && /^https:\/\//.test(author.uri)) a.href = author.uri;
      cite.append(a);
      const q = el('blockquote',body);
      q.lang = r.originalText.languageCode || '';
      card.append(el('span',stars(r.rating),'stars'),q,cite);
      cards.push(card);
    }
    if (!cards.length || paused && list.contains(document.activeElement) || list.querySelector('.open')) return;
    const score = root.querySelector('.score');
    score.querySelector('b').textContent = rating.toFixed(1).replace('.',en?'.':',');
    score.querySelector('.stars').textContent = stars(Math.round(rating));
    score.querySelector('small').textContent = userRatingCount + t(' avis sur Google Maps',' Google Maps reviews');
    root.querySelector('.fine').textContent = t('Google Maps · Avis classés par pertinence','Google Maps · Reviews sorted by relevance');
    list.replaceChildren(...cards);
    list.scrollLeft = 0;
    layout();
  }
})();
