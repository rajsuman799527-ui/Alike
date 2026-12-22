// Home feed (Latest / Following).
import { $, esc, ic, haptic, ava, mediaUrl, fmtN } from './ui.js';
import { openComments } from './comments.js';
import { em, e3 } from './emoji3d.js';

const RP = '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 2l4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3"/></svg>';
let owner = null, tab = 'latest', lists = {}, io, vio, seen = new Set(), queue = new Set(), timer;
const blank = () => ({ items: [], next: '', done: false, busy: false, loaded: false, err: false });

export function feedFollow(uid, on) {
  for (const k in lists) lists[k].items.forEach((p) => { if (p.user.id === uid) p.following = on; });
  if (lists.following) lists.following.stale = true;
}

export function renderFeed(box, C) {
  const me = C.X.me().id;
  if (owner !== me) { owner = me; tab = 'latest'; lists = {}; seen = new Set(); queue = new Set(); }
  C.head.innerHTML = `<div class="ftabs" role="tablist">${['latest', 'following'].map((k) => `<button type="button" role="tab" data-k="${k}" aria-selected="${k === tab}">${k === 'latest' ? 'Latest' : 'Following'}</button>`).join('')}</div>`;
  box.innerHTML = `<div class="flist"></div><div class="fend"></div>`;
  const tabs = $('.ftabs', C.head), list = $('.flist', box), end = $('.fend', box);
  const cur = () => (lists[tab] ||= blank());

  io?.disconnect(); vio?.disconnect();
  io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) load(); });
  // a view counts after the post stays 60% on screen for one second
  const waits = new Map();
  vio = new IntersectionObserver((es) => es.forEach((e) => {
    const id = e.target.dataset.v;
    clearTimeout(waits.get(id));
    if (e.isIntersecting && !seen.has(id)) waits.set(id, setTimeout(() => {
      if (!e.target.isConnected) return;
      seen.add(id); queue.add(id); clearTimeout(timer); timer = setTimeout(flush, 1500);
    }, 1000));
  }), { threshold: 0.6 });

  async function flush() {
    const ids = [...queue].slice(0, 30); if (!ids.length) return;
    ids.forEach((i) => queue.delete(i));
    try { await C.X.api('/posts/views', { method: 'POST', body: { ids } }); } catch { ids.forEach((i) => seen.delete(i)); }
  }

  function card(p) {
    const el = document.createElement('article'); el.className = 'fpost';
    el.innerHTML = `${p.reposter ? `<div class="frp">${RP}<span>${esc(p.reposter)} reposted</span></div>` : ''}<header><div class="fwho" role="button" tabindex="0">${ava(p.user.id, p.user.avatarV, p.user.name)}<div><b>${esc(p.user.name)}</b><span>@${esc(p.user.username || '')} · ${C.ago(p.createdAt)}</span></div></div>${p.user.id === me ? '' : C.followBtn(p.user.id, p.following)}${p.user.id === me ? '' : '<button type="button" class="act fmore" aria-label="Report or block">⋯</button>'}</header>
      <div class="fmedia"><img loading="lazy" decoding="async" alt="${esc(p.caption || '')}" src="${mediaUrl(p.media)}"></div>
      <div class="facts"><button type="button" class="act flike" aria-label="Like"></button><b class="fp-num"></b><button type="button" class="act fcm" aria-label="Comments"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M7 3h10a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4H7.5l-3.3 3c-.5.4-1.2.1-1.2-.5V7a4 4 0 0 1 4-4ZM8 7a1.2 1.2 0 0 0 0 2.4h9A1.2 1.2 0 0 0 17 7Zm0 4.6A1.2 1.2 0 0 0 8 14h4a1.2 1.2 0 0 0 0-2.4Z"/></svg></button>${p.user.id === me ? '' : `<button type="button" class="act frep" aria-label="Repost">${RP}</button><b class="frn"></b>`}<button type="button" class="act fshare" aria-label="Share">${ic('share', 24)}</button><span class="grow"></span>${p.views != null ? `<span class="fviews">${fmtN(p.views)} ${p.views === 1 ? 'view' : 'views'}</span>` : ''}<button type="button" class="act fsave" aria-label="Save">${ic('bookmark', 24)}</button></div>
      ${p.caption ? `<p class="fcap"><b>${esc(p.user.username || p.user.name)}</b> ${e3(esc(p.caption))}</p>` : ''}`;
    const lk = $('.flike', el), sv = $('.fsave', el), media = $('.fmedia', el), rp = $('.frep', el);
    const paint = () => {
      lk.innerHTML = p.liked ? em('heart', 30, 'liked') : ic('heart', 26); lk.setAttribute('aria-pressed', p.liked);
      $('.fp-num', el).textContent = fmtN(p.likes); sv.classList.toggle('on', p.saved); sv.setAttribute('aria-pressed', p.saved);
      if (rp) { rp.classList.toggle('on', !!p.reposted); rp.setAttribute('aria-pressed', !!p.reposted); $('.frn', el).textContent = p.reposts ? fmtN(p.reposts) : ''; }
    };
    let lb = false, sb = false, rb = false;
    const like = async (on) => {
      if (lb || on === p.liked) return; lb = true;
      const was = [p.liked, p.likes]; p.liked = on; p.likes += on ? 1 : -1; paint(); haptic(8);
      try { Object.assign(p, await C.X.api(`/posts/${encodeURIComponent(p.id)}/like`, { method: 'POST', body: { on } })); }
      catch { [p.liked, p.likes] = was; C.X.toast(C.X.t('err')); }
      lb = false; paint();
    };
    lk.onclick = () => like(!p.liked);
    if (rp) rp.onclick = async () => {
      if (rb) return; rb = true;
      const was = [p.reposted, p.reposts]; p.reposted = !p.reposted; p.reposts = (p.reposts || 0) + (p.reposted ? 1 : -1); paint(); haptic(8);
      try { Object.assign(p, await C.X.api(`/posts/${encodeURIComponent(p.id)}/repost`, { method: 'POST', body: { on: p.reposted } })); if (p.reposted) C.X.toast('Reposted'); }
      catch { [p.reposted, p.reposts] = was; C.X.toast(C.X.t('err')); }
      rb = false; paint();
    };
    sv.onclick = async () => {
      if (sb) return; sb = true; p.saved = !p.saved; paint(); haptic(8);
      try { await C.X.api('/save', { method: 'POST', body: { kind: 'post', target: p.id, on: p.saved } }); }
      catch { p.saved = !p.saved; C.X.toast(C.X.t('err')); }
      sb = false; paint();
    };
    let last = 0;
    media.onclick = () => {
      const now = Date.now();
      if (now - last < 300) {
        like(true);
        const h = document.createElement('div'); h.className = 'fburst'; h.innerHTML = em('heart', 96); media.append(h); setTimeout(() => h.remove(), 800);
      }
      last = now;
    };
    const more = $('.fmore', el);
    if (more) more.onclick = () => document.dispatchEvent(new CustomEvent('alike:postmenu', { detail: { ...p.user, ref: p.id } }));
    $('.fcm', el).onclick = () => openComments(p.id, C.X);
    $('.fshare', el).onclick = () => C.sharePost(p.id);
    $('.fwho', el).onclick = () => (p.user.id === me ? C.X.go('me') : C.openProfile($('.fwho', el), p.user.id));
    paint();
    if (p.user.id !== me) { media.dataset.v = p.id; vio.observe(media); }
    return el;
  }

  function foot() {
    const s = cur();
    io.unobserve(end);
    if (s.err) { end.innerHTML = `<button type="button" class="btn ghost">Could not load. Try again</button>`; end.firstChild.onclick = () => { s.err = false; load(); }; return; }
    if (!s.done) { end.innerHTML = '<div class="skl fskl"></div>'; io.observe(end); return; }
    end.innerHTML = `<p class="sub">${s.items.length ? 'You are all caught up' : tab === 'following' ? 'Follow people to see their posts here' : 'No posts yet. Share the first one'}</p>`;
  }
  const draw = () => { vio.disconnect(); list.replaceChildren(...cur().items.map(card)); foot(); };

  async function load(fresh = false) {
    const k = tab, s = cur(); if (s.busy || (!fresh && s.done)) return;
    s.busy = true;
    try {
      const r = await C.X.api(`/feed/scroll?tab=${k}&before=${encodeURIComponent(fresh ? '' : s.next)}`);
      const same = fresh && s.loaded && JSON.stringify(r.items) === JSON.stringify(s.items);
      const have = new Set(fresh ? [] : s.items.map((p) => p.id)), add = r.items.filter((p) => !have.has(p.id));
      s.items = fresh ? add : s.items.concat(add); s.next = r.next || ''; s.done = !r.next; s.loaded = true; s.err = s.stale = false;
      if (lists[k] === s && tab === k && list.isConnected) { if (same) foot(); else if (fresh) draw(); else { list.append(...add.map(card)); foot(); } }
    } catch { s.err = true; if (tab === k && list.isConnected) foot(); }
    finally { s.busy = false; }
  }

  function show() {
    const s = cur();
    if (s.stale) lists[tab] = blank();
    const had = cur().loaded; draw(); if (had) load(true);
  }
  tabs.onclick = (e) => {
    const k = e.target.closest('[data-k]')?.dataset.k; if (!k || k === tab) return;
    tab = k; haptic(6); document.querySelector('#ct').scrollTop = 0;
    tabs.querySelectorAll('[data-k]').forEach((b) => b.setAttribute('aria-selected', b.dataset.k === k));
    show();
  };
  show();
}
