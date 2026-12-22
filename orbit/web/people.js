// "For you": swipeable carousel; tapping a card (or a name in the feed) grows it into the profile page and shrinks it back.
import { $, haptic } from './ui.js';

export function wirePeople(box, C) {
  box.classList.add('car');
  const cards = [...box.querySelectorAll('.fcard')];
  let raf = 0;
  const shape = () => {
    raf = 0;
    const mid = box.getBoundingClientRect().left + box.clientWidth / 2;
    cards.forEach((c) => {
      // layout position, so the scale applied here never feeds back into the measurement
      const x = c.offsetLeft - box.scrollLeft + c.offsetWidth / 2 + box.getBoundingClientRect().left;
      const d = Math.max(-1, Math.min(1, (x - mid) / c.offsetWidth));
      c.style.setProperty('--s', 1 - Math.abs(d) * 0.13);
      c.style.setProperty('--r', `${-d * 14}deg`);
    });
  };
  box.onscroll = () => { raf ||= requestAnimationFrame(shape); };
  shape();
  cards.forEach((c) => {
    const go = (e) => { if (!e.target.closest('button')) expandProfile(c, c.dataset.id, C); };
    c.onclick = go;
    c.onkeydown = (e) => { if (e.key === 'Enter') go(e); };
  });
}

// The usual profile page, revealed out of whatever was tapped, and folded back into it on close.
export function expandProfile(from, uid, C) {
  const o = document.createElement('div'); o.className = 'pd';
  o.innerHTML = '<div class="pd-page"></div>';
  const radius = from.classList.contains('fcard') ? 36 : 24;
  const clip = () => {
    const r = from.getBoundingClientRect();
    return `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round ${radius}px)`;
  };
  o.style.clipPath = clip();
  // a copy of the card rides on top and dissolves, so the card seems to turn into the page
  const r = from.getBoundingClientRect(), ghost = from.cloneNode(true);
  ghost.removeAttribute('tabindex'); ghost.classList.add('pd-ghost');
  Object.assign(ghost.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  o.append(ghost);
  const app = $('#app');
  const h = C.X.ov(o, () => {
    o.style.clipPath = clip(); o.classList.add('closing'); app.classList.remove('pd-under');
  });
  haptic(10);
  requestAnimationFrame(() => requestAnimationFrame(() => { o.style.clipPath = 'inset(0px 0px 0px 0px round 0px)'; app.classList.add('pd-under'); }));
  o.addEventListener('click', (e) => {
    if (e.target.closest('#p-bk')) { e.stopPropagation(); h.close(); } // the page's own back button folds it shut
    else if (e.target.closest('[data-msg]')) h.close();
  }, true);
  C.profile($('.pd-page', o), uid, { sub: true });
}
