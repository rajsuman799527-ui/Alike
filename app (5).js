import { globeSearch, FIND_MS } from './globe.js';
import { badge, sticker, STICKER_IDS } from './art.js';
import { mediaUrl, $, esc, sleep, ic, haptic, lock, sheet, reduced, ava, debounce } from './ui.js';
import { mountEmoji, em, e3, PICKER, CHAR } from './emoji3d.js';
import { EN as EN2, HI as HI2 } from './i18n2.js';
import { placeInfo } from './places.js';
import { initSocial, resetSocial, renderHome, renderExplore, paintBell, profileView, openPost, editProfilePage, settingsPage, savedPage, createPage, searchBox, attachSearch, streakSheet, bellSheet } from './social.js';
import { loadNotes } from './notes.js';
import { reportPage, shrinkProof } from './report.js';
import { initOnboarding, nameScreen, ageScreen, langScreen, quizScreen, obActive, obPop } from './onboarding.js';
const C = window.ORBIT;
const WS_BASE = C.API.replace(/^http/, 'ws');

// ---------- i18n ----------
const I18N = {
  en: { lang_q: 'Which language do you prefer?', lang_sub: 'We use it for the app and to find people who speak it.', day_streak: 'day streak', badges: 'Badges', badge_new: 'New badge unlocked!', awesome: 'Awesome!', days_n: 'days', locked: 'Locked', change_photo: 'Change photo', bio_ph: 'Write a short bio (150 characters)', save: 'Save', saved: 'Saved', sticker_lbl: 'Sticker', next_badge: 'more days to your next badge', all_badges: 'You have every badge!', login_title: 'Find your people.', login_sub: 'Meet someone who truly matches your vibe.', agree_terms: 'I agree to the <a href="terms.html" target="_blank">Terms</a> and <a href="privacy.html" target="_blank">Privacy Policy</a>', confirm18: 'I confirm that I am 18 years or older', private: 'Your data is private and secure.',
    name_q: "What's your name?", name_sub: 'This is how others will see you.', name_ph: 'Your first name', cont: 'Continue →', age_q: 'How old are you?', age_note: '🔒 Only 18+ can join. Your age helps us find better matches.', next: 'Next →', finish: 'Finish ✓',
    hello: 'Hey', find_btn: 'Find your partner', find_sub: 'We matched your answers. Ready when you are.', searching: 'Analyzing your vibe…', match_pct: 'match', similar: 'You both have this in common', skip: 'Skip', connect: 'Continue', 
    conv_likes: 'Likes', conv_vibe: 'Vibe', conv_age: 'Age', conv_lang: 'Lang', wait_t: "We're finding someone for you", wait_s: "We'll notify you when we find someone with similar interests. Thanks!", chats: 'Chats', no_chats: 'No chats yet. Find your partner first!', type_msg: 'Type a message…', typing: 'typing…', online: 'online', offline: 'offline',
    blocked_msg: 'Contact sharing is not allowed', profile: 'Profile', referral: 'Invite friends', share: 'Share invite link', invited: 'friends joined', feedback: 'Feedback', fb_ph: 'Tell us what to improve…', send: 'Send', thanks: 'Thank you!', logout: 'Log out', del: 'Delete my account', del_c: 'This permanently deletes your account and chats. Continue?', lang: 'Language',
    n_match_ready: '✨ We found someone similar. Tap to find!', n_new_match: '💚 You have a new match!', n_message: '💬 New message', reconnecting: 'Reconnecting…', best: 'Best jodi!', consent: 'Please tick both boxes first', err: 'Something went wrong. Try again.', muted: 'Your chat is muted due to repeated rule breaks.', slow: 'Slow down a little.', home: 'Home', block: 'Block', report: 'Report', blocked_ok: 'User blocked', reported_ok: 'Report sent', reply: 'Reply' },
  hi: { lang_q: 'आप कौन सी भाषा पसंद करते हैं?', lang_sub: 'ऐप और उसी भाषा के लोगों को ढूँढने के लिए।', day_streak: 'दिन की स्ट्रीक', badges: 'बैज', badge_new: 'नया बैज अनलॉक हुआ!', awesome: 'शानदार!', days_n: 'दिन', locked: 'लॉक', change_photo: 'फोटो बदलें', bio_ph: 'छोटा सा बायो लिखें (150 अक्षर)', save: 'सेव', saved: 'सेव हो गया', sticker_lbl: 'स्टिकर', next_badge: 'दिन और अगले बैज तक', all_badges: 'आपके पास सारे बैज हैं!', login_title: 'अपने लोग ढूँढो।', login_sub: 'ऐसे इंसान से मिलो जिसकी वाइब आपसे मिले।', agree_terms: 'मैं <a href="terms.html" target="_blank">नियम</a> और <a href="privacy.html" target="_blank">प्राइवेसी पॉलिसी</a> से सहमत हूँ', confirm18: 'मैं पुष्टि करता/करती हूँ कि मेरी उम्र 18+ है', private: 'आपका डेटा सुरक्षित है।',
    name_q: 'आपका नाम क्या है?', name_sub: 'दूसरे आपको इसी नाम से देखेंगे।', name_ph: 'आपका पहला नाम', cont: 'आगे बढ़ें →', age_q: 'आपकी उम्र क्या है?', age_note: '🔒 सिर्फ 18+ जुड़ सकते हैं। उम्र से बेहतर मैच मिलते हैं।', next: 'अगला →', finish: 'पूरा करें ✓',
    hello: 'हाय', find_btn: 'अपना पार्टनर ढूँढो', find_sub: 'आपके जवाब तैयार हैं। जब चाहें शुरू करें।', searching: 'आपकी वाइब समझ रहे हैं…', match_pct: 'मैच', similar: 'आप दोनों में ये समान है', skip: 'स्किप', connect: 'आगे बढ़ें',
    conv_likes: 'शौक', conv_vibe: 'वाइब', conv_age: 'उम्र', conv_lang: 'भाषा', wait_t: 'हम आपके लिए किसी को ढूँढ रहे हैं', wait_s: 'जैसे ही मिलते-जुलते शौक वाला कोई मिलेगा, हम बताएँगे। धन्यवाद!', chats: 'चैट', no_chats: 'अभी कोई चैट नहीं। पहले पार्टनर ढूँढो!', type_msg: 'मैसेज लिखें…', typing: 'लिख रहा है…', online: 'ऑनलाइन', offline: 'ऑफलाइन',
    blocked_msg: 'संपर्क जानकारी साझा करना मना है', profile: 'प्रोफाइल', referral: 'दोस्तों को बुलाओ', share: 'इनवाइट लिंक शेयर करें', invited: 'दोस्त जुड़े', feedback: 'सुझाव', fb_ph: 'क्या सुधारें बताइए…', send: 'भेजें', thanks: 'धन्यवाद!', logout: 'लॉग आउट', del: 'मेरा अकाउंट डिलीट करें', del_c: 'इससे आपका अकाउंट और चैट हमेशा के लिए हट जाएँगे। जारी रखें?', lang: 'भाषा',
    n_match_ready: '✨ आपके जैसा कोई मिल गया। टैप करें!', n_new_match: '💚 आपका नया मैच!', n_message: '💬 नया मैसेज', reconnecting: 'दोबारा जुड़ रहे हैं…', best: 'बेस्ट जोड़ी!', consent: 'पहले दोनों बॉक्स टिक करें', err: 'कुछ गड़बड़ हुई। दोबारा कोशिश करें।', muted: 'नियम तोड़ने की वजह से आपकी चैट म्यूट है।', slow: 'थोड़ा धीरे।', home: 'होम', block: 'ब्लॉक', report: 'रिपोर्ट', blocked_ok: 'यूज़र ब्लॉक हुआ', reported_ok: 'रिपोर्ट भेजी गई', reply: 'जवाब' },
};

Object.assign(I18N.en, {
  back: 'Back', continue: 'Continue', finish_btn: 'Finish', cancel: 'Cancel', retry: 'Try again', load_fail: "Couldn't load. Check your connection and try again.", offline_bar: "You're offline. Reconnecting…",
  tab_home: 'Home', tab_chats: 'Chats', tab_find: 'Find', tab_me: 'Profile',
  cat_basics: 'Profile', cat_goals: 'Goals', cat_lifestyle: 'Lifestyle', cat_interests: 'Interests', cat_values: 'Values', cat_personality: 'Personality',
  age_sub: 'Scroll to set your age.', single_sub: 'Choose the one that fits best.', multi_sub: 'Select all that apply.', scale_sub: 'Scroll to the number that fits you.', selected_n: 'selected', pick_one: 'Pick at least one', scroll_hint: 'Scroll to choose',
  yes: 'Yes', no: 'No', review_s: 'Tap to add or remove.', done_t: "You're all set", done_s: 'Your profile is ready. Now let us find people who match your vibe.', done_cta: 'Go to Alike',
  block_t: 'Block this person?', block_s: 'They will no longer be able to message you.', report_q: 'Why are you reporting?', rr_spam: 'Spam or ads', rr_harass: 'Harassment', rr_fake: 'Fake profile', rr_unsafe: 'Unsafe or inappropriate', rr_other: 'Something else',
  del_yes: 'Delete forever', gl_slow: 'Google sign-in is taking too long. Check your connection.', reload: 'Reload', updates: 'Updates', setup: 'App is not configured yet', setup_s: 'Set your API URL in web/config.js.', see_profile: 'Profile',
});
Object.assign(I18N.hi, {
  back: 'वापस', continue: 'आगे बढ़ें', finish_btn: 'पूरा करें', cancel: 'रद्द करें', retry: 'फिर कोशिश करें', load_fail: 'लोड नहीं हुआ। कनेक्शन जाँचकर फिर कोशिश करें।', offline_bar: 'आप ऑफलाइन हैं। दोबारा जुड़ रहे हैं…',
  tab_home: 'होम', tab_chats: 'चैट', tab_find: 'ढूँढो', tab_me: 'प्रोफाइल',
  cat_basics: 'प्रोफाइल', cat_goals: 'लक्ष्य', cat_lifestyle: 'लाइफस्टाइल', cat_interests: 'रुचियाँ', cat_values: 'मूल्य', cat_personality: 'पर्सनैलिटी',
  age_sub: 'उम्र चुनने के लिए स्क्रॉल करें।', single_sub: 'जो सबसे सही लगे वो चुनें।', multi_sub: 'जितने चाहें चुनें।', scale_sub: 'अपने नंबर तक स्क्रॉल करें।', selected_n: 'चुने गए', pick_one: 'कम से कम एक चुनें', scroll_hint: 'चुनने के लिए स्क्रॉल करें',
  yes: 'हाँ', no: 'नहीं', review_s: 'जोड़ने या हटाने के लिए टैप करें।', done_t: 'सब तैयार है', done_s: 'आपकी प्रोफाइल तैयार है। अब आपकी वाइब से मिलते लोग ढूँढते हैं।', done_cta: 'Alike खोलें',
  block_t: 'इस व्यक्ति को ब्लॉक करें?', block_s: 'वे आपको मैसेज नहीं कर पाएँगे।', report_q: 'रिपोर्ट क्यों कर रहे हैं?', rr_spam: 'स्पैम या विज्ञापन', rr_harass: 'परेशान करना', rr_fake: 'नकली प्रोफाइल', rr_unsafe: 'असुरक्षित या अनुचित', rr_other: 'कुछ और',
  del_yes: 'हमेशा के लिए हटाएँ', gl_slow: 'Google साइन-इन में देर हो रही है। कनेक्शन जाँचें।', reload: 'रीलोड', updates: 'अपडेट', setup: 'ऐप अभी सेट नहीं है', setup_s: 'web/config.js में API URL डालें।', see_profile: 'प्रोफाइल',
});
Object.assign(I18N.en, EN2); Object.assign(I18N.hi, HI2);
let lang = localStorage.getItem('orbit_lang') || ((navigator.language || '').startsWith('hi') ? 'hi' : 'en');
const t = (k) => I18N[lang][k] ?? I18N.en[k] ?? k;

// ---------- core state ----------
let token = localStorage.getItem('orbit_token'), me = null, chatCtx = null, pollTimer = 0, st = null, ready = false, curTab = 'home';
let navDir = 'fade', pushed = 0, lastRank = 0, findRun = 0, cand = null, bootTimer = 0, matchesCache = [], lastNotes = [];
const chatStash = {};
// opening animation (markup in index.html). It stays about 2.3 s; a tap skips the rest once the app is ready.
let appReady = false, skipSplash = false;
const dropSplash = () => $('#splash')?.remove();
$('#splash')?.addEventListener('pointerdown', () => { skipSplash = true; if (appReady) dropSplash(); });
function hideSplash() { appReady = true; setTimeout(dropSplash, skipSplash ? 0 : Math.max(0, 2300 - performance.now())); }
const view = (h) => { hideSplash(); const a = $('#app'); a.dataset.dir = navDir; navDir = 'fade'; a.innerHTML = h; };
mountEmoji();
document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=swap' }));
// settings: saved on this device immediately and on the server (debounced), so they follow the account
const SETKEY = 'alike_settings';
let settings = (() => { try { return JSON.parse(localStorage.getItem(SETKEY) || '{}'); } catch { return {}; } })();
function applySettings() { document.documentElement.dataset.accent = settings.accent || 'lime'; window.__noHaptics = settings.haptics === false; }
const pushSettings = debounce(() => api('/me/basic', { method: 'PUT', body: { settings } }).then(() => toast(t('saved'))).catch(() => toast(t('err'))), 700);
function saveSettings(patch) { settings = { ...settings, ...patch }; try { localStorage.setItem(SETKEY, JSON.stringify(settings)); } catch { /* storage blocked */ } applySettings(); pushSettings(); }
applySettings();

// sub pages slide over the tab shell, so the tab underneath keeps its scroll position
let subOpen = false, subT = 0, shownTab = null, lastTab = 'home';
function subEl() { const s = $('#sub'); if (!s) return null; clearTimeout(subT); s.className = 'sub-page ' + (subOpen ? 'fadein' : 'in'); subOpen = true; return s; }
function subView(h) { const s = subEl(); if (s) s.innerHTML = h; return s; }
function subPage(fn) { closeChat(); const s = subEl(); if (!s) return; s.innerHTML = ''; fn(s); }
function closeSub() {
  if (!subOpen) return; subOpen = false; closeChat();
  const s = $('#sub'); if (!s) return; s.className = 'sub-page out';
  subT = setTimeout(() => { if (!subOpen) { s.className = 'sub-page'; s.innerHTML = ''; } }, 260);
}

// full-screen overlays (story / post viewer / sheets) take part in history, so the phone's back button closes them
const ovStack = [];
function ovRemove(rec) { if (rec.done) return; rec.done = true; const i = ovStack.indexOf(rec); if (i >= 0) ovStack.splice(i, 1); try { rec.cleanup?.(); } catch { /* ignore */ } rec.el.classList.remove('show'); setTimeout(() => rec.el.remove(), 240); }
function ov(el, cleanup) {
  document.body.appendChild(el); history.pushState({ ov: 1 }, '', location.href);
  const rec = { el, cleanup, done: false }; ovStack.push(rec);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));
  return { close: () => { if (rec.done) return; ovStack[ovStack.length - 1] === rec ? history.back() : ovRemove(rec); }, nav: (path) => { ovRemove(rec); history.replaceState({ r: 1 }, '', '#/' + path); pushed++; routeNow(); } };
}
function toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('show'), 2400); }
function logout() { ovStack.slice().forEach(ovRemove); subOpen = false; shownTab = null; resetSocial(); st = null; me = null; token = null; ready = false; cand = null; pushed = 0; localStorage.removeItem('orbit_token'); closeChat(); clearInterval(pollTimer); pollTimer = 0; history.replaceState(null, '', location.pathname); boot(); }

// Network call with a timeout, retries on flaky GETs, and a clean 401 logout.
async function api(path, o = {}) {
  const method = o.method || 'GET';
  for (let attempt = 0; ; attempt++) {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), o.timeout || 15000);
    try {
      const res = await fetch(C.API + path, { method, signal: ac.signal, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: o.body ? JSON.stringify(o.body) : undefined });
      if (res.status === 401 && token) { logout(); throw new Error('unauthorized'); }
      if (method === 'GET' && res.status >= 500 && attempt < 2) { await sleep(500 * 2 ** attempt); continue; }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw Object.assign(new Error(data.error || 'error'), { status: res.status, data });
      if (data.locked && /^\/users\/[^/]+$/.test(path)) toast('This account is private');
      return data;
    } catch (e) {
      if (e.status || e.message === 'unauthorized' || method !== 'GET' || attempt >= 2) throw e; // retry only network failures on GET
      await sleep(500 * 2 ** attempt);
    } finally { clearTimeout(to); }
  }
}
const track = (name, props) => { if (token) api('/events', { method: 'POST', body: { name, props } }).catch(() => {}); };
const mascot = (s = 120, cls = '') => `<svg class="${cls}" width="${s}" height="${s}" viewBox="0 0 512 512" aria-hidden="true"><path d="M150 330c-40-10-55-70-20-100 5-50 60-80 105-60 30-25 85-10 100 35 45 10 55 70 25 100-20 25-60 30-85 20-30 20-80 20-100 0-10 5-20 5-25 5z" fill="#C8F500"/><ellipse cx="215" cy="255" rx="16" ry="30" fill="#000"/><ellipse cx="297" cy="255" rx="16" ry="30" fill="#000"/></svg>`;

initOnboarding({ api, view, setDir: (d) => { navDir = d; }, t, toast, track, boot: () => boot(), me: () => me, getLang: () => lang, setLang: (l) => { lang = l; localStorage.setItem('orbit_lang', l); }, mascot });

// ---------- boot ----------
async function boot() {
  clearTimeout(bootTimer); ready = false;
  if (/YOUR-SUBDOMAIN/.test(C.API)) return view(`<section class="screen center">${mascot(90)}<h2>${t('setup')}</h2><p class="sub">${t('setup_s')}</p></section>`);
  if (!token) return loginScreen();
  try { me = await api('/me'); } catch { if (!token) return; return bootError(); }
  if (me.lang && !localStorage.getItem('orbit_lang')) { lang = me.lang; }
  if (me.settings && Object.keys(me.settings).length) { settings = { ...settings, ...me.settings }; try { localStorage.setItem(SETKEY, JSON.stringify(settings)); } catch { /* ignore */ } applySettings(); }
  if (!me.name) return nameScreen();
  if (!me.age) return ageScreen();
  if (!me.lang) return langScreen();
  if (!me.profile_completed) return quizScreen();
  await doCheckin();
  ready = true; lastRank = -1;
  routeNow(true);
  if (st?.newBadges?.length) popBadges(st.newBadges);
}
function bootError() {
  view(`<section class="screen center">${mascot(90, 'pulse')}<p class="sub">${t('reconnecting')}</p><button class="btn ghost" id="rt" style="max-width:240px">${t('retry')}</button></section>`);
  bootTimer = setTimeout(boot, 3000); $('#rt').onclick = boot;
}

// ---------- router (hash + history, so the phone's back button works) ----------
const TAB = new Set(['home', 'explore', 'chats', 'me']), SUBS = new Set(['chat', 'find', 'match', 'u', 'settings', 'edit', 'saved', 'create', 'report']);
function routeNow(first) {
  if (!ready) return;
  findRun++;
  const [p, a] = location.hash.replace(/^#\/?/, '').split('/');
  let page = p || 'home';
  if (gnOpen) toggleMenu(false);
  if (first && ['find', 'match', 'create', 'report'].includes(page)) page = 'home';
  if (page === 'match' && !cand) page = 'home';
  if (!TAB.has(page) && !SUBS.has(page)) page = 'home';
  if (TAB.has(page)) { closeSub(); if (location.hash !== '#/' + page) history.replaceState({ r: 1 }, '', '#/' + page); return shell(page); }
  if (!$('.shell')) shell(lastTab);
  if (page === 'chat') return a ? openChatById(a) : go('chats', { replace: true });
  if (page === 'find') return findFlow();
  if (page === 'match') return showCandidate(cand);
  if (page === 'u') return a ? subPage((h) => profileView(h, decodeURIComponent(a), { sub: true })) : go('home', { replace: true });
  if (page === 'settings') return subPage(settingsPage);
  if (page === 'edit') return subPage(editProfilePage);
  if (page === 'saved') return subPage(savedPage);
  if (page === 'create') return subPage((h) => createPage(h, a));
  if (page === 'report') return reportTarget ? subPage((h) => reportPage(h, { api, t, toast, back }, reportTarget)) : go('home', { replace: true });
}
function go(path, o = {}) {
  const h = '#/' + path;
  if (ovStack.length) { // close any profile overlay first, or the new page opens hidden behind it
    ovStack.slice().reverse().forEach(ovRemove); pushed++; o = { replace: true };
  }
  if (o.replace) history.replaceState({ r: 1 }, '', h);
  else if (location.hash !== h) { history.pushState({ r: 1 }, '', h); pushed++; }
  routeNow();
}
const back = (fallback) => (pushed > 0 ? history.back() : go(fallback, { replace: true }));
window.addEventListener('popstate', () => {
  document.querySelectorAll('.sheet-bg').forEach((e) => e.remove());
  if (ovStack.length) { ovRemove(ovStack[ovStack.length - 1]); return; }
  if (obActive()) return obPop();
  pushed = Math.max(0, pushed - 1); routeNow();
});

// ---------- login ----------
function loginScreen() {
  view(`<section class="screen center">${mascot(150)}<h1 class="big">${t('login_title')}</h1><p class="sub">${t('login_sub')}</p>
  <label class="chk"><input type="checkbox" id="c1"><span></span><em>${t('agree_terms')}</em></label>
  <label class="chk"><input type="checkbox" id="c2"><span></span><em>${t('confirm18')}</em></label>
  <div class="gwrap locked" id="gw"><div id="gbtn"></div><div class="gcover" id="cover"></div></div>
  <p class="foot">${t('private')}</p></section>`);
  const upd = () => $('#gw').classList.toggle('locked', !($('#c1').checked && $('#c2').checked));
  $('#c1').onchange = $('#c2').onchange = upd;
  $('#cover').onclick = () => toast(t('consent'));
  const t0 = Date.now();
  (function init() {
    if (!$('#gbtn')) return;
    if (!window.google?.accounts?.id) {
      if (Date.now() - t0 > 8000) { $('#gbtn').innerHTML = `<button class="btn ghost" id="rl">${t('gl_slow')} · ${t('reload')}</button>`; $('#rl').onclick = () => location.reload(); return; }
      return setTimeout(init, 200);
    }
    google.accounts.id.initialize({ client_id: C.GOOGLE_CLIENT_ID, callback: onCred, ux_mode: 'popup' });
    google.accounts.id.renderButton($('#gbtn'), { theme: 'filled_black', size: 'large', shape: 'pill', text: 'continue_with', width: 300 });
  })();
}
async function onCred(resp) {
  try {
    const ref = new URLSearchParams(location.search).get('ref');
    const r = await api('/auth/google', { method: 'POST', body: { idToken: resp.credential, acceptedTerms: $('#c1')?.checked === true, confirmed18: $('#c2')?.checked === true, referralCode: ref } });
    token = r.token; localStorage.setItem('orbit_token', token); history.replaceState({}, '', '/'); navDir = 'fwd'; boot();
  } catch (e) { toast(e.data?.error === 'consent_required' ? t('consent') : t('err')); }
}

// ---------- main shell: persistent tab bar, only the content swaps ----------
const GN_TABS = ['home', 'explore', 'chats', 'me'], GN_ICON = { home: 'home', explore: 'compass', chats: 'chats', me: 'user' };
const GN_ACTIONS = [
  { k: 'post', icon: 'image', run: () => go('create/post') },
  { k: 'story', icon: 'camera', run: () => go('create/story') },
  { k: 'find', icon: 'spark', run: () => go('find') },
  { k: 'search', icon: 'search', run: () => { go('explore', { replace: true }); setTimeout(() => $('#ct input')?.focus(), 380); } },
  { k: 'saved', icon: 'bookmark', run: () => go('saved') },
  { k: 'invite', icon: 'userAdd', run: () => shareLink() },
  { k: 'streak', icon: 'flame', run: () => streakSheet() },
  { k: 'alerts', icon: 'bell', run: () => bellSheet() },
  { k: 'edit', icon: 'edit', run: () => go('edit') },
  { k: 'settings', icon: 'sliders', run: () => go('settings') },
];
// Glass navigation: a pill with 4 tabs (a highlight slides between them) + a round "+" that morphs into a menu panel.
const gnHtml = (tab) => `<div class="gn" id="gn"><button type="button" class="gn-scrim" id="gn-scrim" tabindex="-1" aria-hidden="true"></button>
  <div class="gn-menu" id="gn-menu" role="menu" aria-label="${esc(t('tab_create'))}" aria-hidden="true">${GN_ACTIONS.map((a, i) => `<button type="button" class="gn-tile" role="menuitem" tabindex="-1" data-a="${a.k}" style="--n:${i}"><span class="gn-ti">${ic(a.icon, 26)}</span><span class="gn-tl">${esc(t('gn_' + a.k))}</span></button>`).join('')}</div>
  <nav class="gn-pill" aria-label="Main" style="--i:${Math.max(0, GN_TABS.indexOf(tab))}"><i class="gn-hl" aria-hidden="true"></i>${GN_TABS.map((k) => `<button type="button" class="gn-tab ${tab === k ? 'on' : ''}" data-t="${k}" aria-label="${esc(t('tab_' + k))}" ${tab === k ? 'aria-current="page"' : ''}>${ic(GN_ICON[k], 26, tab === k && k !== 'explore')}${k === 'chats' ? '<b class="nb" id="nb" hidden></b>' : ''}</button>`).join('')}</nav>
  <button type="button" class="gn-plus" id="gn-plus" aria-label="${esc(t('tab_create'))}" aria-expanded="false" aria-controls="gn-menu">${ic('plus', 28)}</button></div>`;
let gnOpen = false;
function toggleMenu(open = !gnOpen) {
  const gn = $('#gn'); if (!gn || open === gnOpen) return; gnOpen = open; gn.classList.toggle('open', open);
  $('#gn-plus').setAttribute('aria-expanded', String(open)); $('#gn-menu').setAttribute('aria-hidden', String(!open));
  document.querySelectorAll('.gn-tile').forEach((b) => { b.tabIndex = open ? 0 : -1; }); haptic(open ? 8 : 4);
}
function bindNav() {
  document.querySelectorAll('.gn-tab').forEach((b) => b.onclick = () => { haptic(5); const k = b.dataset.t; if (k === curTab) $('#ct').scrollTo({ top: 0, behavior: 'smooth' }); else go(k, { replace: true }); });
  $('#gn-plus').onclick = () => toggleMenu(); $('#gn-scrim').onclick = () => toggleMenu(false);
  document.querySelectorAll('.gn-tile').forEach((b) => b.onclick = () => { const a = GN_ACTIONS.find((x) => x.k === b.dataset.a); toggleMenu(false); setTimeout(() => a?.run(), 230); });
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && gnOpen) toggleMenu(false); });
function setNavTab(tab) {
  const pill = $('.gn-pill'); if (!pill) return; pill.style.setProperty('--i', Math.max(0, GN_TABS.indexOf(tab)));
  document.querySelectorAll('.gn-tab').forEach((b) => {
    const k = b.dataset.t, on = k === tab; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    b.querySelector('svg')?.setAttribute('fill', on && k !== 'explore' ? 'currentColor' : 'none');
  });
}
function shell(tab, force) {
  curTab = tab; lastTab = tab;
  if (force || !$('.shell')) {
    subOpen = false; shownTab = null; gnOpen = false;
    view(`<div class="shell"><div class="content swap" id="ct"></div>${gnHtml(tab)}<div class="sub-page" id="sub"></div></div>`);
    bindNav();
  } else {
    setNavTab(tab);
    if (shownTab === tab && $('#ct').childElementCount) { startPoll(); return; } // coming back from a sub page: keep the screen as it was
    const ct = $('#ct'); ct.scrollTop = 0; ct.classList.remove('swap'); void ct.offsetWidth; ct.classList.add('swap');
  }
  renderTab(tab); startPoll();
}
function refreshNavIcons(tab) { // also used after a language change: relabel everything
  setNavTab(tab);
  document.querySelectorAll('.gn-tab').forEach((b) => b.setAttribute('aria-label', t('tab_' + b.dataset.t)));
  document.querySelectorAll('.gn-tile').forEach((b) => { const l = b.querySelector('.gn-tl'); if (l) l.textContent = t('gn_' + b.dataset.a); });
  $('#gn-plus')?.setAttribute('aria-label', t('tab_create'));
}
function renderTab(tab = curTab) {
  const ct = $('#ct'); if (!ct) return; shownTab = tab;
  if (tab === 'home') { renderHome(ct); refreshUnread(); homeNotes(); }
  else if (tab === 'explore') renderExplore(ct);
  else if (tab === 'chats') { ct.innerHTML = ''; chatsTab(); }
  else { profileView(ct, me.id); refreshUnread(); }
}
function startPoll() {
  if (pollTimer) return;
  pollTimer = setInterval(() => {
    if (document.hidden || !$('.shell')) return;
    if (curTab === 'chats') chatsTab(true); else refreshUnread();
    homeNotes();
  }, 25000);
}
async function refreshUnread() {
  if (!ready) return null;
  try { matchesCache = await api('/matches'); } catch { return null; }
  const n = matchesCache.reduce((s, m) => s + (m.unread || 0), 0), b = $('#nb');
  if (b) { b.hidden = !n; b.textContent = n > 9 ? '9+' : n; }
  return matchesCache;
}
async function homeNotes() { try { lastNotes = await api('/notifications'); } catch { return; } paintBell(); }

// ---------- chats list (with username search) ----------
const skeleton = () => [0, 1, 2].map(() => '<div class="list-i sk"><div class="ava"></div><div class="li-b"><b></b><span></span></div></div>').join('');
function chatRows(ms) {
  return ms.length ? ms.map((m, i) => `<div class="list-i" role="button" tabindex="0" data-i="${i}">${ava(m.other_id, m.other_avatar_v, m.other_name)}<div class="li-b"><b>${esc(m.other_name)}${m.other_username ? `<em class="un">@${esc(m.other_username)}</em>` : ''}${m.other_badge != null ? ' ' + badge(m.other_badge, { size: 16 }) : ''}</b><span>${postRef(m.last_body) ? '📷 Post' : isStk(m.last_body) ? e3(esc(t('stickers'))) : m.last_body != null ? e3(esc(m.last_body)) : m.common?.length ? em('sparkles', 15) + ' ' + esc(m.common.slice(0, 3).join(' · ')) : e3(esc(t('say_hi')))}</span></div>${m.unread ? `<span class="badge">${m.unread}</span>` : ''}</div>`).join('')
    : `<div class="empty">${em('chat', 72)}<p class="sub">${t('no_chats')}</p></div>`;
}
async function chatsTab(quiet) {
  const ct = $('#ct'); if (!ct) return;
  if (!$('#c-list')) {
    ct.innerHTML = `<h2 class="ph2">${t('chats')}</h2>${searchBox('c-q')}<div id="c-res" hidden></div><div id="c-main"><div id="notes"></div><div id="c-list">${matchesCache.length ? chatRows(matchesCache) : skeleton()}</div></div>`;
    attachSearch($('#c-q'), $('#c-res'), $('#c-main')); bindRows(matchesCache); loadNotes($('#notes'), api, toast);
  }
  const ms = await refreshUnread();
  if (curTab !== 'chats' || !$('#c-list')) return;
  if (!ms) { if (!quiet && !matchesCache.length) { $('#c-list').innerHTML = `<div class="empty"><p class="sub">${t('load_fail')}</p><button type="button" class="btn ghost" id="rt" style="max-width:220px">${t('retry')}</button></div>`; $('#rt').onclick = () => chatsTab(); } return; }
  const html = chatRows(ms), c = $('#c-list'); if (c.dataset.h === html) return; c.dataset.h = html; c.innerHTML = html; bindRows(ms);
}
function bindRows(ms) {
  const c = $('#c-list'); if (!c) return;
  const open = (el) => { const m = ms[el.dataset.i]; if (!m) return; chatStash[m.id] = m; go('chat/' + m.id); };
  c.querySelectorAll('.list-i[data-i]').forEach((e) => { e.onclick = () => open(e); e.onkeydown = (k) => { if (k.key === 'Enter') open(e); }; });
}

// ---------- helpers handed to the social screens ----------
async function upload(path, blob) {
  const ac = new AbortController(), to = setTimeout(() => ac.abort(), 45000);
  try {
    const res = await fetch(C.API + path, { method: 'PUT', signal: ac.signal, headers: { Authorization: 'Bearer ' + token, 'Content-Type': blob.type }, body: blob });
    if (res.status === 401) { logout(); throw new Error('unauthorized'); }
    const d = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(d.error || 'error'), { status: res.status, data: d });
    return d;
  } finally { clearTimeout(to); }
}
async function resizeImage(file) { // square-crop to 1080px JPEG before upload (small and fast)
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const s = Math.min(bmp.width, bmp.height), cv = document.createElement('canvas'); cv.width = cv.height = Math.min(1080, s);
  cv.getContext('2d').drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, cv.width, cv.height);
  return new Promise((r, j) => cv.toBlob((b) => (b ? r(b) : j(new Error('resize'))), 'image/jpeg', 0.85));
}
async function uploadAvatar(file) { const d = await upload('/me/avatar', await resizeImage(file)); me.avatar_v = d.v; return d; }
const startDm = lock(async (uid) => {
  try {
    const r = await api('/dm/' + encodeURIComponent(uid), { method: 'POST' });
    chatStash[r.matchId] = { id: r.matchId, other_id: uid, other_avatar_v: r.avatarV, other_name: r.name, other_username: r.username, common: r.common };
    go('chat/' + r.matchId);
  } catch (e) { toast(e.status === 404 ? t('not_found_u') : t('err')); }
});
async function shareLink() {
  const link = `${location.origin}/?ref=${me.referral_code}`;
  try { navigator.share ? await navigator.share({ title: 'Alike', url: link }) : (await navigator.clipboard.writeText(link), toast(t('link_copied'))); } catch { /* cancelled */ }
}
initSocial({
  api, upload, t, toast, go, back, ov, startDm, shareLink, uploadAvatar, logout, saveSettings,
  me: () => me, st: () => st, notes: () => lastNotes, token: () => token, lang: () => lang, settings: () => settings,
  setLang: (l) => { lang = l; localStorage.setItem('orbit_lang', l); me.lang = l; api('/me/basic', { method: 'PUT', body: { lang: l } }).catch(() => {}); shownTab = null; refreshNavIcons(curTab); },
  markNotesRead: () => { api('/notifications/read', { method: 'POST' }).catch(() => {}); lastNotes = []; paintBell(); },
  refreshTab: () => { if ($('#ct')) renderTab(curTab); if (subOpen) routeNow(); },
  userMenu: (u) => sheet({ title: u.name, cancel: t('cancel'), actions: [{ label: 'Close friend: add / remove', onClick: async () => { try { const r = await api('/close-friends/' + u.id, { method: 'POST' }); toast(r.close ? 'Added to close friends' : 'Removed from close friends'); } catch { toast(t('err')); } } }, { label: 'Restrict / Unrestrict', onClick: async () => { try { const r = await api('/restrict/' + u.id, { method: 'POST' }); toast(r.restricted ? 'Restricted' : 'Unrestricted'); } catch { toast(t('err')); } } }, { label: t('block'), kind: 'danger', onClick: () => confirmBlock({ other_id: u.id }) }, { label: t('report'), onClick: () => pickReason({ other_id: u.id, other_name: u.name }) }] }),
});

// ---------- find partner ----------
async function findFlow() {
  closeChat(); const run = ++findRun;
  if (location.hash !== '#/find') history.replaceState({ r: 1 }, '', '#/find');
  subView(`<section class="screen center"><div id="cv"></div><h2 id="fmsg">Vibing your match...</h2><button type="button" class="btn ghost" id="fx">Cancel</button></section>`);
  globeSearch($('#cv'));
  $('#fx').onclick = () => { findRun++; go('home', { replace: true }); };
  const msgs = ['Vibing your match...', 'Checking common interests...', 'Finding people on your wavelength...', 'Almost there...'];
  let mi = 0; const rot = setInterval(() => { const el = $('#fmsg'); if (!el || run !== findRun) return clearInterval(rot); el.textContent = msgs[++mi % 4]; }, 1300);
  track('find_start');
  try {
    const [r] = await Promise.all([api('/match/find', { method: 'POST' }), sleep(FIND_MS)]);
    if (run !== findRun) return;
    r.found ? showCandidate(r.candidate) : waiting();
  } catch { if (run !== findRun) return; toast(t('err')); go('home', { replace: true }); }
}
function waiting() {
  subView(`<section class="screen center"><div id="cv"></div><h2>${t('wait_t')}</h2><p class="sub">${t('wait_s')}</p><div style="height:14px"></div><button class="btn ghost" id="bk">${t('home')}</button></section>`);
  globeSearch($('#cv'));
  $('#bk').onclick = () => go('home', { replace: true });
}
function showCandidate(c) {
  cand = c; if (location.hash !== '#/match') history.replaceState({ r: 1 }, '', '#/match');
  subView(`<section class="screen"><div class="top"><button class="back" id="bk" aria-label="${t('back')}">${ic('back')}</button></div>
  <div class="card cand">${ava(c.id, c.avatarV, c.name, 'avatar')}<h2>${esc(c.name)}${c.age ? ', ' + c.age : ''} ${c.badge != null ? badge(c.badge, { size: 26 }) : ''}</h2>${c.bio ? `<p class="sub">${esc(c.bio)}</p>` : ''}
  <div class="ring" style="background:conic-gradient(var(--lime) ${c.percent}%,#222 0)"><div class="ringin">${c.percent}%</div></div><p class="sub">${t('match_pct')}</p>
  <p style="margin:18px 0 6px"><b>${t('similar')}</b></p><div>${(c.common || []).map((x) => `<span class="chip lime">${esc(x)}</span>`).join('') || '<span class="chip">✨</span>'}</div></div>
  <div class="grow"></div><div class="row2"><button class="btn ghost" id="sk">${t('skip')}</button><button class="btn" id="cn">${t('connect')}</button></div></section>`);
  $('#bk').onclick = () => back('home');
  $('#sk').onclick = lock(async () => { try { await api('/match/skip', { method: 'POST', body: { userId: c.id } }); track('match_skip'); } catch { /* skip anyway */ } findFlow(); });
  $('#cn').onclick = lock(async () => {
    try {
      const r = await api('/match/connect', { method: 'POST', body: { userId: c.id } }); track('match_connect');
      chatStash[r.matchId] = { id: r.matchId, other_id: c.id, other_avatar_v: c.avatarV, other_name: r.name, common: r.common };
      go('chat/' + r.matchId, { replace: true });
    } catch { toast(t('err')); }
  });
}

// ---------- chat ----------
function closeChat() { document.removeEventListener('visibilitychange', onVis); if (chatCtx) { chatCtx.dead = true; clearTimeout(chatCtx.retry); try { chatCtx.ws?.close(); } catch { /* already closed */ } chatCtx = null; } }
async function openChatById(id) {
  const run = findRun;
  let m = chatStash[id] || matchesCache.find((x) => x.id === id);
  if (!m) { try { matchesCache = await api('/matches'); } catch { if (run === findRun) go('chats', { replace: true }); return; } m = matchesCache.find((x) => x.id === id); }
  if (run !== findRun) return;
  m ? openChat(m) : go('chats', { replace: true });
}
async function openChat(m) {
  closeChat();
  const cx = chatCtx = { m, msgs: [], replyTo: null, ws: null, queue: [], online: false, hasMore: false, loading: false, tries: 0, dead: false, typeOff: null, lastTyping: 0 };
  subView(`<div class="chat"><div class="chead"><button class="back" id="bk" aria-label="${t('back')}">${ic('back')}</button><button type="button" class="hav" id="hav" aria-label="${t('view_profile')}">${ava(m.other_id, m.other_avatar_v, m.other_name)}</button><div class="t"><b>${esc(m.other_name)}${placeInfo(m.other_city) ? ` ${placeInfo(m.other_city).flag} <span style="font-weight:500;font-size:12px">${placeInfo(m.other_city).time}</span>` : ''}</b><small id="st">${t('offline')}</small></div>${settings.aiOff ? '' : '<button type="button" class="back" id="wing" aria-label="AI Wingman">✨</button>'}<button class="back" id="more" aria-label="More">${ic('more')}</button></div>
  <div class="msgs" id="ms"></div><div class="cbar"><div id="rp"></div><div id="sp"></div><div class="inrow"><label class="stkb" aria-label="Send photo"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.5 5.6C3.6 5 4 4.8 4.6 4.8S5.6 5 5.7 5.6ZM8.3 4.9c.3-.6.7-.9 1.3-.9h4.8c.6 0 1 .3 1.3.9l.5 1.1H21a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4.8ZM12 7.8a5.2 5.2 0 1 0 0 10.4 5.2 5.2 0 0 0 0-10.4Zm0 1.5a3.7 3.7 0 1 1 0 7.4 3.7 3.7 0 0 1 0-7.4ZM19.5 7.8a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8Z" fill-rule="evenodd"/></svg><input type="file" id="ph" accept="image/*" hidden></label><div class="ibox"><input id="in" maxlength="2000" placeholder="${t('type_msg')}" autocomplete="off" enterkeyhint="send"><button type="button" id="sk" aria-label="${t('emoji')}">${em('grin', 26)}</button></div><button class="send" id="sd" aria-label="${t('send')}">${ic('send', 20)}</button></div></div></div>`);
  $('#bk').onclick = () => back('chats');
  $('#hav').onclick = () => { if (m.other_id) go('u/' + m.other_id); };
  $('#more').onclick = () => sheet({ title: m.other_name, cancel: t('cancel'), actions: [{ label: t('view_profile'), kind: 'primary', onClick: () => m.other_id && go('u/' + m.other_id) }, { label: t('block'), kind: 'danger', onClick: () => confirmBlock(m) }, { label: t('report'), onClick: () => pickReason({ ...m, kind: 'chat', ref: m.id }) }] });
  const input = $('#in');
  input.onkeydown = (e) => { if (e.key === 'Enter') sendMsg(); };
  $('#sd').onclick = sendMsg;
  // keep the keyboard open while tapping send or emoji
  ['#sd', '#sk'].forEach((q) => $(q).addEventListener('pointerdown', (e) => e.preventDefault()));
  $('#ph').onchange = (e) => sendPhoto(e.target);
  if ($('#wing')) $('#wing').onclick = async () => { const b = $('#wing'); b.disabled = true; try { const r = await api(`/match/${m.id}/wingman`, { method: 'POST' }); input.value = r.text; input.focus(); } catch { toast(t('err')); } b.disabled = false; };
  $('#sk').onclick = toggleStickers;
  input.oninput = () => { const n = Date.now(); if (n - cx.lastTyping > 1500) { if (!settings.hideActivity) wsSend({ t: 'typing', on: true }); cx.lastTyping = n; } clearTimeout(cx.typeOff); cx.typeOff = setTimeout(() => { wsSend({ t: 'typing', on: false }); cx.lastTyping = 0; }, 2000); };
  setupSwipe(); $('#ms').onscroll = async (e) => { if (e.target.scrollTop < 40 && cx.hasMore && !cx.loading) await loadHistory(true); };
  await loadHistory(false); if (chatCtx === cx) { connect(); document.addEventListener('visibilitychange', onVis); }
}
function confirmBlock(m) {
  if (!m.other_id) return toast(t('err'));
  sheet({ title: t('block_t'), sub: t('block_s'), cancel: t('cancel'), actions: [{ label: t('block'), kind: 'danger', onClick: async () => { try { await api('/block', { method: 'POST', body: { userId: m.other_id } }); toast(t('blocked_ok')); go('chats', { replace: true }); } catch { toast(t('err')); } } }] });
}
let reportTarget = null;
function pickReason(m) { // opens the report flow: reason -> proof screenshots -> sent
  if (!m.other_id) return toast(t('err'));
  reportTarget = { id: m.other_id, name: m.other_name || '', kind: m.kind || 'user', ref: m.ref || null }; go('report');
}
const onVis = () => { if (!document.hidden && chatCtx) wsSend({ t: 'seen' }); };

async function loadHistory(older) {
  const cx = chatCtx; if (!cx) return; cx.loading = true;
  try {
    const before = older && cx.msgs[0] ? `?before=${encodeURIComponent(cx.msgs[0].createdAt)}` : '';
    const r = await api(`/chat/${cx.m.id}/messages${before}`);
    if (chatCtx !== cx) return;
    const box = $('#ms'), h = box.scrollHeight;
    cx.msgs = [...r.messages, ...cx.msgs]; cx.hasMore = r.hasMore; render(!older);
    if (older) box.scrollTop = box.scrollHeight - h;
  } catch { toast(t('err')); }
  cx.loading = false;
}
function render(stick) {
  const cx = chatCtx; if (!cx) return; const box = $('#ms'); if (!box) return;
  const near = stick || box.scrollHeight - box.scrollTop - box.clientHeight < 120;
  const sys = cx.m.common?.length ? `<div class="sys">${em('sparkles', 18)} ${t('similar')}:<br>${cx.m.common.map((x) => `<span class="chip lime">${esc(x)}</span>`).join('')}<br><b>${t('best')}</b></div>` : '';
  const keep = new Map([...box.children].map((el) => [el._h, el]));
  const tpl = document.createElement('template');
  tpl.innerHTML = sys + cx.msgs.map((m) => {
    const mine = m.from === me.id, q = m.replyTo && cx.msgs.find((x) => x.id === m.replyTo);
    const time = new Date(m.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const tick = mine && !m.bad ? ` <b class="tick ${m.seen ? 'seen' : ''}">${m.pending ? em('clock', 12) : m.seen ? '✓✓' : '✓'}</b>` : '';
    const pic = /^:img:([0-9a-f-]{36}):$/.exec(m.text || '')?.[1];
    if (pic) return `<div class="row ${mine ? 'me' : 'them'}"><div class="bubble pic ${m.pending ? 'pend' : ''}" data-id="${esc(m.id)}"><img loading="lazy" alt="Photo" src="${mediaUrl('/media/chat/' + pic)}"><small>${time}${tick}</small></div></div>`;
    const gif = /^:gif:(https:\/\/[a-z0-9-]+\.klipy\.com\/[^\s"'<>]+):$/i.exec(m.text || '')?.[1];
    if (gif) return `<div class="row ${mine ? 'me' : 'them'}"><div class="bubble pic ${m.pending ? 'pend' : ''}" data-id="${esc(m.id)}"><img alt="GIF" src="${esc(gif)}"><small>${time}${tick}</small></div></div>`;
    const sid = isStk(m.text);
    if (sid) return `<div class="row ${mine ? 'me' : 'them'}"><div class="sk-wrap pop" data-id="${esc(m.id)}">${sticker(sid, 92)}<small>${time}${tick}</small></div></div>`;
    if (!m.bad && postRef(m.text)) return `<div class="row ${mine ? 'me' : 'them'}"><div class="bubble" data-id="${esc(m.id)}"><div class="shared" data-p="${esc(postRef(m.text))}">📷 …</div><small>${time}${tick}</small></div></div>`;
    return `<div class="row ${mine ? 'me' : 'them'}"><div class="bubble ${m.pending ? 'pend' : ''} ${m.bad ? 'bad' : ''}" data-id="${esc(m.id)}">${q ? `<div class="quote">${e3(esc(postRef(q.text) ? '📷 Post' : isStk(q.text) ? t('stickers') : /^:(img|gif):/.test(q.text) ? '📷 Photo' : q.text.slice(0, 80)))}</div>` : ''}<span>${m.bad ? em('no', 16) + ' ' + esc(t('blocked_msg')) : e3(esc(m.text))}</span><small>${time}${tick}</small></div></div>`;
  }).join('');
  const next = [...tpl.content.children].map((el) => { const h = el.outerHTML, old = keep.get(h); if (old) return old; el._h = h; return el; });
  next.forEach((el, i) => { if (box.children[i] !== el) box.insertBefore(el, box.children[i] || null); });
  while (box.children.length > next.length) box.lastChild.remove();
  if (near) box.scrollTop = box.scrollHeight;
}
function setStatus(txt, on) { const s = $('#st'); if (s) { s.textContent = txt; s.className = on ? 'on' : ''; } }
function wsSend(o) { const w = chatCtx?.ws; if (w?.readyState === 1) { w.send(JSON.stringify(o)); return true; } return false; }

async function connect() {
  const cx = chatCtx; if (!cx || cx.dead) return;
  const retry = () => { if (cx.dead) return; cx.tries++; setStatus(t('reconnecting'), false); cx.retry = setTimeout(connect, Math.min(15000, 1000 * 2 ** cx.tries)); };
  try {
    const { ticket } = await api(`/chat/${cx.m.id}/ticket`, { method: 'POST' });
    if (cx.dead) return;
    const ws = cx.ws = new WebSocket(`${WS_BASE}/ws/${cx.m.id}?ticket=${encodeURIComponent(ticket)}`);
    const ping = setInterval(() => ws.readyState === 1 && ws.send('ping'), 25000);
    ws.onopen = () => { cx.tries = 0; wsSend({ t: 'seen' }); cx.queue.splice(0).forEach((q) => { wsSend(q); }); };
    ws.onmessage = (e) => { if (e.data === 'pong') return; let d; try { d = JSON.parse(e.data); } catch { return; } onWs(d); };
    ws.onclose = () => { clearInterval(ping); if (cx.ws === ws && !cx.dead) { setStatus(t('offline'), false); retry(); } };
  } catch { retry(); }
}
function onWs(d) {
  const cx = chatCtx; if (!cx) return;
  if (d.t === 'presence') { cx.online = d.online; setStatus(d.online ? t('online') : t('offline'), d.online); }
  else if (d.t === 'typing') { setStatus(d.on ? t('typing') : cx.online ? t('online') : t('offline'), d.on || cx.online); if (d.on) { clearTimeout(cx.tt); cx.tt = setTimeout(() => setStatus(cx.online ? t('online') : t('offline'), cx.online), 3500); } }
  else if (d.t === 'unsent') { cx.msgs = cx.msgs.filter((m) => m.id !== d.id); render(false); }
  else if (d.t === 'seen') { cx.msgs.forEach((m) => { if (m.from === me.id) m.seen = true; }); render(false); }
  else if (d.t === 'msg') {
    const i = d.cid ? cx.msgs.findIndex((m) => m.id === d.cid) : -1;
    const msg = { id: d.id, from: d.from, text: d.text, replyTo: d.replyTo, createdAt: d.createdAt, seen: false };
    i >= 0 ? (cx.msgs[i] = msg) : cx.msgs.push(msg);
    render(true); if (d.from !== me.id && !document.hidden) wsSend({ t: 'seen' });
  } else if (d.t === 'blocked') {
    const m = cx.msgs.find((x) => x.id === d.cid); if (m) { m.bad = true; m.pending = false; render(true); setTimeout(() => { cx.msgs = cx.msgs.filter((x) => x.id !== d.cid); render(false); }, 2300); }
    track('contact_blocked', { reasons: d.reasons }); if (d.cooldownUntil) toast(t('cooldown'));
  } else if (d.t === 'error') toast(d.code === 'muted' ? t('muted') : d.code === 'cooldown' ? t('cooldown') : t('slow'));
}
async function sendPhoto(el) {
  const cx = chatCtx, file = el.files[0]; el.value = ''; if (!cx || !file) return;
  try {
    const { blob } = await shrinkProof(file);
    const res = await fetch(`${C.API}/chat/${cx.m.id}/photo`, { method: 'PUT', headers: { Authorization: 'Bearer ' + token }, body: blob });
    if (res.status === 403) return toast('Photo tab bhej sakte hain jab dono ke 10-10 message ho jayein');
    if (res.status === 422) return toast('Ye photo allowed nahi hai');
    if (res.status === 503) return toast('Photo abhi check nahi ho paayi');
    if (!res.ok) throw new Error('upload');
    const { key } = await res.json(), cid = 'c' + Date.now(), p = { t: 'msg', photo: key, cid };
    if (chatCtx !== cx) return;
    cx.msgs.push({ id: cid, from: me.id, text: `:img:${key}:`, createdAt: new Date().toISOString(), pending: true });
    if (!wsSend(p)) cx.queue.push(p);
    render(true);
  } catch { toast(t('err')); }
}
// the chat follows the visible area, so the typing box sits right on top of the keyboard
const fitChat = () => {
  const el = $('.chat'), v = window.visualViewport; if (!el) return;
  el.style.height = v.height + 'px'; el.style.transform = `translateY(${v.offsetTop}px)`;
  const box = $('#ms'); if (box && document.activeElement?.id === 'in') box.scrollTop = box.scrollHeight;
};
window.visualViewport?.addEventListener('resize', fitChat);
window.visualViewport?.addEventListener('scroll', fitChat);
// report / block from a feed post
document.addEventListener('click', (e) => {
  const img = e.target.closest?.('.bubble.pic img'); if (!img) return;
  const o = document.createElement('div'); o.className = 'modal'; o.innerHTML = `<img src="${esc(img.src)}" alt="Photo" style="max-width:100%;max-height:90%">`;
  o.onclick = () => o.remove(); document.body.appendChild(o);
});
document.addEventListener('alike:postmenu', (e) => {
  const u = e.detail, m = { other_id: u.id, other_name: u.name, kind: 'post', ref: u.ref };
  sheet({ title: u.name, cancel: t('cancel'), actions: [{ label: t('report'), kind: 'primary', onClick: () => pickReason(m) }, { label: t('block'), kind: 'danger', onClick: () => confirmBlock(m) }] });
});
// hold your own message to unsend it
let holdT = null;
const stopHold = () => clearTimeout(holdT);
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest?.('.row.me [data-id]'); stopHold();
  if (!el || el.dataset.id.startsWith('c')) return;
  holdT = setTimeout(() => sheet({ title: 'Message', cancel: t('cancel'), actions: [{ label: 'Unsend', kind: 'danger', onClick: () => { if (!wsSend({ t: 'unsend', id: el.dataset.id })) toast(t('err')); } }] }), 420);
});
// the phone's own long-press menu would cancel the hold
document.addEventListener('contextmenu', (e) => { if (e.target.closest?.('.row.me [data-id]')) e.preventDefault(); });
['pointerup', 'pointercancel', 'pointermove'].forEach((n) => document.addEventListener(n, (e) => { if (n !== 'pointermove' || Math.abs(e.movementX) + Math.abs(e.movementY) > 4) stopHold(); }));
function sendMsg() {
  const cx = chatCtx, inp = $('#in'); const text = inp?.value.trim(); if (!cx || !text) return;
  const cid = 'c' + Math.random().toString(36).slice(2) + Date.now();
  const p = { t: 'msg', text, cid, replyTo: cx.replyTo?.id && !cx.replyTo.id.startsWith('c') ? cx.replyTo.id : undefined };
  cx.msgs.push({ id: cid, from: me.id, text, replyTo: p.replyTo, createdAt: new Date().toISOString(), pending: true });
  if (!wsSend(p)) cx.queue.push(p); // offline: queued, sent on reconnect
  inp.value = ''; clearReply(); render(true); wsSend({ t: 'typing', on: false });
}
function setReply(id) { const m = chatCtx?.msgs.find((x) => x.id === id); if (!m || m.bad || id.startsWith('c')) return; chatCtx.replyTo = m; $('#rp').innerHTML = `<div class="reply"><span>↩ ${e3(esc(postRef(m.text) ? '📷 Post' : /^:(img|gif):/.test(m.text) ? '📷 Photo' : m.text.slice(0, 60)))}</span><b id="xr" role="button" aria-label="${t('cancel')}">${ic('close', 16)}</b></div>`; $('#xr').onclick = clearReply; $('#in').focus(); }
function clearReply() { if (chatCtx) chatCtx.replyTo = null; const r = $('#rp'); if (r) r.innerHTML = ''; }
function setupSwipe() { // swipe a bubble to the right to reply
  const box = $('#ms'); let sw = null;
  box.addEventListener('pointerdown', (e) => { const b = e.target.closest('.bubble'); if (b) sw = { b, x: e.clientX, y: e.clientY, dx: 0, lock: false }; });
  box.addEventListener('pointermove', (e) => {
    if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
    if (!sw.lock && Math.abs(dy) > Math.abs(dx) + 6) { sw = null; return; }
    if (dx > 8) sw.lock = true;
    if (sw.lock) { sw.dx = Math.max(0, Math.min(dx, 80)); sw.b.style.transform = `translateX(${sw.dx}px)`; }
  });
  const end = () => { if (!sw) return; sw.b.style.transform = ''; if (sw.dx > 55) { haptic(8); setReply(sw.b.dataset.id); } sw = null; };
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => box.addEventListener(ev, end));
}

// ---------- streaks, badges, stickers ----------
async function doCheckin() { try { st = await api('/streak/checkin', { method: 'POST' }); } catch { /* streak is optional */ } }
function popBadges(list) {
  const tier = list[list.length - 1], o = document.createElement('div'); o.className = 'modal';
  o.innerHTML = `<div class="mcard"><div class="burst">${badge(tier, { size: 150 })}</div><h2>${t('badge_new')}</h2><p class="sub" style="margin-bottom:18px">${BADGE_DAYS[tier]} ${t('days_n')} · ${t('day_streak')}</p><button class="btn" id="mk">${t('awesome')}</button></div>`;
  document.body.appendChild(o); o.querySelector('#mk').onclick = () => o.remove();
}
const postRef = (txt) => /^:post:([\w-]{1,64}):$/.exec(txt || '')?.[1];
// fill shared-post bubbles after the chat re-renders
const postCache = new Map();
new MutationObserver(() => document.querySelectorAll('.shared:not([data-done])').forEach(async (el) => {
  el.dataset.done = '1';
  try {
    if (!postCache.has(el.dataset.p)) postCache.set(el.dataset.p, api(`/post/${el.dataset.p}`));
    const p = await postCache.get(el.dataset.p);
    el.innerHTML = `<img src="${esc(mediaUrl(p.media))}" alt="" style="width:200px;max-width:100%;border-radius:14px;display:block"><b style="display:block;margin-top:6px">${esc(p.user.name)}</b>${p.caption ? `<span>${esc(p.caption)}</span>` : ''}`;
  } catch { postCache.delete(el.dataset.p); el.textContent = lang === 'hi' ? 'पोस्ट उपलब्ध नहीं है' : 'Post unavailable'; }
})).observe(document.body, { childList: true, subtree: true });
// tapping a shared post in a chat opens it
document.addEventListener('click', async (e) => {
  const el = e.target.closest?.('.shared'); if (!el) return;
  try { openPost([await postCache.get(el.dataset.p)], 0); } catch { toast(t('err')); }
});
const isStk = (txt) => { const r = /^:(st_[a-z]+):$/.exec(txt || ''); return r && STICKER_IDS.includes(r[1]) ? r[1] : null; };
function toggleStickers() {
  const sp = $('#sp'); if (!sp) return; if (sp.innerHTML) { sp.innerHTML = ''; return; }
  const draw = (tab) => {
    sp.innerHTML = `<div class="spanel"><div class="sptabs"><button type="button" class="${tab === 'e' ? 'on' : ''}" data-k="e">${t('emoji')}</button><button type="button" class="${tab === 's' ? 'on' : ''}" data-k="s">${t('stickers')}</button><button type="button" class="${tab === 'g' ? 'on' : ''}" data-k="g">GIF</button></div>
      <div class="spgrid ${tab}">${tab === 'e' ? PICKER.map((n) => `<button type="button" data-e="${n}" aria-label="${n.replace('_', ' ')}">${em(n, 38)}</button>`).join('') : STICKER_IDS.map((x) => `<button type="button" data-s="${x}" aria-label="${x.slice(3)}">${sticker(x, 54)}</button>`).join('')}</div></div>`;
    if (tab === 'g') gifTab(sp.querySelector('.spgrid'));
    sp.querySelectorAll('.sptabs button').forEach((b) => b.onclick = () => draw(b.dataset.k));
    sp.querySelectorAll('[data-e]').forEach((b) => b.onclick = () => { const inp = $('#in'); if (!inp) return; const c = CHAR[b.dataset.e] || ''; const a = inp.selectionStart ?? inp.value.length; inp.setRangeText(c, a, inp.selectionEnd ?? a, 'end'); haptic(4); });
    sp.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => { sendSticker(b.dataset.s); sp.innerHTML = ''; });
  };
  draw('e');
}
function gifTab(grid) {
  grid.innerHTML = '<input class="gifq" type="search" maxlength="40" placeholder="Search KLIPY" aria-label="Search KLIPY"><div class="gifs"></div>';
  const input = grid.querySelector('input'), list = grid.querySelector('.gifs'); let timer, last = 0;
  const load = async () => {
    const n = ++last; list.textContent = '…';
    try {
      const items = await api(`/gifs?q=${encodeURIComponent(input.value.trim())}`);
      if (n !== last) return;
      if (!Array.isArray(items)) throw new Error('gif');
      list.innerHTML = items.map((g, i) => `<button type="button" data-i="${i}"><img loading="lazy" alt="GIF" src="${esc(g.thumb)}"></button>`).join('') || 'No GIFs';
      list.querySelectorAll('button').forEach((b) => b.onclick = () => sendGif(items[b.dataset.i].url));
    } catch { if (n === last) list.textContent = t('err'); }
  };
  input.oninput = () => { clearTimeout(timer); timer = setTimeout(load, 400); };
  load();
}
function sendGif(url) {
  const cx = chatCtx; if (!cx) return;
  const cid = 'c' + Date.now(), p = { t: 'msg', gif: url, cid };
  cx.msgs.push({ id: cid, from: me.id, text: `:gif:${url}:`, createdAt: new Date().toISOString(), pending: true });
  if (!wsSend(p)) cx.queue.push(p);
  const sp = $('#sp'); if (sp) sp.innerHTML = '';
  render(true);
}
function sendSticker(sid) {
  const cx = chatCtx; if (!cx) return;
  const cid = 'c' + Math.random().toString(36).slice(2) + Date.now(), p = { t: 'msg', sticker: sid, cid };
  cx.msgs.push({ id: cid, from: me.id, text: `:${sid}:`, createdAt: new Date().toISOString(), pending: true });
  if (!wsSend(p)) cx.queue.push(p);
  render(true);
}

// a failed avatar or photo becomes an initial on a tinted tile instead of a broken icon
document.addEventListener('error', (e) => {
  const im = e.target; if (!(im instanceof HTMLImageElement) || im.dataset.fb === undefined || im.dataset.dead) return;
  im.dataset.dead = 1;
  if (!im.classList.contains('ava') && !im.classList.contains('avatar') && !im.classList.contains('sav') && !im.classList.contains('pavi') && !im.classList.contains('tbav') && !im.classList.contains('sav2') && !im.classList.contains('fimg')) { im.style.visibility = 'hidden'; return; }
  const d = document.createElement('div'); d.className = im.className.replace(/\bimg\b/, '').trim() + (im.classList.contains('fimg') ? ' fph' : ''); d.textContent = im.dataset.fb || '?'; im.replaceWith(d);
}, true);
// ---------- resilience: offline bar, stray errors, service worker ----------
function netBar(off) {
  let b = $('#offbar');
  if (off && !b) { b = document.createElement('div'); b.id = 'offbar'; b.setAttribute('role', 'status'); b.textContent = t('offline_bar'); document.body.appendChild(b); }
  if (!off && b) b.remove();
}
window.addEventListener('offline', () => netBar(true));
window.addEventListener('online', () => {
  netBar(false);
  const cx = chatCtx; if (cx && !cx.dead && cx.ws?.readyState !== 1) { clearTimeout(cx.retry); cx.tries = 0; connect(); }
  if ($('.shell')) refreshUnread();
});
if (!navigator.onLine) netBar(true);
let lastErr = 0;
window.addEventListener('unhandledrejection', (e) => { if (e.reason?.message === 'unauthorized') return; if (Date.now() - lastErr > 4000) { lastErr = Date.now(); toast(t('err')); } });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
boot();

// screen-time reminder: counts visible minutes per day on this device
setInterval(() => {
  try {
    if (document.hidden) return;
    const limit = Number(localStorage.getItem('alike_limit')), day = new Date().toDateString();
    if (!limit) return;
    let s = JSON.parse(localStorage.getItem('alike_time') || '{}');
    if (s.day !== day) s = { day, min: 0 };
    s.min++;
    if (s.min % limit === 0) sheet({ title: 'Break time', sub: `Aaj aapne ${s.min} minute app chalayi hai.`, cancel: 'OK', actions: [] });
    localStorage.setItem('alike_time', JSON.stringify(s));
  } catch { /* storage blocked */ }
}, 60000);
