import { wadaButton } from './wada.js';
// Social screens: home, explore, profile, settings, create, saved, stories, post viewer, bell and streak sheets.
// app.js owns auth, routing, chat and state; it hands everything this file needs in through initSocial(ctx).
import { $, esc, ic, haptic, lock, sheet, reduced, ava, avUrl, mediaUrl, fmtN, gradFor, meshFor, debounce, flowerIcon, handshakeIcon } from './ui.js';
import { em, e3 } from './emoji3d.js';
import { flame, badge, BADGE_DAYS, flameStage } from './art.js';

import { wirePeople, expandProfile } from './people.js';
import { renderFeed, feedFollow } from './feed.js';
import { cityOptions, placeText } from './places.js';
let X = null;
const t = (k) => X.t(k);
const D = { stories: null, people: null, posts: null, exPeople: null, exPosts: null };
export const resetSocial = () => { for (const k in D) D[k] = null; };
export function initSocial(ctx) {
  X = ctx;
  document.addEventListener('click', onDelegated, true);
}

// ---------- small shared pieces ----------
const initial = (n) => (String(n || '?').trim()[0] || '?').toUpperCase();
const sk = (cls, n = 1) => Array.from({ length: n }, () => `<div class="skl ${cls}"></div>`).join('');
const retryBox = (id) => `<div class="empty small"><p class="sub">${t('load_fail')}</p><button class="btn ghost" id="${id}" style="max-width:200px">${t('retry')}</button></div>`;
function ago(s) {
  const d = new Date(String(s).includes('T') ? s : String(s).replace(' ', 'T') + 'Z'), m = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000));
  return m < 1 ? '1m' : m < 60 ? m + 'm' : m < 1440 ? Math.floor(m / 60) + 'h' : Math.floor(m / 1440) + 'd';
}
export const followBtn = (uid, on, cls = 'gl') => `<button type="button" class="${cls} ${on ? 'on' : ''}" data-fol="${esc(uid)}" data-on="${on ? 1 : 0}"><span class="fi">${ic(on ? 'check' : 'userAdd', 18)}</span><span class="fl">${t(on ? 'following' : 'follow')}</span></button>`;
const msgBtn = (uid, cls = 'gl', label = true) => `<button type="button" class="${cls}" data-msg="${esc(uid)}" aria-label="${t('message')}">${ic('chats', 18)}${label ? `<span>${t('message')}</span>` : ''}</button>`;
const tile = (p, i) => `<button type="button" class="ptile" data-pi="${i}"><img loading="lazy" decoding="async" alt="" data-fb="" src="${mediaUrl(p.media)}"><span class="plk">${em('heart', 15)}<b data-pl="${esc(p.id)}">${fmtN(p.likes)}</b></span></button>`;

// ---------- delegated actions: follow and message buttons work the same everywhere ----------
function paintFollow(uid, on, followers) {
  document.querySelectorAll(`[data-fol="${CSS.escape(uid)}"]`).forEach((b) => {
    b.classList.toggle('on', on); b.dataset.on = on ? 1 : 0;
    const fi = b.querySelector('.fi'), fl = b.querySelector('.fl');
    if (fi) fi.innerHTML = ic(on ? 'check' : 'userAdd', 18);
    if (fl) fl.textContent = t(on ? 'following' : 'follow');
  });
  if (followers != null) document.querySelectorAll(`[data-fc="${CSS.escape(uid)}"]`).forEach((e) => { e.textContent = fmtN(followers); });
  for (const k of ['people', 'exPeople']) D[k]?.forEach((p) => { if (p.id === uid) p.following = on; });
  for (const k of ['posts', 'exPosts']) D[k]?.forEach((p) => { if (p.user.id === uid) p.following = on; });
  feedFollow(uid, on);
  D.stories?.forEach((g) => { if (g.user.id === uid) g.following = on; });
}
const folBusy = new Set();
async function toggleFollow(uid) {
  if (folBusy.has(uid)) return; folBusy.add(uid);
  const b = document.querySelector(`[data-fol="${CSS.escape(uid)}"]`), was = b ? b.dataset.on === '1' : false;
  paintFollow(uid, !was); haptic(8);
  try { const r = await X.api('/follow/' + encodeURIComponent(uid), { method: 'POST', body: { on: !was } }); paintFollow(uid, r.following, r.followers); if (r.requested !== undefined) X.toast(r.requested ? 'Follow request sent' : 'Request cancelled'); }
  catch { paintFollow(uid, was); X.toast(t('err')); }
  finally { folBusy.delete(uid); }
}
function onDelegated(e) {
  const f = e.target.closest?.('[data-fol]');
  if (f) { e.preventDefault(); e.stopPropagation(); toggleFollow(f.dataset.fol); return; }
  const m = e.target.closest?.('[data-msg]');
  if (m) { e.preventDefault(); e.stopPropagation(); X.startDm(m.dataset.msg); }
}

// ======================================================================
// HOME
// ======================================================================
export function renderHome(ct) {
  const st = X.st();
  ct.innerHTML = `<div class="topbar htop"><div id="h-tabs"></div><span class="grow"></span>
    <button type="button" class="gbtn streakbtn" id="h-str" aria-label="${t('your_streak')}">${em('fire', 26)}<b>${st ? st.streak : 0}</b></button>
    <button type="button" class="gbtn" id="h-bell" aria-label="${t('notifs')}">${ic('bell', 22)}<i class="dotb" id="h-dot" hidden></i></button></div>
    <div class="stories" id="h-st">${sk('stsk', 5)}</div>
    <h3 class="sech">${t('for_you')}</h3><div class="fy" id="h-fy">${sk('fcsk', 2)}</div>
    <div id="h-feed"></div>`;
  renderFeed($('#h-feed'), { head: $('#h-tabs'), X, openProfile: (el, uid) => expandProfile(el, uid, { X, profile: profileView }), followBtn, sharePost, ago });
  $('#h-str').onclick = streakSheet;
  $('#h-bell').onclick = bellSheet;
  paintBell();
  if (D.stories) paintStories(); if (D.people) paintPeople();
  loadStories(); loadPeople();
}
export function paintBell() { const d = $('#h-dot'); if (d) d.hidden = !(X.notes() || []).length; }

async function loadStories() { try { D.stories = await X.api('/stories'); } catch { if (!D.stories) D.stories = []; } paintStories(); }
function paintStories() {
  const box = $('#h-st'); if (!box || !D.stories) return;
  const g = D.stories, hasMine = g.some((x) => x.mine);
  box.innerHTML = `<button type="button" class="stv add" id="addst"><span class="sring dashed"><span class="sin">${ic('plus', 26)}</span></span><small>${t('add_story')}</small></button>`
    + g.map((x, i) => `<button type="button" class="stv ${x.allSeen ? 'seen' : ''}" data-gi="${i}"><span class="sring"><span class="sin">${ava(x.user.id, x.user.avatarV, x.user.name, 'sav')}</span></span><small>${esc(x.mine ? t('your_story') : x.user.username || x.user.name)}</small></button>`).join('');
  $('#addst').onclick = () => X.go('create/story');
  box.querySelectorAll('[data-gi]').forEach((b) => { b.onclick = () => openStories(+b.dataset.gi); });
  if (hasMine) box.scrollLeft = 0;
}
async function loadPeople() {
  try { D.people = await X.api('/feed/people?limit=12'); paintPeople(); }
  catch { if (D.people) return; const b = $('#h-fy'); if (b) { b.innerHTML = retryBox('rt-fy'); $('#rt-fy').onclick = () => { b.innerHTML = sk('fcsk', 2); loadPeople(); }; } }
}
function fcard(p) {
  const [c1, c2] = gradFor(p.id);
  return `<article class="fcard" data-id="${esc(p.id)}" tabindex="0" role="link" style="--g1:${c1};--g2:${c2}">
    ${p.avatarV ? `<img class="fimg" loading="lazy" decoding="async" alt="" data-fb="${esc(initial(p.name))}" src="${avUrl(p.id, p.avatarV)}">` : `<div class="fimg fph">${esc(initial(p.name))}</div>`}
    <div class="fgrad"></div><div class="fglass"></div>${p.percent != null ? `<span class="fmatch">${handshakeIcon(18)}${p.percent}%</span>` : ''}
    <div class="finfo"><h3>${esc(p.name)}${p.age ? ', ' + p.age : ''}</h3><div class="floc">${em('pin', 18)}<span>${p.city ? placeText(p.city, esc) : ''}</span></div>
    <div class="fbtns">${followBtn(p.id, p.following)}${msgBtn(p.id)}</div></div></article>`;
}
function paintPeople() {
  const b = $('#h-fy'); if (!b || !D.people) return;
  if (!D.people.length) { b.innerHTML = `<div class="emptycard">${em('wave', 44)}<p class="sub">${t('no_results')}</p></div>`; return; }
  b.innerHTML = D.people.map(fcard).join('');
  wirePeople(b, { X, profile: profileView });
}
async function loadTop() {
  try { D.posts = await X.api('/feed/posts?limit=12'); paintTop(); }
  catch { if (D.posts) return; const b = $('#h-tp'); if (b) { b.innerHTML = retryBox('rt-tp'); $('#rt-tp').onclick = () => { b.innerHTML = sk('ptsk', 4); loadTop(); }; } }
}
function gridInto(box, list, emptyHtml) {
  if (!box) return;
  if (!list.length) { box.classList.add('one'); box.innerHTML = emptyHtml; return; }
  box.classList.remove('one'); box.innerHTML = list.map(tile).join('');
  box.querySelectorAll('[data-pi]').forEach((b) => { b.onclick = () => openPost(list, +b.dataset.pi); });
}
function paintTop() { gridInto($('#h-tp'), D.posts || [], `<div class="emptycard">${em('sparkles', 44)}<p class="sub">${t('no_top')}</p><button type="button" class="btn" id="e-new" style="max-width:220px">${t('new_post')}</button></div>`); const n = $('#e-new'); if (n) n.onclick = () => X.go('create'); }

// ======================================================================
// EXPLORE
// ======================================================================
export function renderExplore(ct) {
  ct.innerHTML = `<h2 class="ph2">${t('explore')}</h2>${searchBox('x-q')}<div id="x-res" hidden></div>
   <div id="x-main"><button type="button" class="findhero" id="x-find"><span class="fh-ic">${handshakeIcon(50)}</span><span class="fh-t"><b>${t('find_btn')}</b><small>${t('explore_find_s')}</small></span><span class="fh-go">${ic('arrow', 20)}</span></button>
   <h3 class="sech">${t('people')}</h3><div class="pgrid people" id="x-pp">${sk('ppsk', 4)}</div>
   <h3 class="sech">${t('trending')}</h3><div class="pgrid" id="x-tp">${sk('ptsk', 4)}</div></div>`;
  $('#x-find').onclick = () => X.go('find');
  attachSearch($('#x-q'), $('#x-res'), $('#x-main'));
  if (D.exPeople) paintExPeople(); if (D.exPosts) paintExTop();
  X.api('/feed/people?limit=24').then((r) => { D.exPeople = r; paintExPeople(); }).catch(() => { const b = $('#x-pp'); if (b && !D.exPeople) { b.classList.add('one'); b.innerHTML = retryBox('rt-xp'); $('#rt-xp').onclick = () => renderExplore(ct); } });
  X.api('/feed/posts?limit=18').then((r) => { D.exPosts = r; paintExTop(); }).catch(() => { const b = $('#x-tp'); if (b && !D.exPosts) { b.classList.add('one'); b.innerHTML = retryBox('rt-xt'); $('#rt-xt').onclick = () => renderExplore(ct); } });
}
const pcell = (p) => { const [c1, c2] = gradFor(p.id); return `<article class="pcell" data-id="${esc(p.id)}" tabindex="0" role="link"><div class="pcell-img" style="--g1:${c1};--g2:${c2}">${p.avatarV ? `<img loading="lazy" decoding="async" alt="" data-fb="${esc(initial(p.name))}" src="${avUrl(p.id, p.avatarV)}">` : `<span>${esc(initial(p.name))}</span>`}${p.percent != null ? `<i class="pmatch">${p.percent}%</i>` : ''}</div><b>${esc(p.name)}</b><small>@${esc(p.username)}</small>${followBtn(p.id, p.following, 'fbtn')}</article>`; };
function paintExPeople() {
  const b = $('#x-pp'); if (!b || !D.exPeople) return;
  b.classList.remove('one');
  if (!D.exPeople.length) { b.classList.add('one'); b.innerHTML = `<div class="emptycard"><p class="sub">${t('no_results')}</p></div>`; return; }
  b.innerHTML = D.exPeople.map(pcell).join('');
  b.querySelectorAll('.pcell').forEach((c) => { const go = () => X.go('u/' + c.dataset.id); c.onclick = go; c.onkeydown = (e) => { if (e.key === 'Enter') go(); }; });
}
function paintExTop() { gridInto($('#x-tp'), D.exPosts || [], `<div class="emptycard"><p class="sub">${t('no_top')}</p></div>`); }

// ---------- username search (used by Explore and Chats) ----------
export const searchBox = (id) => `<label class="sbox">${ic('search', 20)}<input id="${id}" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="30" placeholder="${t('search_ph')}" aria-label="${t('search_ph')}"><button type="button" class="sclr" hidden aria-label="${t('cancel')}">${ic('close', 16)}</button></label>`;
export function attachSearch(input, results, main) {
  if (!input) return;
  let seq = 0; const clr = input.parentElement.querySelector('.sclr');
  const show = (on) => { results.hidden = !on; main.hidden = on; };
  const run = debounce(async () => {
    const q = input.value.trim().replace(/^@/, ''), my = ++seq;
    if (!q) { show(false); return; }
    show(true); results.innerHTML = `<p class="sub center-s">${t('searching_s')}</p>`;
    try {
      const r = await X.api('/users/search?q=' + encodeURIComponent(q));
      if (my !== seq) return;
      results.innerHTML = r.length ? r.map((u) => `<div class="urow" role="button" tabindex="0" data-id="${esc(u.id)}">${ava(u.id, u.avatarV, u.name)}<div class="li-b"><b>${esc(u.name)}</b><span>@${esc(u.username)}${u.city ? ' · ' + esc(u.city) : ''}</span></div>${followBtn(u.id, u.following, 'fbtn')}${msgBtn(u.id, 'icbtn', false)}</div>`).join('') : `<div class="empty small">${em('think', 54)}<p class="sub">${t('no_results')}</p></div>`;
      results.querySelectorAll('.urow').forEach((row) => { const go = () => X.go('u/' + row.dataset.id); row.onclick = go; row.onkeydown = (e) => { if (e.key === 'Enter') go(); }; });
    } catch { if (my === seq) results.innerHTML = retryBox('rt-s'), $('#rt-s').onclick = run; }
  }, 260);
  input.oninput = () => { clr.hidden = !input.value; run(); };
  clr.onclick = () => { input.value = ''; clr.hidden = true; seq++; show(false); input.focus(); };
}

// ======================================================================
// PROFILE (own tab and other people)
// ======================================================================
const meshVars = (id) => { const m = meshFor(id); return `--m1:${m[0]};--m2:${m[1]};--m3:${m[2]};--m4:${m[3]};--m5:${m[4]}`; };
// own badges, shown on the profile
function badgesBlock() {
  const st = X.st();
  const nx = st && BADGE_DAYS.find((d) => d > st.streak), prev = st ? [0, ...BADGE_DAYS].filter((d) => d <= st.streak).pop() : 0, pct = st ? (nx ? Math.round(((st.streak - prev) / (nx - prev)) * 100) : 100) : 0;
  return `<h3 class="sech">${t('badges')}</h3><div class="scard">${st ? `<div class="srow2">${flame(flameStage(st.streak), 54)}<div><b class="big2">${st.streak} ${t('day_streak')}</b><div class="bar" style="margin-top:8px"><i style="width:${pct}%"></i></div><p class="sub" style="margin:6px 0 0;font-size:12.5px">${nx ? `${nx - st.streak} ${t('next_badge')}` : t('all_badges')}</p></div></div>` : ''}
   <div class="bgrid">${BADGE_DAYS.map((d, i) => { const on = !!st?.badges?.includes(i); return `<div class="bcell">${badge(i, { size: 58, locked: !on })}<b>${d} ${t('days_n')}</b>${on ? '' : `<span class="sub">${t('locked')}</span>`}</div>`; }).join('')}</div></div>`;
}

export async function profileView(host, uid, { sub = false } = {}) {
  const mine = uid === X.me().id;
  host.innerHTML = `<div class="px">${profileTop(sub, mine, null)}<div class="pcard skl-card"></div>${sk('ptsk', 2)}</div>`;
  wireTop(host, sub, mine, null);
  let u, posts;
  try { [u, posts] = await Promise.all([X.api('/users/' + encodeURIComponent(uid)), X.api('/users/' + encodeURIComponent(uid) + '/posts')]); }
  catch (e) {
    if (!host.isConnected) return;
    host.innerHTML = `<div class="px">${profileTop(sub, mine, null)}<div class="empty">${em('think', 64)}<p class="sub">${e.status === 404 ? t('not_found_u') : t('load_fail')}</p>${e.status === 404 ? '' : `<button type="button" class="btn ghost" id="rt-p" style="max-width:200px">${t('retry')}</button>`}</div></div>`;
    wireTop(host, sub, mine, null); const r = $('#rt-p', host); if (r) r.onclick = () => profileView(host, uid, { sub }); return;
  }
  if (!host.isConnected) return;
  if (mine) { Object.assign(X.me(), { name: u.name, username: u.username, bio: u.bio, city: u.city, followers: u.followers, posts: u.posts, likes: u.likes }); }
  const light = !mine;
  host.innerHTML = `<div class="px">${profileTop(sub, mine, u)}
    <div class="pcard ${light ? 'light' : 'full'}" style="${meshVars(u.id)}">
      ${light ? '<div class="pban"><div class="mesh"></div></div>' : '<div class="mesh"></div>'}
      <div class="pav">${ava(u.id, u.avatarV, u.name, 'pavi')}</div>
      <div class="phead"><div class="pname"><b>${esc(u.name)}${u.age ? ', ' + u.age : ''}</b><span>@${esc(u.username || '')}</span></div>
        <div class="pacts">${mine ? `<button type="button" class="pfol" id="p-edit">${t('edit_profile').split(' ')[0]}</button>` : followBtn(u.id, u.following, 'pfol')}<button type="button" class="pbm ${u.saved ? 'on' : ''}" id="p-bm" aria-label="${t('saved')}">${ic('bookmark', 20, u.saved)}</button></div></div>
      <div class="pstats"><div><span class="pn">${em('fire', 22)}<b>${fmtN(u.streak || 0)}</b></span><small>${t('streak')}</small></div>
        <div><span class="pn">${ic('doc', 20, true)}<b>${fmtN(u.posts)}</b></span><small>${t('posts')}</small></div>
        <div><span class="pn">${ic('user', 21, true)}<b data-fc="${esc(u.id)}">${fmtN(u.followers)}</b></span><small>${t('followers')}</small></div></div>
      <button type="button" class="touch" id="p-touch"><i>${ic('arrow', 22)}</i><span>${mine ? t('share_profile') : t('get_touch')}</span></button>
    </div>
    ${u.bio ? `<p class="pbio">${e3(esc(u.bio))}</p>` : ''}
    ${u.city || (!mine && u.followsMe) ? `<div class="pmeta">${u.city ? `<span>${em('pin', 18)}${placeText(u.city, esc)}</span>` : ''}${!mine && u.followsMe ? `<span class="fy-you">${t('follows_you')}</span>` : ''}</div>` : ''}
    ${mine ? `<div class="row2 pbtns"><button type="button" class="btn ghost" id="p-set">${ic('user', 18)}<span>${t('settings')}</span></button><button type="button" class="btn ghost" id="p-sv">${ic('bookmark', 18)}<span>${t('saved')}</span></button></div>` : ''}
    ${mine ? badgesBlock() : ''}
    <h3 class="sech">${t('posts')}</h3><div class="pgrid" id="p-grid"></div></div>`;
  wireTop(host, sub, mine, u);
  gridInto($('#p-grid', host), posts, `<div class="emptycard">${em('sparkles', 44)}<b>${t(mine ? 'first_post' : 'req_posts')}</b><p class="sub">${mine ? t('no_posts_s') : `<b>${esc(u.name)}</b> ${t('req_posts_s')}`}</p><button type="button" class="btn" id="${mine ? 'e-new' : 'e-req'}" style="max-width:220px">${t(mine ? 'new_post' : 'req_btn')}</button></div>`);
  const rq = $('#e-req', host); if (rq) rq.onclick = lock(async () => {
    rq.disabled = true;
    try { await X.api(`/users/${encodeURIComponent(u.id)}/request-post`, { method: 'POST' }); rq.textContent = t('req_sent'); haptic(8); }
    catch { rq.disabled = false; X.toast(t('err')); }
  });
  const en = $('#e-new', host); if (en) en.onclick = () => X.go('create');
  if (mine) {
    $('#p-edit', host).onclick = () => X.go('edit');
    $('#p-bm', host).onclick = () => X.go('saved');
    $('#p-set', host).onclick = () => X.go('settings');
    $('#p-sv', host).onclick = () => X.go('saved');
    $('#p-touch', host).onclick = () => X.shareLink();
    wadaButton($('#p-touch', host), X.me().id, X);
  } else {
    $('#p-touch', host).onclick = () => X.startDm(u.id);
    wadaButton($('#p-touch', host), u.id, X);
    $('#p-bm', host).onclick = lock(async () => {
      const b = $('#p-bm', host), on = !b.classList.contains('on'); b.classList.toggle('on', on); b.innerHTML = ic('bookmark', 20, on); haptic(8);
      try { await X.api('/save', { method: 'POST', body: { kind: 'user', target: u.id, on } }); X.toast(t(on ? 'saved_ok' : 'unsaved_ok')); }
      catch { b.classList.toggle('on', !on); b.innerHTML = ic('bookmark', 20, !on); X.toast(t('err')); }
    });
  }
}
function profileTop(sub, mine, u) {
  return `<div class="ptop">${sub ? `<button type="button" class="back" id="p-bk" aria-label="${t('back')}">${ic('back')}</button>` : '<span class="ph"></span>'}<span class="ptit">${u?.username ? '@' + esc(u.username) : ''}</span>${mine ? `<button type="button" class="back" id="p-gear" aria-label="${t('settings')}">${flowerIcon(22)}</button>` : u ? `<button type="button" class="back" id="p-more" aria-label="More">${ic('more')}</button>` : '<span class="ph"></span>'}</div>`;
}
function wireTop(host, sub, mine, u) {
  const bk = $('#p-bk', host); if (bk) bk.onclick = () => X.back('home');
  const g = $('#p-gear', host); if (g) g.onclick = () => X.go('settings');
  const m = $('#p-more', host); if (m && u) m.onclick = () => X.userMenu({ id: u.id, name: u.name });
}

// ======================================================================
// EDIT PROFILE
// ======================================================================
export function editProfilePage(host) {
  const m = X.me();
  host.innerHTML = `<section class="screen"><div class="top"><button type="button" class="back" id="e-bk" aria-label="${t('back')}">${ic('back')}</button><h3 class="xt">${t('edit_profile')}</h3><span style="width:44px"></span></div>
   <div class="ecenter"><label class="avwrap" aria-label="${t('change_photo')}">${ava(m.id, m.avatar_v, m.name, 'avatar')}<span class="cam">${ic('edit', 15)}</span><input type="file" id="e-pf" accept="image/*" hidden></label></div>
   <label class="flab">${t('name_l')}<input class="inp" id="e-name" maxlength="40" value="${esc(m.name)}" autocomplete="off"></label>
   <label class="flab">${t('username')}<input class="inp" id="e-user" maxlength="20" value="${esc(m.username || '')}" autocomplete="off" autocapitalize="off" spellcheck="false"><em class="ferr" id="e-uerr"></em></label>
   <label class="flab">${t('city')}<input class="inp" id="e-city" list="cities" maxlength="40" placeholder="${t('city_ph')}" value="${esc(m.city || '')}" autocomplete="off"><datalist id="cities">${cityOptions()}</datalist></label>
   <label class="flab">${t('bio')}<textarea class="inp" id="e-bio" maxlength="150" rows="3" placeholder="${t('bio_ph')}">${esc(m.bio || '')}</textarea><em class="fcnt" id="e-cnt">${(m.bio || '').length}/150</em></label>
   <div class="grow"></div><button type="button" class="btn" id="e-save">${t('save_changes')}</button></section>`;
  $('#e-bk', host).onclick = () => X.back('me');
  $('#e-bio', host).oninput = (e) => { $('#e-cnt', host).textContent = e.target.value.length + '/150'; };
  $('#e-user', host).oninput = (e) => { e.target.value = e.target.value.toLowerCase().replace(/[^a-z0-9_.@]/g, ''); $('#e-uerr', host).textContent = ''; };
  $('#e-pf', host).onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { await X.uploadAvatar(f); X.toast(t('saved')); editProfilePage(host); } catch { X.toast(t('err')); }
  };
  $('#e-save', host).onclick = lock(async () => {
    const body = { name: $('#e-name', host).value.trim(), username: $('#e-user', host).value.trim().replace(/^@/, ''), city: $('#e-city', host).value.trim(), bio: $('#e-bio', host).value.trim() };
    if (!body.name) return X.toast(t('err'));
    if (!/^[a-z0-9_.]{3,20}$/.test(body.username) || /^[._]|[._]$|\.\.|__/.test(body.username)) { $('#e-uerr', host).textContent = t('username_bad'); return; }
    const btn = $('#e-save', host); btn.disabled = true;
    try { await X.api('/me/basic', { method: 'PUT', body }); Object.assign(m, { name: body.name, username: body.username, city: body.city || null, bio: body.bio || null }); X.toast(t('saved')); X.back('me'); }
    catch (er) { if (er.status === 409) $('#e-uerr', host).textContent = t('username_taken'); else if (er.data?.error === 'invalid_username') $('#e-uerr', host).textContent = t('username_bad'); else if (er.data?.error === 'contact_not_allowed') { if (er.data.field === 'username') $('#e-uerr', host).textContent = t('contact_not_allowed'); else X.toast(t('contact_not_allowed')); } else X.toast(t('err')); }
    btn.disabled = false;
  });
}

// ======================================================================
// SETTINGS (badges, saved, preferences, account)
// ======================================================================
const ACCENTS = [['lime', '#C8F500'], ['mint', '#3DDC97'], ['pink', '#FF5CA8'], ['sky', '#4FB6FF'], ['amber', '#FFB020']];
const sw = (id, on, label) => `<div class="setrow"><span>${label}</span><button type="button" class="swt ${on ? 'on' : ''}" id="${id}" role="switch" aria-checked="${on}" aria-label="${esc(label)}"><i></i></button></div>`;
export function settingsPage(host) {
  const m = X.me(), s = X.settings(), lang = X.lang();
  host.innerHTML = `<section class="screen"><div class="top"><button type="button" class="back" id="s-bk" aria-label="${t('back')}">${ic('back')}</button><h3 class="xt">${t('settings')}</h3><span style="width:44px"></span></div>
   <div class="scard acc" id="s-acc" role="button" tabindex="0">${ava(m.id, m.avatar_v, m.name)}<div class="li-b"><b>${esc(m.name)}</b><span>@${esc(m.username || '')}</span></div><span class="chv">${ic('chev', 20)}</span></div>
   <div class="sec">${lang === 'hi' ? 'प्राइवेसी' : 'Privacy'}</div>
   <div class="scard">${sw('s-act', !!s.hideActivity, lang === 'hi' ? 'ऑनलाइन स्टेटस छिपाएँ' : 'Hide my activity')}${sw('s-age', !!s.hideAge, lang === 'hi' ? 'उम्र छिपाएँ' : 'Hide my age')}${sw('s-city', !!s.hideCity, lang === 'hi' ? 'शहर और समय छिपाएँ' : 'Hide my city and local time')}${sw('s-dm', !!s.dmCircle, lang === 'hi' ? 'नए मैसेज सिर्फ़ उनसे जिन्हें मैंने जोड़ा' : 'New messages only from people I joined')}</div>
   <div class="sec">${lang === 'hi' ? 'चैट और AI' : 'Chat & AI'}</div>
   <div class="scard">${sw('s-ai', !s.aiOff, 'AI Wingman')}${sw('s-hap', s.haptics !== false, t('haptics'))}</div>
   <div class="sec">${lang === 'hi' ? 'लुक और भाषा' : 'Look & Language'}</div>
   <div class="scard"><div class="setrow col"><span>${t('accent')}</span><div class="swatches" id="s-acc2">${ACCENTS.map(([k, c]) => `<button type="button" class="swatch ${s.accent === k ? 'on' : ''}" data-a="${k}" style="--c:${c}" aria-label="${k}">${ic('check', 16)}</button>`).join('')}</div></div>
   <div class="setrow col"><span>${t('lang')}</span><div class="row2"><button type="button" class="btn ${lang === 'en' ? '' : 'ghost'}" data-l="en">English</button><button type="button" class="btn ${lang === 'hi' ? '' : 'ghost'}" data-l="hi">हिन्दी</button></div></div></div>
   <div class="sec">${lang === 'hi' ? 'मदद और दोस्त बुलाएँ' : 'Help & Invite'}</div>
   <div class="scard"><p class="sub" style="margin-bottom:12px">${m.referrals} ${t('invited')} · <b style="color:var(--lime)">${esc(m.referral_code)}</b></p><button type="button" class="btn ghost" id="s-share">${t('share')}</button></div>
   <div class="scard"><textarea class="field" id="s-fb" maxlength="2000" placeholder="${t('fb_ph')}"></textarea><div style="height:10px"></div><button type="button" class="btn ghost" id="s-fs">${t('send')}</button></div>
   <div class="links"><a href="terms.html" target="_blank" rel="noopener">Terms</a><a href="privacy.html" target="_blank" rel="noopener">Privacy</a></div>
   <button type="button" class="btn ghost" id="s-out">${t('logout')}</button><div style="height:10px"></div><button type="button" class="btn danger" id="s-del">${t('del')}</button><div style="height:28px"></div></section>`;
  $('#s-bk', host).onclick = () => X.back('home');
  const acc = $('#s-acc', host); acc.onclick = () => X.go('edit'); acc.onkeydown = (e) => { if (e.key === 'Enter') X.go('edit'); };
  host.querySelectorAll('.swatch').forEach((b) => b.onclick = () => { host.querySelectorAll('.swatch').forEach((x) => x.classList.toggle('on', x === b)); X.saveSettings({ accent: b.dataset.a }); haptic(8); });
  const tog = (id, key) => { const b = $(id, host); b.onclick = () => { const on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); X.saveSettings({ [key]: on }); if (on) haptic(8); }; };
  tog('#s-hap', 'haptics'); tog('#s-act', 'hideActivity'); tog('#s-age', 'hideAge'); tog('#s-city', 'hideCity'); tog('#s-dm', 'dmCircle');
  $('#s-ai', host).onclick = (e) => { const b = e.currentTarget, on = !b.classList.contains('on'); b.classList.toggle('on', on); b.setAttribute('aria-checked', on); X.saveSettings({ aiOff: !on }); };
  host.querySelectorAll('[data-l]').forEach((b) => b.onclick = () => { X.setLang(b.dataset.l); settingsPage(host); });
  $('#s-share', host).onclick = () => X.shareLink();
  $('#s-fs', host).onclick = lock(async () => { const v = $('#s-fb', host).value.trim(); if (!v) return; try { await X.api('/feedback', { method: 'POST', body: { message: v } }); $('#s-fb', host).value = ''; X.toast(t('thanks')); } catch { X.toast(t('err')); } });
  $('#s-out', host).onclick = () => X.logout();
  const bl = document.createElement('button'); bl.type = 'button'; bl.className = 'btn ghost'; bl.textContent = 'Blocked users';
  $('#s-del', host).before(bl);
  const pv = bl.cloneNode(); pv.textContent = 'Privacy & follow requests'; bl.before(pv);
  const privacy = async () => {
    try {
      const d = await X.api('/me/privacy');
      const run = (path, opt) => async () => { try { await X.api(path, opt); privacy(); } catch { X.toast(t('err')); } };
      sheet({ title: d.private ? 'Private account' : 'Public account', cancel: t('cancel'), actions: [
        { label: d.private ? 'Switch to Public' : 'Switch to Private', kind: 'primary', onClick: run('/me/privacy', { method: 'POST', body: { on: !d.private } }) },
        ...d.requests.flatMap((u) => [
          { label: 'Accept ' + u.name, onClick: run('/follow-requests/' + u.id, { method: 'POST', body: { accept: true } }) },
          { label: 'Reject ' + u.name, kind: 'danger', onClick: run('/follow-requests/' + u.id, { method: 'POST', body: { accept: false } }) }]),
        ...d.followers.map((u) => ({ label: 'Remove follower: ' + u.name, onClick: run('/followers/' + u.id, { method: 'DELETE' }) })),
      ] });
    } catch { X.toast(t('err')); }
  };
  pv.onclick = privacy;
  const cm = bl.cloneNode(); cm.textContent = 'Stories: Close Friends on / off'; bl.before(cm);
  cm.onclick = async () => { try { const r = await X.api('/me/close-mode', { method: 'POST' }); X.toast(r.close ? 'Ab nayi stories sirf close friends ko dikhengi' : 'Ab nayi stories sabko dikhengi'); } catch { X.toast(t('err')); } };
  const cf = bl.cloneNode(); cf.textContent = 'Hidden comment words'; bl.before(cf);
  cf.onclick = async () => {
    try {
      const d = await X.api('/me/filters'), words = prompt('Words to hide, separated by commas', d.words.join(', '));
      if (words === null) return;
      await X.api('/me/filters', { method: 'POST', body: { words } }); X.toast('Saved');
    } catch { X.toast(t('err')); }
  };
  const st = bl.cloneNode(); st.textContent = 'Screen-time reminder'; bl.before(st);
  st.onclick = () => sheet({ title: 'Remind me every', cancel: t('cancel'), actions: [30, 60, 120, 0].map((m) => ({ label: m ? m + ' minutes' : 'Off', onClick: () => { try { localStorage.setItem('alike_limit', m); X.toast('Saved'); } catch { X.toast(t('err')); } } })) });
  bl.onclick = async () => {
    try {
      const list = await X.api('/blocks'); if (!list.length) return X.toast('No blocked users');
      sheet({ title: 'Tap to unblock', cancel: t('cancel'), actions: list.map((u) => ({ label: u.name || '?', onClick: async () => { try { await X.api('/unblock', { method: 'POST', body: { userId: u.id } }); X.toast('Unblocked'); } catch { X.toast(t('err')); } } })) });
    } catch { X.toast(t('err')); }
  };
  $('#s-del', host).onclick = () => sheet({ title: t('del'), sub: t('del_c'), cancel: t('cancel'), actions: [{ label: t('del_yes'), kind: 'danger', onClick: async () => { try { await X.api('/me', { method: 'DELETE' }); X.logout(); } catch { X.toast(t('err')); } } }] });
}

// ======================================================================
// SAVED
// ======================================================================
export function savedPage(host) {
  let tab = 'post';
  host.innerHTML = `<section class="screen"><div class="top"><button type="button" class="back" id="v-bk" aria-label="${t('back')}">${ic('back')}</button><h3 class="xt">${t('saved')}</h3><span style="width:44px"></span></div>
    <div class="seg2" id="v-seg"><button type="button" class="on" data-k="post">${t('saved_posts')}</button><button type="button" data-k="user">${t('saved_people')}</button><i></i></div><div id="v-body" class="pgrid">${sk('ptsk', 4)}</div></section>`;
  $('#v-bk', host).onclick = () => X.back('home');
  const body = $('#v-body', host);
  async function load() {
    body.className = tab === 'post' ? 'pgrid' : 'plist'; body.innerHTML = tab === 'post' ? sk('ptsk', 4) : sk('lsk', 3);
    try {
      const r = await X.api('/me/saved?kind=' + tab); if (!body.isConnected) return;
      if (tab === 'post') gridInto(body, r, `<div class="emptycard">${em('star', 44)}<p class="sub">${t('no_saved')}</p></div>`);
      else {
        body.innerHTML = r.length ? r.map((u) => `<div class="urow" role="button" tabindex="0" data-id="${esc(u.id)}">${ava(u.id, u.avatarV, u.name)}<div class="li-b"><b>${esc(u.name)}</b><span>@${esc(u.username)}${u.city ? ' · ' + esc(u.city) : ''}</span></div>${followBtn(u.id, u.following, 'fbtn')}${msgBtn(u.id, 'icbtn', false)}</div>`).join('') : `<div class="emptycard">${em('star', 44)}<p class="sub">${t('no_saved')}</p></div>`;
        body.querySelectorAll('.urow').forEach((row) => { row.onclick = () => X.go('u/' + row.dataset.id); });
      }
    } catch { if (body.isConnected) { body.innerHTML = retryBox('rt-v'); $('#rt-v', host).onclick = load; } }
  }
  host.querySelectorAll('#v-seg button').forEach((b) => b.onclick = () => { tab = b.dataset.k; host.querySelectorAll('#v-seg button').forEach((x) => x.classList.toggle('on', x === b)); $('#v-seg', host).dataset.i = tab === 'post' ? 0 : 1; load(); });
  load();
}

// ======================================================================
// CREATE (post or story)
// ======================================================================
async function shrink(file, maxSide) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height)), w = Math.max(1, Math.round(bmp.width * k)), h = Math.max(1, Math.round(bmp.height * k));
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const cx = cv.getContext('2d'); cx.fillStyle = '#000'; cx.fillRect(0, 0, w, h); cx.drawImage(bmp, 0, 0, w, h); bmp.close?.();
  for (const q of [0.86, 0.74, 0.62, 0.5]) {
    const b = await new Promise((r) => cv.toBlob(r, 'image/jpeg', q));
    if (b && b.size <= 3_300_000) return b;
  }
  throw new Error('too_big');
}
export function createPage(host, startKind) {
  let kind = startKind === 'story' ? 'story' : 'post', file = null, blobP = null, url = null;
  host.innerHTML = `<section class="screen"><div class="top"><button type="button" class="back" id="c-bk" aria-label="${t('cancel')}">${ic('close')}</button><h3 class="xt" id="c-title"></h3><span style="width:44px"></span></div>
    <div class="seg2" id="c-seg" data-i="${kind === 'story' ? 1 : 0}"><button type="button" data-k="post" class="${kind === 'post' ? 'on' : ''}">${t('post_t')}</button><button type="button" data-k="story" class="${kind === 'story' ? 'on' : ''}">${t('story_t')}</button><i></i></div>
    <label class="drop" id="c-drop"><input type="file" id="c-file" accept="image/*" hidden><div class="dph" id="c-ph">${em('sparkles', 56)}<b>${t('pick_photo')}</b></div><img id="c-prev" alt="" hidden><span class="dchg" id="c-chg" hidden>${ic('image', 16)} ${t('change_photo2')}</span></label>
    <textarea class="field xcap" id="c-cap" rows="2" placeholder="${t('caption_ph')}"></textarea><p class="sub xnote" id="c-note"></p>
    <div class="grow"></div><button type="button" class="btn" id="c-go" disabled>${t('share_btn')}</button></section>`;
  const cap = $('#c-cap', host), go = $('#c-go', host), drop = $('#c-drop', host);
  const sync = () => { $('#c-title', host).textContent = kind === 'post' ? t('new_post') : t('story_t'); cap.maxLength = kind === 'post' ? 200 : 80; drop.classList.toggle('tall', kind === 'story'); $('#c-note', host).textContent = kind === 'story' ? t('story_exp') : ''; };
  sync();
  $('#c-bk', host).onclick = () => X.back('home');
  host.querySelectorAll('#c-seg button').forEach((b) => b.onclick = () => { kind = b.dataset.k; host.querySelectorAll('#c-seg button').forEach((x) => x.classList.toggle('on', x === b)); $('#c-seg', host).dataset.i = kind === 'post' ? 0 : 1; blobP = file ? shrink(file, kind === 'post' ? 1440 : 1600).catch(() => null) : null; sync(); });
  $('#c-file', host).onchange = (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    if (!/^image\//.test(f.type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name)) return X.toast(t('pick_img'));
    file = f; if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(f);
    const pv = $('#c-prev', host); pv.onerror = () => { file = null; blobP = null; pv.hidden = true; $('#c-ph', host).hidden = false; $('#c-chg', host).hidden = true; go.disabled = true; X.toast(t('pick_img')); };
    pv.onload = () => { pv.hidden = false; $('#c-ph', host).hidden = true; $('#c-chg', host).hidden = false; go.disabled = false; };
    pv.src = url; blobP = shrink(f, kind === 'post' ? 1440 : 1600).catch(() => null);
  };
  go.onclick = lock(async () => {
    if (!file) return; go.disabled = true; go.textContent = t('posting');
    try {
      const blob = await blobP; if (!blob) throw new Error('resize');
      await X.upload(`/${kind === 'post' ? 'posts' : 'stories'}?caption=${encodeURIComponent(cap.value.trim())}`, blob);
      if (url) URL.revokeObjectURL(url);
      D.posts = D.exPosts = null; D.stories = null; X.toast(t(kind === 'post' ? 'posted' : 'story_added')); haptic(12);
      X.back('home'); setTimeout(() => X.refreshTab(), 120);
    } catch (er) { X.toast(er.data?.error === 'contact_not_allowed' ? t('contact_not_allowed') : er.data?.error === 'bad_size' || er.message === 'too_big' ? t('big_photo') : t('err')); go.disabled = false; go.textContent = t('share_btn'); }
  });
}

// ======================================================================
// STREAK + BELL sheets
// ======================================================================
function sheetOverlay(html, wire) {
  const o = document.createElement('div'); o.className = 'vw bsheet';
  o.innerHTML = `<div class="bs-bg"></div><div class="bs-panel" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  const h = X.ov(o); o.querySelector('.bs-bg').onclick = h.close;
  const p = o.querySelector('.bs-panel'); let y0 = null, dy = 0;
  p.addEventListener('pointerdown', (e) => { if (p.scrollTop <= 0 && !e.target.closest('button,a')) y0 = e.clientY; });
  p.addEventListener('pointermove', (e) => { if (y0 == null) return; dy = Math.max(0, e.clientY - y0); p.style.transform = `translateY(${dy}px)`; p.style.transition = 'none'; });
  const end = () => { if (y0 == null) return; y0 = null; p.style.transition = ''; p.style.transform = ''; if (dy > 90) h.close(); dy = 0; };
  p.addEventListener('pointerup', end); p.addEventListener('pointercancel', end);
  wire?.(o, h); return h;
}
export function streakSheet() {
  const st = X.st(); if (!st) return X.toast(t('err'));
  const nx = BADGE_DAYS.find((d) => d > st.streak), prev = [0, ...BADGE_DAYS].filter((d) => d <= st.streak).pop(), pct = nx ? Math.round(((st.streak - prev) / (nx - prev)) * 100) : 100;
  const dots = st.week.map((d) => `<div class="wd ${d.on ? 'on' : ''}"><i>${d.on ? ic('check', 15) : ''}</i><span>${'SMTWTFS'[new Date(d.day + 'T00:00:00Z').getUTCDay()]}</span></div>`).join('');
  sheetOverlay(`<div class="stk-sheet"><div class="stk-top">${flame(flameStage(st.streak), 92)}<div><div class="snum"><span>${st.streak}</span></div><div class="sub">${t('day_streak')}</div></div></div><div class="week">${dots}</div>
    <div class="bar" style="margin-top:16px"><i style="width:${pct}%"></i></div><p class="sub" style="margin:8px 0 18px;font-size:13px">${nx ? `${nx - st.streak} ${t('next_badge')}` : t('all_badges')}</p><button type="button" class="btn ghost" id="stk-b">${t('badges')}</button></div>`,
  (o, h) => { o.querySelector('#stk-b').onclick = () => h.nav('settings'); });
}
const noteText = (n) => ['follow', 'post_like', 'story_like', 'post_request'].includes(n.kind) ? `<b>${esc(n.actor_name || '')}</b> ${t('n_' + n.kind)}` : e3(esc(t('n_' + n.kind)));
export function bellSheet() {
  const list = (X.notes() || []).slice();
  const rows = list.map((n, i) => `<div class="nrow" role="button" tabindex="0" data-i="${i}">${n.actor_name ? ava(n.ref, n.actor_avatar_v, n.actor_name) : `<div class="ava nic">${em(n.kind === 'message' ? 'chat' : n.kind === 'match_ready' ? 'sparkles' : 'green_heart', 28)}</div>`}<div class="li-b ntx"><span>${n.kind === 'helped' ? esc(n.actor_name || '') + ' says they helped you (Profile → Community)' : n.kind === 'adhoori' ? esc(n.actor_name || '') + ' completed your Adhoori Post' : n.kind === 'wada_witness' ? esc(n.actor_name || '') + ' made you a witness on their Wada' : n.kind === 'follow_request' ? esc(n.actor_name || '') + ' wants to follow you (Settings → Privacy)' : n.kind === 'follow_accept' ? esc(n.actor_name || '') + ' accepted your follow request' : n.kind === 'comment' ? esc(n.actor_name || '') + ' commented on your post' : n.kind === 'repost' ? esc(n.actor_name || '') + ' reposted your post' : noteText(n)}</span><small>${ago(n.created_at)}</small></div></div>`).join('');
  sheetOverlay(`<h3 class="bs-t">${t('notifs')}</h3><div class="nlist">${rows || `<div class="empty small">${em('bell', 56)}<p class="sub">${t('no_notifs')}</p></div>`}</div>`, (o, h) => {
    if (list.length) X.markNotesRead();
    o.querySelectorAll('.nrow').forEach((r) => { r.onclick = () => { const n = list[+r.dataset.i]; h.nav(n.kind === 'post_request' ? 'create/post' : n.kind === 'match_ready' ? 'find' : n.kind === 'message' || n.kind === 'new_match' ? 'chats' : 'u/' + n.ref); }; });
  });
}

// ======================================================================
// POST VIEWER
// ======================================================================
const pop = (host, name, size = 110) => { const d = document.createElement('div'); d.className = 'popheart'; d.innerHTML = em(name, size); host.appendChild(d); setTimeout(() => d.remove(), 800); };
export function openPost(list, idx) {
  const p = list[idx]; if (!p) return;
  const mine = p.user.id === X.me().id;
  const o = document.createElement('div'); o.className = 'vw pv';
  o.innerHTML = `<div class="pv-bar"><button type="button" class="back" id="pv-x" aria-label="${t('back')}">${ic('back')}</button><b>${t('post_t')}</b>${mine ? `<button type="button" class="back" id="pv-del" aria-label="${t('delete')}">${ic('trash', 21)}</button>` : '<span class="ph"></span>'}</div>
   <div class="pv-scroll"><div class="pv-user"><div class="pv-who" role="button" tabindex="0" id="pv-who">${ava(p.user.id, p.user.avatarV, p.user.name)}<div class="li-b"><b>${esc(p.user.name)}</b><span>@${esc(p.user.username || '')} · ${ago(p.createdAt)}</span></div></div>${mine ? '' : followBtn(p.user.id, p.following, 'fbtn')}</div>
   <div class="pv-media" id="pv-media"><img alt="" src="${mediaUrl(p.media)}"></div>
   <div class="pv-acts"><button type="button" class="act" id="pv-like" aria-label="${t('like')}" aria-pressed="${p.liked}"></button><span class="cnt" id="pv-cnt"></span><button type="button" class="act" id="pv-share" aria-label="${t('share')}">${ic('share', 24)}</button><span class="grow"></span><button type="button" class="act" id="pv-save" aria-label="${t('save_l')}">${ic('bookmark', 24, p.saved)}</button></div>
   ${p.caption ? `<p class="pv-cap"><b>${esc(p.user.username || p.user.name)}</b> ${e3(esc(p.caption))}</p>` : ''}</div>`;
  const h = X.ov(o);
  const paintLike = () => { const b = $('#pv-like', o); b.innerHTML = p.liked ? em('heart', 30, 'liked') : ic('heart', 26); b.setAttribute('aria-pressed', p.liked); $('#pv-cnt', o).textContent = fmtN(p.likes); document.querySelectorAll(`[data-pl="${CSS.escape(p.id)}"]`).forEach((e) => { e.textContent = fmtN(p.likes); }); };
  paintLike();
  let busy = false;
  const like = async (want) => {
    if (busy || p.liked === want) return; busy = true;
    const was = p.liked, n = p.likes; p.liked = want; p.likes = Math.max(0, n + (want ? 1 : -1)); paintLike(); haptic(10);
    try { const r = await X.api(`/posts/${encodeURIComponent(p.id)}/like`, { method: 'POST', body: { on: want } }); p.liked = r.liked; p.likes = r.likes; paintLike(); }
    catch { p.liked = was; p.likes = n; paintLike(); X.toast(t('err')); }
    busy = false;
  };
  $('#pv-like', o).onclick = () => like(!p.liked);
  let last = 0; // double tap on the photo likes it
  $('#pv-media', o).onclick = (e) => { const n = Date.now(); if (n - last < 320) { pop($('#pv-media', o), 'heart'); like(true); last = 0; } else last = n; };
  $('#pv-x', o).onclick = h.close;
  $('#pv-who', o).onclick = () => h.nav('u/' + p.user.id);
  $('#pv-share', o).onclick = lock(() => sharePost(p.id));
  $('#pv-save', o).onclick = lock(async () => {
    const b = $('#pv-save', o), on = !p.saved; p.saved = on; b.innerHTML = ic('bookmark', 24, on); haptic(8);
    try { await X.api('/save', { method: 'POST', body: { kind: 'post', target: p.id, on } }); X.toast(t(on ? 'saved_ok' : 'unsaved_ok')); }
    catch { p.saved = !on; b.innerHTML = ic('bookmark', 24, !on); X.toast(t('err')); }
  });
  const del = $('#pv-del', o);
  if (del) del.onclick = () => sheet({ title: t('del_post'), sub: t('del_post_s'), cancel: t('cancel'), actions: [{ label: t('delete'), kind: 'danger', onClick: async () => {
    // close and hide at once; the server call finishes in the background
    const tiles = [...document.querySelectorAll(`[data-pl="${CSS.escape(p.id)}"]`)].map((x) => x.closest('.ptile')).filter(Boolean);
    tiles.forEach((x) => { x.hidden = true; }); h.close();
    try {
      await X.api('/posts/' + encodeURIComponent(p.id), { method: 'DELETE' });
      for (const k of ['posts', 'exPosts']) if (D[k]) D[k] = D[k].filter((x) => x.id !== p.id);
      X.toast(t('deleted')); X.refreshTab();
    } catch { tiles.forEach((x) => { x.hidden = false; }); X.toast(t('err')); }
  } }] });
}

// ======================================================================
// STORY VIEWER
// ======================================================================
export function openStories(startGroup) {
  const groups = D.stories; if (!groups?.[startGroup]) return;
  let gi = startGroup, ii = 0, elapsed = 0, ready = false, paused = false, raf = 0, last = 0, closed = false;
  const DUR = 5200;
  const o = document.createElement('div'); o.className = 'vw sv';
  o.innerHTML = `<div class="sv-stage" id="sv-stage"><img class="sv-img" alt=""><div class="sv-load"></div><div class="sv-shade top"></div><div class="sv-shade bot"></div><div class="sv-bars" id="sv-bars"></div>
   <div class="sv-head" data-ng><div class="sv-who" id="sv-who" role="button" tabindex="0"></div><button type="button" class="sv-x" id="sv-x" aria-label="${t('cancel')}">${ic('close', 22)}</button></div>
   <p class="sv-cap" id="sv-cap"></p><div class="sv-foot" data-ng id="sv-foot"></div></div>`;
  const h = X.ov(o, () => { closed = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', key); document.removeEventListener('visibilitychange', vis); const g = D.stories?.[gi]; if (g) g.allSeen = g.items.every((i) => i.seen); paintStories(); });
  const img = $('.sv-img', o), stage = $('#sv-stage', o), bars = $('#sv-bars', o);
  const G = () => groups[gi], I = () => G().items[ii];
  function paintBars() { bars.innerHTML = G().items.map((_, j) => `<i><b style="width:${j < ii ? 100 : 0}%"></b></i>`).join(''); }
  function paintHead() {
    const g = G(), it = I();
    $('#sv-who', o).innerHTML = `${ava(g.user.id, g.user.avatarV, g.user.name, 'sav2')}<div><b>${esc(g.mine ? t('your_story') : g.user.username || g.user.name)}</b><small>${ago(it.createdAt)}</small></div>`;
    $('#sv-cap', o).innerHTML = it.caption ? e3(esc(it.caption)) : ''; $('#sv-cap', o).hidden = !it.caption;
    const f = $('#sv-foot', o);
    f.innerHTML = g.mine
      ? `<span class="svs">${ic('eye', 20)}<b>${fmtN(it.views || 0)}</b></span><span class="svs">${em('heart', 20)}<b id="sv-lc">${fmtN(it.likes)}</b></span><span class="grow"></span><button type="button" class="svb" id="sv-del" aria-label="${t('delete')}">${ic('trash', 21)}</button>`
      : `<span class="grow"></span><button type="button" class="svb like ${it.liked ? 'on' : ''}" id="sv-like" aria-label="${t('like')}" aria-pressed="${it.liked}">${it.liked ? em('heart', 34, 'liked') : ic('heart', 28)}</button>`;
    const lk = $('#sv-like', o);
    if (lk) lk.onclick = async () => {
      const want = !it.liked, was = it.liked, n = it.likes; it.liked = want; it.likes = Math.max(0, n + (want ? 1 : -1));
      lk.classList.toggle('on', want); lk.innerHTML = want ? em('heart', 34, 'liked') : ic('heart', 28); lk.setAttribute('aria-pressed', want); haptic(10); if (want) pop(stage, 'heart', 120);
      try { const r = await X.api(`/stories/${encodeURIComponent(it.id)}/like`, { method: 'POST', body: { on: want } }); it.liked = r.liked; it.likes = r.likes; }
      catch { it.liked = was; it.likes = n; if (I() === it) { lk.classList.toggle('on', was); lk.innerHTML = was ? em('heart', 34, 'liked') : ic('heart', 28); } X.toast(t('err')); }
    };
    const dl = $('#sv-del', o);
    if (dl) dl.onclick = () => {
      paused = true;
      sheet({ title: t('del_story'), cancel: t('cancel'), onClose: () => { paused = false; }, actions: [{ label: t('delete'), kind: 'danger', onClick: () => {
        const items = G().items, at = items.indexOf(it); if (at < 0) return;
        items.splice(at, 1);
        X.api('/stories/' + encodeURIComponent(it.id), { method: 'DELETE' }).then(() => X.toast(t('deleted'))).catch(() => { items.splice(at, 0, it); X.toast(t('err')); });
        if (items.length) { ii = Math.min(at, items.length - 1); return show(); }
        D.stories = D.stories.filter((x) => x.items.length); h.close();
      } }] });
    };
    $('#sv-who', o).onclick = () => { if (!g.mine) h.nav('u/' + g.user.id); };
  }
  function show() {
    if (closed) return; const it = I(); elapsed = 0; ready = false; last = performance.now();
    paintBars(); paintHead(); stage.classList.add('loading'); img.style.opacity = 0;
    img.onload = () => { if (I() !== it) return; ready = true; stage.classList.remove('loading'); img.style.opacity = 1; last = performance.now(); };
    img.onerror = () => { if (I() !== it) return; stage.classList.remove('loading'); X.toast(t('err')); setTimeout(() => { if (I() === it) next(); }, 400); };
    img.src = mediaUrl(it.media);
    if (!G().mine && !it.seen) { it.seen = true; X.api(`/stories/${encodeURIComponent(it.id)}/view`, { method: 'POST' }).catch(() => {}); }
    const nxt = G().items[ii + 1] || groups[gi + 1]?.items[0]; if (nxt) { const pre = new Image(); pre.src = mediaUrl(nxt.media); }
  }
  function next() { if (ii < G().items.length - 1) { ii++; show(); } else if (gi < groups.length - 1) { gi++; ii = Math.max(0, groups[gi].items.findIndex((x) => !x.seen)); show(); } else h.close(); }
  function prev() { if (elapsed > 1200 || (ii === 0 && gi === 0)) { show(); } else if (ii > 0) { ii--; show(); } else { gi--; ii = groups[gi].items.length - 1; show(); } }
  function loop(ts) {
    if (closed) return; raf = requestAnimationFrame(loop);
    if (paused || !ready || document.hidden) { last = ts; return; }
    elapsed += ts - last; last = ts;
    const b = bars.children[ii]?.firstChild; if (b) b.style.width = Math.min(100, (elapsed / DUR) * 100) + '%';
    if (elapsed >= DUR) next();
  }
  // gestures: tap left/right, hold to pause, swipe down to close
  let down = null, holdT = 0, held = false;
  stage.addEventListener('pointerdown', (e) => { if (e.target.closest('[data-ng]')) return; down = { x: e.clientX, y: e.clientY, t: Date.now() }; held = false; holdT = setTimeout(() => { held = true; paused = true; stage.classList.add('hold'); }, 220); try { stage.setPointerCapture(e.pointerId); } catch { /* ok */ } });
  stage.addEventListener('pointermove', (e) => { if (!down) return; const dy = e.clientY - down.y; if (dy > 0 && Math.abs(dy) > Math.abs(e.clientX - down.x)) stage.style.transform = `translateY(${dy * 0.6}px) scale(${1 - Math.min(0.1, dy / 2400)})`; });
  const up = (e) => {
    if (!down) return; clearTimeout(holdT); const dy = e.clientY - down.y, dx = e.clientX - down.x; const d = down; down = null; stage.style.transform = ''; stage.classList.remove('hold');
    if (dy > 110 && Math.abs(dy) > Math.abs(dx)) { h.close(); return; }
    if (held) { paused = false; return; }
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && Date.now() - d.t < 400) { const r = stage.getBoundingClientRect(); (e.clientX - r.left < r.width * 0.32) ? prev() : next(); }
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', () => { down = null; clearTimeout(holdT); paused = false; stage.style.transform = ''; stage.classList.remove('hold'); });
  const key = (e) => { if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev(); else if (e.key === 'Escape') h.close(); };
  const vis = () => { last = performance.now(); };
  document.addEventListener('keydown', key); document.addEventListener('visibilitychange', vis);
  $('#sv-x', o).onclick = h.close;
  ii = Math.max(0, G().items.findIndex((x) => !x.seen)); show(); raf = requestAnimationFrame(loop);
}

// send a post straight to a friend's chat
async function sharePost(postId) {
  let list;
  try { list = await X.api('/share/friends'); } catch { return X.toast(t('err')); }
  if (!list.length) return sheet({ title: t('share_none'), sub: t('share_none_s'), cancel: t('cancel'), actions: [{ label: t('share'), kind: 'primary', onClick: () => X.shareLink() }] });
  const o = document.createElement('div'); o.className = 'sheet-bg';
  o.innerHTML = `<div class="sheet sharebox" role="dialog" aria-modal="true"><div class="grab"></div><h3>${t('share_to')}</h3><input type="search" class="sfind" placeholder="Search friends" aria-label="Search friends"><div class="slist">${list.map((f) => `<div class="srow" data-n="${esc(`${f.name} ${f.username || ''}`.toLowerCase())}">${ava(f.id, f.avatarV, f.name)}<div><b>${esc(f.name)}</b><span>@${esc(f.username || '')}</span></div><button type="button" data-to="${esc(f.id)}">Send</button></div>`).join('')}</div></div>`;
  const h = X.ov(o);
  o.onclick = async (e) => {
    if (e.target === o) return h.close();
    const b = e.target.closest('[data-to]'); if (!b || b.disabled) return;
    b.disabled = true; b.textContent = '…';
    try { await X.api(`/post/${encodeURIComponent(postId)}/send`, { method: 'POST', body: { userId: b.dataset.to } }); b.textContent = 'Sent'; haptic(10); }
    catch (err) { b.disabled = false; b.textContent = 'Send'; X.toast(t(err.data?.error === 'circle_only' ? 'share_circle' : err.data?.error === 'muted' ? 'muted' : 'err')); }
  };
  $('.sfind', o).oninput = (e) => { const q = e.target.value.trim().toLowerCase(); o.querySelectorAll('.srow').forEach((r) => { r.hidden = !r.dataset.n.includes(q); }); };
}
