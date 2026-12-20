import { $, esc, ic, segBar, runSegs, haptic, lock, reduced } from './ui.js';
import { e3 } from './emoji3d.js';
import { META, SECTIONS, DECK_COLORS, orderQuestions } from './qmeta.js';

let X;                       // context from app.js: api, view, setDir, t, toast, track, boot, me, getLang, setLang, mascot
let active = false, popHandler = null;
export const initOnboarding = (ctx) => { X = ctx; };
export const obActive = () => active;
export const obPop = () => popHandler?.();

const TOTAL = 1 + SECTIONS.length;     // "Profile" segment + one per question category
const topBar = (back, seg, frac, total = TOTAL) =>
  `<div class="top">${back ? `<button class="back" id="back" aria-label="${esc(X.t('back'))}">${ic('back')}</button>` : '<span class="back ph"></span>'}${segBar(total, seg, frac)}<span class="back ph"></span></div>`;
const head = (pill, title, sub) => `<div class="qhead"><span class="pill">${esc(pill)}</span><h2>${esc(title)}</h2>${sub ? `<p class="sub" id="qsub">${esc(sub)}</p>` : ''}</div>`;
const shellQ = (top, headHtml, body, btn) => `<section class="screen q">${top}<div class="qscroll">${headHtml}<div class="qbody" id="qb">${body}</div></div><div class="foot-act">${btn}</div></section>`;

// ---------- name ----------
export function nameScreen() {
  const t = X.t;
  X.view(shellQ(topBar(false, 0, 0.34), head(t('cat_basics'), t('name_q'), t('name_sub')),
    `<input class="field mid" id="nm" maxlength="40" placeholder="${esc(t('name_ph'))}" autocomplete="given-name" enterkeyhint="done">`,
    `<button class="btn" id="go" disabled>${t('continue')}</button>`));
  runSegs();
  const nm = $('#nm'), go = $('#go');
  nm.oninput = () => { go.disabled = !nm.value.trim(); };
  const submit = lock(async () => {
    const name = nm.value.trim(); if (!name) return;
    go.disabled = true;
    try { await X.api('/me/basic', { method: 'PUT', body: { name } }); X.track('onboard_name'); X.setDir('fwd'); X.boot(); }
    catch { X.toast(t('err')); go.disabled = false; }
  });
  go.onclick = submit; nm.onkeydown = (e) => { if (e.key === 'Enter') submit(); };
  setTimeout(() => nm.focus({ preventScroll: true }), 350);
}

// ---------- age ----------
export function ageScreen() {
  const t = X.t;
  X.view(shellQ(topBar(false, 0, 0.67), head(t('cat_basics'), t('age_q'), t('age_sub')),
    `<div class="ruler" id="rl" role="slider" tabindex="0" aria-label="${esc(t('age_q'))}" aria-valuemin="18" aria-valuemax="60" aria-valuenow="24"><div class="ticks" id="tk"></div><div class="pin"><div class="needle"></div><div class="pill"><span class="dg" id="d1"></span><span class="dg" id="d2"></span><span id="pp" style="display:none">+</span></div></div></div><p class="note c">${e3(esc(t('age_note')))}</p>`,
    `<button class="btn" id="go">${t('continue')}</button>`));
  runSegs();
  ageRuler($('#rl'));
  $('#go').onclick = lock(async () => {
    $('#go').disabled = true;
    try { await X.api('/me/basic', { method: 'PUT', body: { age: ageRuler.value() } }); X.track('onboard_age'); X.setDir('fwd'); X.boot(); }
    catch { X.toast(X.t('err')); $('#go').disabled = false; }
  });
}
// Horizontal ruler: drag/swipe with momentum, snaps to whole ages. 60 means "60+".
function ageRuler(rl) {
  const MIN = 18, MAX = 60, STEP = 15;
  const tk = $('#tk'), d1 = $('#d1'), d2 = $('#d2'), pp = $('#pp');
  const ticks = [];
  for (let a = MIN; a <= MAX; a++) { const e = document.createElement('i'); tk.appendChild(e); ticks.push(e); }
  let pos = 24, shown = null, vel = 0, goal = null, raf = 0, dragging = false, lastX = 0, lastT = 0;
  const clamp = (v) => Math.min(MAX, Math.max(MIN, v));
  ageRuler.value = () => clamp(Math.round(pos));
  function setVal(v) {
    const dir = shown === null ? 0 : (v > shown ? 1 : -1), s = String(v);
    [d1, d2].forEach((el, i) => {
      if (el.textContent === s[i]) return;
      el.textContent = s[i];
      if (dir) { el.classList.remove('up', 'dn'); void el.offsetWidth; el.classList.add(dir > 0 ? 'up' : 'dn'); }
    });
    pp.style.display = v === MAX ? '' : 'none';
    rl.setAttribute('aria-valuenow', v);
    if (dir) haptic(4);
    shown = v;
  }
  function render() {
    const cx = rl.clientWidth / 2;
    for (let i = 0; i < ticks.length; i++) {
      const d = MIN + i - pos, g = Math.exp(-(d * d) / 72);
      ticks[i].style.transform = `translateX(${cx + d * STEP - 2}px) scaleY(${0.3 + 0.7 * g})`;
      ticks[i].style.opacity = (0.16 + 0.84 * g).toFixed(3);
    }
    const v = clamp(Math.round(pos)); if (v !== shown) setVal(v);
  }
  function loop(now) {
    raf = 0; if (dragging) return;
    const dt = Math.min(32, now - (lastT || now)); lastT = now;
    if (Math.abs(vel) > 0.0006) { pos += vel * dt; vel *= Math.pow(0.94, dt / 16); goal = null; }
    else { vel = 0; const g = goal ?? Math.round(pos); pos += (g - pos) * 0.22; if (Math.abs(g - pos) < 0.003) { pos = g; goal = null; render(); return; } }
    if (pos <= MIN || pos >= MAX) { pos = clamp(pos); vel = 0; }
    render(); raf = requestAnimationFrame(loop);
  }
  const run = () => { if (!raf) { lastT = 0; raf = requestAnimationFrame(loop); } };
  rl.onpointerdown = (e) => { dragging = true; vel = 0; goal = null; lastX = e.clientX; lastT = performance.now(); rl.setPointerCapture(e.pointerId); cancelAnimationFrame(raf); raf = 0; };
  rl.onpointermove = (e) => {
    if (!dragging) return;
    const now = performance.now(), dx = e.clientX - lastX, dt = Math.max(1, now - lastT);
    pos = clamp(pos - dx / STEP); vel = 0.7 * vel + 0.3 * (-dx / STEP / dt);
    lastX = e.clientX; lastT = now; render();
  };
  const up = () => { if (!dragging) return; dragging = false; if (performance.now() - lastT > 80) vel = 0; run(); };
  rl.onpointerup = up; rl.onpointercancel = up;
  rl.onkeydown = (e) => {
    const k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (!k) return;
    e.preventDefault(); vel = 0; goal = clamp(Math.round(goal ?? pos) + k); run();
  };
  render();
}

// ---------- language ----------
export function langScreen() {
  const t = X.t; let pick = X.getLang();
  const L = [['en', 'English', 'Use the app in English'], ['hi', 'हिन्दी', 'ऐप हिन्दी में इस्तेमाल करें']];
  X.view(shellQ(topBar(false, 0, 1), head(t('cat_basics'), t('lang_q'), t('lang_sub')),
    `<div class="cards" role="radiogroup">${L.map(([c, n, d]) => `<button type="button" class="pick ${pick === c ? 'on' : ''}" role="radio" aria-checked="${pick === c}" data-l="${c}"><span class="pt"><b>${n}</b><em>${d}</em></span><span class="rd"></span></button>`).join('')}</div>`,
    `<button class="btn" id="go">${t('continue')}</button>`));
  runSegs();
  document.querySelectorAll('.pick').forEach((b) => b.onclick = () => {
    pick = b.dataset.l; haptic();
    document.querySelectorAll('.pick').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
  });
  $('#go').onclick = lock(async () => {
    $('#go').disabled = true;
    try { X.setLang(pick); await X.api('/me/basic', { method: 'PUT', body: { lang: pick } }); X.setDir('fwd'); X.boot(); }
    catch { X.toast(X.t('err')); $('#go').disabled = false; }
  });
}

// ---------- questions ----------
const valid = (q, v) => q.type === 'single' ? Array.isArray(q.options) && q.options.includes(v)
  : q.type === 'multi' ? Array.isArray(v) && v.length >= 1 && v.every((x) => q.options.includes(x))
  : Number.isInteger(v) && v >= 1 && v <= 5;

function errScreen(retry) {
  X.view(`<section class="screen center">${X.mascot(90, 'pulse')}<p class="sub">${esc(X.t('load_fail'))}</p><button class="btn" id="rt">${esc(X.t('retry'))}</button></section>`);
  $('#rt').onclick = retry;
}

export async function quizScreen() {
  const t = X.t, me = X.me(), key = 'alike_draft_' + me.id;
  active = true;
  let qs;
  try { qs = orderQuestions(await X.api('/questions')); } catch { return errScreen(quizScreen); }
  if (!qs.length) return errScreen(quizScreen);
  const cats = [...new Set(qs.map((q) => q.category))], total = 1 + cats.length;
  let ans = {}, i = 0; const reviewing = {};
  try { const d = JSON.parse(localStorage.getItem(key) || 'null'); if (d) { ans = d.ans || {}; i = Math.min(Math.max(0, d.i | 0), qs.length - 1); } } catch { /* ignore a corrupt draft */ }
  qs.forEach((q) => { if (!valid(q, ans[q.id])) delete ans[q.id]; });
  const save = () => { try { localStorage.setItem(key, JSON.stringify({ ans, i })); } catch { /* storage full or blocked */ } };

  history.pushState({ qz: 1 }, '');
  popHandler = () => { if (i > 0) { i--; save(); draw('back'); } history.pushState({ qz: 1 }, ''); };

  let nx, q;
  const sync = () => { if (nx) nx.disabled = !valid(q, ans[q.id]); };
  const put = (v) => { if (v === undefined || (Array.isArray(v) && !v.length)) delete ans[q.id]; else ans[q.id] = v; save(); sync(); };

  function mountCards(host, meta) {
    host.innerHTML = `<div class="cards" role="radiogroup">${q.options.map((o) => `<button type="button" class="pick ${ans[q.id] === o ? 'on' : ''}" role="radio" aria-checked="${ans[q.id] === o}" data-v="${esc(o)}"><span class="pt"><b>${esc(o)}</b>${meta.desc?.[o] ? `<em>${esc(meta.desc[o])}</em>` : ''}</span><span class="rd"></span></button>`).join('')}</div>`;
    host.querySelectorAll('.pick').forEach((b) => b.onclick = () => {
      host.querySelectorAll('.pick').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
      haptic(); put(b.dataset.v);
    });
  }

  function mountChips(host) {
    const sel = new Set(ans[q.id] || []);
    host.innerHTML = `<div class="chips">${q.options.map((o) => `<button type="button" class="cp ${sel.has(o) ? 'on' : ''}" aria-pressed="${sel.has(o)}" data-v="${esc(o)}"><i class="pl">${ic('plus', 16)}</i><i class="ck">${ic('check', 16)}</i>${esc(o)}</button>`).join('')}</div><p class="count" id="cnt"></p>`;
    const upd = () => { $('#cnt').textContent = sel.size ? `${sel.size} ${t('selected_n')}` : t('pick_one'); };
    host.querySelectorAll('.cp').forEach((b) => b.onclick = () => {
      const v = b.dataset.v; sel.has(v) ? sel.delete(v) : sel.add(v);
      b.classList.toggle('on', sel.has(v)); b.setAttribute('aria-pressed', sel.has(v));
      haptic(); upd(); put(q.options.filter((o) => sel.has(o)));
    });
    upd();
  }

  function mountWheel(host, meta) {
    const H = 56, steps = meta.steps || ['1', '2', '3', '4', '5'];
    host.innerHTML = `<div class="wheelbox"><div class="band" id="bd"></div><div class="wheel" id="wh" tabindex="0" role="slider" aria-valuemin="1" aria-valuemax="5" aria-valuenow="${ans[q.id] ?? 3}" aria-label="${esc(meta.title || q.text)}"><div class="wp"></div>${[1, 2, 3, 4, 5].map((n) => `<div class="wi" data-n="${n}">${n}</div>`).join('')}<div class="wp"></div></div></div>${meta.lo ? `<div class="wends"><span>1 · ${esc(meta.lo)}</span><span>5 · ${esc(meta.hi)}</span></div>` : ''}<div class="wlive"><b id="wc">&nbsp;</b><span id="wn"></span></div>`;
    const wh = $('#wh'), bd = $('#bd'), items = [...wh.querySelectorAll('.wi')];
    let committed = ans[q.id] ?? null, shown = null, raf = 0, tmr = 0, armed = false;
    const idxNow = () => Math.max(0, Math.min(4, Math.round(wh.scrollTop / H)));
    const caption = (n) => { $('#wc').textContent = steps[n - 1]; $('#wn').textContent = committed === n ? `${n} / 5` : t('scroll_hint'); bd.classList.toggle('live', committed === n); wh.setAttribute('aria-valuenow', n); };
    const commit = (n) => { committed = n; caption(n); put(n); };
    const paint = () => {
      raf = 0; const p = wh.scrollTop / H;
      items.forEach((el, k) => { const d = Math.abs(k - p); el.style.transform = `scale(${(1.4 - Math.min(d, 2) * 0.28).toFixed(3)})`; el.style.opacity = Math.max(0.22, 1 - d * 0.4).toFixed(2); });
      const n = idxNow() + 1; if (n !== shown) { if (shown !== null) haptic(4); shown = n; caption(n); }
    };
    wh.onscroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
      if (!armed) return;
      clearTimeout(tmr); tmr = setTimeout(() => commit(idxNow() + 1), 150);
    };
    items.forEach((el, k) => el.onclick = () => { wh.scrollTo({ top: k * H, behavior: reduced() ? 'auto' : 'smooth' }); commit(k + 1); haptic(); });
    wh.onkeydown = (e) => {
      const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!d) return; e.preventDefault();
      const n = Math.max(1, Math.min(5, idxNow() + 1 + d)); wh.scrollTo({ top: (n - 1) * H, behavior: 'smooth' }); commit(n);
    };
    requestAnimationFrame(() => { wh.scrollTop = ((committed ?? 3) - 1) * H; paint(); setTimeout(() => { armed = true; }, 400); });
  }

  function mountDeck(host, meta, onDone) {
    const items = q.options, picked = new Set(); let idx = 0;
    host.innerHTML = `<div class="deck" id="dk">${items.map((o, k) => { const [em, tag] = meta.cards?.[o] || ['✨', '']; return `<div class="dcard" style="background:${DECK_COLORS[k % DECK_COLORS.length]}"><span class="em">${e3(em, '1em')}</span><span class="stamp y">${esc(t('yes'))}</span><span class="stamp n">${esc(t('no'))}</span><h3>${esc(o)}</h3>${tag ? `<p>${esc(tag)}</p>` : ''}</div>`; }).join('')}</div><div class="dots" id="dts">${items.map(() => '<i></i>').join('')}</div><div class="dacts"><button type="button" class="no" id="dno">${ic('close', 18)}${esc(t('no'))}</button><button type="button" class="yes" id="dyes">${ic('check', 18)}${esc(t('yes'))}</button></div>`;
    const cards = [...host.querySelectorAll('.dcard')], dots = [...host.querySelectorAll('#dts i')];
    const place = () => {
      cards.forEach((c, k) => {
        const d = k - idx; if (d < 0) return;
        c.style.zIndex = 20 - d; c.style.pointerEvents = d === 0 ? 'auto' : 'none';
        c.style.opacity = d > 2 ? 0 : 1; c.style.transform = `translateY(${Math.min(d, 2) * 14}px) scale(${1 - Math.min(d, 2) * 0.05})`;
      });
      dots.forEach((el, k) => el.classList.toggle('on', k === Math.min(idx, items.length - 1)));
    };
    const fly = (dir) => {
      if (idx >= cards.length) return; const c = cards[idx];
      if (dir > 0) picked.add(items[idx]);
      c.style.transition = 'transform .4s cubic-bezier(.3,.7,.3,1),opacity .35s';
      c.style.transform = `translateX(${dir * 420}px) rotate(${dir * 22}deg)`; c.style.opacity = 0; c.style.pointerEvents = 'none';
      haptic(8); idx++; place();
      if (idx >= cards.length) setTimeout(() => onDone(items.filter((o) => picked.has(o))), 380);
    };
    cards.forEach((c, k) => {
      let sx = 0, dx = 0, drag = false; const yes = c.querySelector('.stamp.y'), no = c.querySelector('.stamp.n');
      c.onpointerdown = (e) => { if (k !== idx) return; drag = true; sx = e.clientX; dx = 0; c.classList.add('drag'); c.setPointerCapture(e.pointerId); };
      c.onpointermove = (e) => {
        if (!drag) return; dx = e.clientX - sx;
        c.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`;
        const p = Math.min(1, Math.abs(dx) / 90); yes.style.opacity = dx > 0 ? p : 0; no.style.opacity = dx < 0 ? p : 0;
      };
      const end = () => { if (!drag) return; drag = false; c.classList.remove('drag'); yes.style.opacity = no.style.opacity = 0; Math.abs(dx) > 90 ? fly(dx > 0 ? 1 : -1) : place(); };
      c.onpointerup = end; c.onpointercancel = end;
    });
    $('#dno').onclick = () => fly(-1); $('#dyes').onclick = () => fly(1);
    place();
  }

  const submit = lock(async () => {
    const bad = qs.findIndex((x) => !valid(x, ans[x.id]));
    if (bad >= 0) { i = bad; save(); draw('back'); return X.toast(t('err')); }
    nx.disabled = true;
    try {
      await X.api('/answers', { method: 'POST', body: { answers: qs.map((x) => ({ questionId: x.id, value: ans[x.id] })) } });
      await X.api('/me/complete', { method: 'POST' });
      X.track('onboard_done');
      const picks = qs.filter((x) => x.type === 'multi').flatMap((x) => ans[x.id]).slice(0, 8);
      try { localStorage.removeItem(key); } catch { /* ignore */ }
      active = false; popHandler = null;
      doneScreen(picks);
    } catch { X.toast(t('err')); sync(); }
  });

  function draw(dir = 'fwd') {
    q = qs[i];
    const meta = META[q.id] || {}, s = 1 + cats.indexOf(q.category), same = qs.filter((x) => x.category === q.category), k = same.indexOf(q);
    const last = i === qs.length - 1;
    const title = meta.title || q.text.replace(/\s*\([^)]*\)\s*$/, '');
    const deck = q.type === 'multi' && meta.deck && ans[q.id] === undefined && !reviewing[q.id];
    const sub = deck ? meta.sub : q.type === 'multi' ? (meta.deck ? t('review_s') : meta.sub || t('multi_sub')) : q.type === 'scale' ? meta.sub || t('scale_sub') : meta.sub || t('single_sub');
    X.setDir(dir);
    X.view(shellQ(topBar(i > 0, s, (k + 1) / same.length, total), head(t('cat_' + q.category) === 'cat_' + q.category ? q.category : t('cat_' + q.category), title, sub),
      '', `<button class="btn" id="nx" disabled>${last ? t('finish_btn') : t('continue')}</button>`));
    runSegs();
    nx = $('#nx'); const host = $('#qb');
    $('#back')?.addEventListener('click', () => { i--; save(); draw('back'); });
    if (q.type === 'scale') mountWheel(host, meta);
    else if (q.type === 'multi') {
      if (deck) mountDeck(host, meta, (picks) => { reviewing[q.id] = true; put(picks); $('#qsub').textContent = t('review_s'); mountChips(host); sync(); });
      else mountChips(host);
    } else mountCards(host, meta);
    nx.onclick = lock(async () => { if (!valid(q, ans[q.id])) return; if (last) return submit(); i++; save(); draw('fwd'); });
    sync();
  }
  draw('fwd');
}

function doneScreen(picks) {
  const t = X.t;
  X.setDir('fwd');
  X.view(`<section class="screen center done"><div class="burst">${X.mascot(124, 'pulse')}</div><h1 class="big">${esc(t('done_t'))}</h1><p class="sub">${esc(t('done_s'))}</p><div class="chips tight">${picks.map((p) => `<span class="cp on static">${esc(p)}</span>`).join('')}</div><div style="height:18px"></div><button class="btn" id="dn">${esc(t('done_cta'))}</button></section>`);
  $('#dn').onclick = lock(async () => { X.setDir('fwd'); X.boot(); });
}
