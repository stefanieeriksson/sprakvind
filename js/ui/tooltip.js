// ui/tooltip.js: the small quick tooltip for anything with data-tip (bold name) and data-tipd (one line under it).
// Used by the header metrics, the game tabs (only while the header shows icons without labels) and the garden panel's fold button.
// One shared element (#tip), shown on hover after a short pause or at once on keyboard focus; hidden on leave, click, scroll or Esc.
// Phones and tablets (no mouse, or the last touch came from a finger) never get the hover tooltip.

{
  const tip = document.createElement('div');
  tip.id = 'tip';
  tip.className = 'tip';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  document.body.appendChild(tip);
  let cur = null,
    timer = 0,
    touchy = false;
  const FINE = matchMedia('(hover:hover) and (pointer:fine)');
  // a game tab needs its tooltip only when its label is hidden (header class "hi", see hdrFit in ui/header.js)
  const wanted = el => !(el.closest('#tabs') && !el.closest('.top.hi'));
  const place = el => {
    const r = el.getBoundingClientRect(),
      w = tip.offsetWidth,
      h = tip.offsetHeight;
    let x = r.left + r.width / 2 - w / 2,
      y = r.bottom + 8;
    x = Math.max(8, Math.min(x, innerWidth - w - 8));
    if (y + h > innerHeight - 8) y = r.top - h - 8;
    tip.style.left = Math.round(x) + 'px';
    tip.style.top = Math.round(y) + 'px';
  };
  const show = el => {
    clearTimeout(timer);
    if (!el.isConnected || !wanted(el)) return hide();
    cur = el;
    const d = el.dataset.tipd;
    tip.innerHTML = `<b>${esc(el.dataset.tip)}</b>${d ? `<span>${esc(d)}</span>` : ''}`;
    tip.hidden = false;
    place(el);
    tip.classList.add('on');
  };
  const hide = () => {
    clearTimeout(timer);
    cur = null;
    tip.classList.remove('on');
    tip.hidden = true;
  };
  document.addEventListener('mouseover', e => {
    if (touchy || !FINE.matches) {
      if (cur) hide();
      return;
    }
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (el === cur) return;
    clearTimeout(timer);
    if (!el) {
      if (cur) hide();
      return;
    }
    timer = setTimeout(() => show(el), cur ? 0 : 140);
  });
  document.addEventListener('focusin', e => {
    const el = e.target.closest && e.target.closest('[data-tip]');
    if (el && el.matches(':focus-visible')) show(el);
    else if (cur) hide();
  });
  document.addEventListener('focusout', e => {
    if (cur && e.target === cur) hide();
  });
  document.addEventListener(
    'pointerdown',
    e => {
      touchy = e.pointerType === 'touch' || e.pointerType === 'pen';
      if (cur) hide();
    },
    true
  );
  document.addEventListener(
    'pointermove',
    e => {
      if (e.pointerType === 'mouse') touchy = false;
    },
    { passive: true }
  );
  document.addEventListener(
    'keydown',
    e => {
      if (e.key === 'Escape' && cur) hide();
    },
    true
  );
  addEventListener(
    'scroll',
    () => {
      if (cur) hide();
    },
    { passive: true }
  );
}
