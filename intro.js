// Alike opening: eight feature cards circle on an ellipse (cards never tilt; depth comes only from sin θ),
// the two-line title de-blurs letter by letter, the keyword gets a lime marker sweep, then the ring hands off to the app.
// 150 frames @30fps. Card contents are frozen on frame 0 until f24, then all eight start playing.
import { flame, badge, sticker } from './art.js';
import { e3 } from './emoji3d.js';

const FPS = 30, END = 146, PLAY = 24;
const CW = 150, CH = 84.375, RX = 192, RY = 118, OMEGA = 0.3; // design units for a 390px-wide phone
const LIME = '#C8F500';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (f, a, d) => clamp((f - a) / d);
const quintOut = (x) => 1 - Math.pow(1 - x, 5);
const expoOut = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const smooth = (x) => x * x * (3 - 2 * x);
function spring(f) { // damping 20, stiffness 190, mass 1
  if (f <= 0) return 0;
  const t = f / FPS, w0 = Math.sqrt(190), z = 20 / (2 * w0), wd = w0 * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t));
}
const TXT = {
  en: { up: 'Meet people who are', key: 'Alike', sub: 'FRIENDS & PARTNERS' },
  hi: { up: 'आपके जैसे लोगों से मिलो', key: 'Alike', sub: 'FRIENDS & PARTNERS' },
};
const grapheme = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
const chars = (s) => (grapheme ? [...grapheme.segment(s)].map((x) => x.segment) : Array.from(s));
const MASCOT = '<svg width="1em" height="1em" viewBox="120 150 280 220"><path d="M150 330c-40-10-55-70-20-100 5-50 60-80 105-60 30-25 85-10 100 35 45 10 55 70 25 100-20 25-60 30-85 20-30 20-80 20-100 0-10 5-20 5-25 5z" fill="#C8F500"/><ellipse cx="215" cy="255" rx="16" ry="30" fill="#000"/><ellipse cx="297" cy="255" rx="16" ry="30" fill="#000"/></svg>';

// keyframes for "appears at `at`%, stays until `out`%, leaves" inside one 4.4 s card loop
const K = (name, at, out, from = 'translateY(24px) scale(.92)') =>
  `@keyframes ${name}{0%,${at}%{opacity:0;transform:${from};animation-timing-function:cubic-bezier(.2,.9,.3,1.15)}${at + 7}%,${out}%{opacity:1;transform:none;animation-timing-function:ease-in}${out + 5}%,100%{opacity:0;transform:${from}}}`;
const T = '4.4s';
const KF = [
  K('mp1', 30, 88, 'translateX(60px) scale(.9)'), K('mp2', 40, 88, 'translateX(60px) scale(.9)'), K('mp3', 50, 88, 'translateX(60px) scale(.9)'),
  K('qs1', 14, 36, 'scale(.97)'), K('qs2', 40, 62, 'scale(.97)'), K('qs3', 66, 88, 'scale(.97)'),
  K('cb1', 8, 88), K('cb2', 26, 88), K('cb3', 46, 88),
  K('st1', 6, 88, 'scale(.3) rotate(-18deg)'), K('st2', 18, 88, 'scale(.3) rotate(14deg)'), K('st3', 30, 88, 'scale(.3) rotate(-10deg)'),
  K('shw', 30, 88, 'scale(.4)'),
].join('');

const CSS = `
@property --n{syntax:'<integer>';inherits:false;initial-value:0}
@property --d{syntax:'<integer>';inherits:false;initial-value:7}
.ik{position:fixed;inset:0;z-index:9999;overflow:hidden;touch-action:none;color:#fff;font-family:'Plus Jakarta Sans',system-ui,sans-serif;background:radial-gradient(120% 80% at 50% 42%,#1c1d21 0%,#0c0c0f 58%,#050506 100%);-webkit-tap-highlight-color:transparent}
.ik-world{position:absolute;inset:0;will-change:transform}
.ik-orbit{position:absolute;inset:0;z-index:1}
.ik-cards{position:absolute;inset:0}
.ik-card{position:absolute;left:0;top:0;overflow:hidden;border-radius:calc(7px*var(--u));background:#101113;box-shadow:0 8px 22px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.1);will-change:transform,filter,opacity;opacity:0}
.ik-in{position:absolute;left:0;top:0;width:960px;height:540px;transform-origin:0 0}
.ik-dim{position:absolute;inset:0;background:#07070a;opacity:0;z-index:3;pointer-events:none}
.ik-shine{position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,0) 40%);opacity:0;z-index:2;pointer-events:none}
.ik-scrim{position:absolute;z-index:20;pointer-events:none;background:radial-gradient(closest-side,rgba(8,8,10,.94) 0%,rgba(8,8,10,.72) 50%,rgba(8,8,10,0) 100%)}
.ik-title{position:absolute;left:0;right:0;z-index:30;transform:translateY(-50%);display:flex;flex-direction:column;align-items:center;gap:calc(4px*var(--u));pointer-events:none}
.ik-up{font-size:calc(21px*var(--u));font-weight:500;color:#a4a4ab;white-space:nowrap;line-height:1.3}
.ik-key{position:relative;display:inline-block;font-size:calc(74px*var(--u));font-weight:800;line-height:1.08;white-space:nowrap;letter-spacing:-.02em}
.ik-w{position:relative;z-index:1;display:block;color:#fff}
.ik-ink{position:absolute;left:0;top:0;z-index:2;display:block;color:#0b0b0b}
.ik-mk{position:absolute;z-index:0;left:-.14em;right:-.14em;top:.12em;bottom:.04em;border-radius:.14em;background:${LIME};transform-origin:left center;transform:scaleX(0)}
.ik-ch{display:inline-block;font-style:normal;will-change:transform,filter,opacity;opacity:0}
.ik-sub{display:flex;align-items:center;gap:.7em;margin-top:calc(10px*var(--u));font-size:calc(12px*var(--u));font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:600;letter-spacing:.2em;color:#8d8d93;opacity:0}
.ik-sub svg{font-size:1.5em}
.ik-skip{position:absolute;z-index:40;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 26px);text-align:center;font:600 10px ui-monospace,Menlo,monospace;letter-spacing:.25em;color:#fff;opacity:0}
/* ---- card contents (drawn on a 960x540 board) ---- */
.k{position:absolute;inset:0;overflow:hidden;background:linear-gradient(155deg,#1a1b1f 0%,#0d0d10 72%);font-weight:800;color:#fff}
.ab{position:absolute}
.ik .k,.ik .k *,.ik .k *::before,.ik .k *::after{animation-play-state:paused!important}
.ik.go .k,.ik.go .k *,.ik.go .k *::before,.ik.go .k *::after{animation-play-state:running!important}
.dip{animation:kdip ${T} linear infinite}
@keyframes kdip{0%,88%{opacity:1}95%,100%{opacity:.12}}
${KF}
.ghost,.pill{width:400px;height:92px;border-radius:46px;box-sizing:border-box}
.ghost{border:4px solid #2a2b30}
.pill{display:flex;align-items:center;justify-content:center;font-size:50px;background:rgba(200,245,0,.14);border:4px solid ${LIME};color:${LIME}}
.mp1{animation:mp1 ${T} linear infinite}.mp2{animation:mp2 ${T} linear infinite}.mp3{animation:mp3 ${T} linear infinite}
.m-arc{animation:marc ${T} linear infinite}
@keyframes marc{0%{stroke-dashoffset:100;opacity:1;animation-timing-function:cubic-bezier(.2,.7,.2,1)}38%,90%{stroke-dashoffset:8;opacity:1}97%{stroke-dashoffset:8;opacity:0}100%{stroke-dashoffset:100;opacity:0}}
.m-num{display:flex;align-items:center;justify-content:center;font-size:118px;letter-spacing:-2px;counter-reset:n var(--n);animation:mnum ${T} linear infinite}
.m-num::after{content:counter(n) '%'}
@keyframes mnum{0%{--n:0}38%,100%{--n:92}}
.q-fill{transform-origin:left center;animation:qfill ${T} linear infinite}
@keyframes qfill{0%,14%{transform:scaleX(.08)}24%,40%{transform:scaleX(.36)}50%,66%{transform:scaleX(.66)}76%,100%{transform:scaleX(1)}}
.opt{width:820px;height:74px;border-radius:26px;border:4px solid #2a2b30;box-sizing:border-box;display:flex;align-items:center;gap:26px;padding:0 24px}
.opt b{width:36px;height:36px;border-radius:50%;border:4px solid #3a3b40;box-sizing:border-box;font-size:24px;display:grid;place-items:center;color:#0b0b0b}
.opt s{height:22px;border-radius:11px;background:#2e2f34;display:block}
.opt.sel{background:rgba(200,245,0,.13);border-color:${LIME}}.opt.sel b{background:${LIME};border-color:${LIME}}.opt.sel s{background:rgba(200,245,0,.5)}
.qs1{animation:qs1 ${T} linear infinite}.qs2{animation:qs2 ${T} linear infinite}.qs3{animation:qs3 ${T} linear infinite}
.bub{height:88px;border-radius:44px;display:flex;align-items:center;justify-content:center;font-size:52px;box-sizing:border-box;white-space:nowrap}
.bub.in{background:#26272c}.bub.out{background:${LIME};color:#0b0b0b}
.gb{border:4px dashed #24252a;border-radius:44px;height:88px;box-sizing:border-box}
.cb1{animation:cb1 ${T} linear infinite}.cb2{animation:cb2 ${T} linear infinite}.cb3{animation:cb3 ${T} linear infinite}
.td{width:22px;height:22px;border-radius:50%;background:#9a9aa1;margin:0 9px;animation:tdot 1s ease-in-out infinite}
.td:nth-child(2){animation-delay:.15s}.td:nth-child(3){animation-delay:.3s}
@keyframes tdot{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-14px);opacity:1}}
.fl{transform-origin:50% 90%;animation:flick 1.1s ease-in-out infinite alternate}
@keyframes flick{0%{transform:scale(1) rotate(-1.5deg)}100%{transform:scale(1.05,1.08) rotate(1.5deg)}}
.s-num{left:430px;top:80px;font-size:250px;line-height:1;color:${LIME};letter-spacing:-6px;counter-reset:d var(--d);animation:snum ${T} linear infinite,snpop ${T} linear infinite}
.s-num::after{content:counter(d)}
@keyframes snum{0%,40%{--d:7}44%,100%{--d:8}}
@keyframes snpop{0%,40%{transform:scale(1)}48%{transform:scale(1.16)}58%,100%{transform:scale(1)}}
.dot{width:50px;height:50px;border-radius:50%;background:${LIME}}
.dot.sd{background:transparent;border:5px solid #3a3b40;box-sizing:border-box;animation:sdot ${T} linear infinite}
@keyframes sdot{0%,40%{background:transparent;border-color:#3a3b40;transform:scale(1)}47%{background:${LIME};border-color:${LIME};transform:scale(1.4)}58%,100%{background:${LIME};border-color:${LIME};transform:scale(1)}}
.b-un{animation:bun ${T} linear infinite}
@keyframes bun{0%,26%{filter:grayscale(1) brightness(.38);transform:scale(.86)}38%{filter:none;transform:scale(1.14)}46%,90%{filter:none;transform:scale(1)}97%,100%{filter:grayscale(1) brightness(.38);transform:scale(.86)}}
.b-ring{border:6px solid ${LIME};border-radius:50%;opacity:0;animation:bburst ${T} linear infinite}
@keyframes bburst{0%,26%{opacity:0;transform:scale(.6)}30%{opacity:.9}56%,100%{opacity:0;transform:scale(1.9)}}
.bl{width:240px;text-align:center;font-size:62px;color:#6b6c72}
.bl.u{animation:blab ${T} linear infinite}
@keyframes blab{0%,30%{color:#6b6c72}38%,90%{color:${LIME}}97%,100%{color:#6b6c72}}
.gc{width:230px;height:230px;border-radius:50%;border:4px dashed #2a2b30;box-sizing:border-box}
.st{width:230px;height:230px}.st1{animation:st1 ${T} linear infinite}.st2{animation:st2 ${T} linear infinite}.st3{animation:st3 ${T} linear infinite}
.bob{animation:sbob 1.8s ease-in-out infinite alternate}.st2 .bob{animation-delay:-.6s}.st3 .bob{animation-delay:-1.2s}
@keyframes sbob{0%{transform:translateY(0) rotate(-3deg)}100%{transform:translateY(-16px) rotate(3deg)}}
.dg{font-family:ui-monospace,Menlo,monospace;font-size:88px;letter-spacing:6px;color:#e8e8ea;animation:sdig ${T} linear infinite}
@keyframes sdig{0%,24%{filter:blur(0);opacity:1}34%,88%{filter:blur(18px);opacity:.45}96%,100%{filter:blur(0);opacity:1}}
.shw{animation:shw ${T} linear infinite}
.l1{animation:l1 ${T} linear infinite}.l2{animation:l2 ${T} linear infinite}
@keyframes l1{0%,32%{opacity:1;filter:blur(0);transform:none}42%,84%{opacity:0;filter:blur(10px);transform:translateY(-24px)}94%,100%{opacity:1;filter:blur(0);transform:none}}
@keyframes l2{0%,32%{opacity:0;filter:blur(10px);transform:translateY(24px)}42%,84%{opacity:1;filter:blur(0);transform:none}94%,100%{opacity:0;filter:blur(10px);transform:translateY(24px)}}
.thumb{animation:tm ${T} linear infinite}
@keyframes tm{0%{transform:translateX(0)}32%{transform:translateX(0);animation-timing-function:cubic-bezier(.6,0,.2,1)}42%,84%{transform:translateX(250px)}84.1%{animation-timing-function:cubic-bezier(.6,0,.2,1)}94%,100%{transform:translateX(0)}}
.tl{display:flex;align-items:center;justify-content:center;font-size:58px;width:240px;height:110px}
.tl.a{animation:ta ${T} linear infinite}.tl.b{animation:tb ${T} linear infinite}
@keyframes ta{0%,32%{color:#0b0b0b}42%,84%{color:#8d8d93}94%,100%{color:#0b0b0b}}
@keyframes tb{0%,32%{color:#8d8d93}42%,84%{color:#0b0b0b}94%,100%{color:#8d8d93}}
`;

function cardsHtml() {
  const HDR = `<div class="ab" style="left:60px;top:44px;width:84px;height:84px;border-radius:50%;background:#2d2e33"></div><div class="ab" style="left:170px;top:52px;width:260px;height:28px;border-radius:14px;background:#3a3b40"></div><div class="ab" style="left:170px;top:98px;width:22px;height:22px;border-radius:50%;background:${LIME}"></div><div class="ab" style="left:204px;top:101px;width:130px;height:16px;border-radius:8px;background:#26272b"></div>`;
  const shield = `<svg viewBox="0 0 100 120" width="230" height="276"><path d="M50 6 L90 22 V58 C90 86 70 106 50 114 C30 106 10 86 10 58 V22Z" fill="${LIME}"/><path d="M32 60 L45 73 L70 44" fill="none" stroke="#0b0b0b" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const widths = [400, 320, 460];
  const match = `<div class="k"><div class="dip ab" style="inset:0">
<svg class="ab" style="left:60px;top:95px" width="350" height="350" viewBox="0 0 120 120"><circle cx="60" cy="60" r="48" fill="none" stroke="#2a2b30" stroke-width="13"/><circle class="m-arc" cx="60" cy="60" r="48" fill="none" stroke="${LIME}" stroke-width="13" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" transform="rotate(-90 60 60)"/></svg>
<div class="ab m-num" style="left:60px;top:95px;width:350px;height:350px"></div>
${[['Music 🎵', 130], ['Cricket 🏏', 250], ['Travel ✈️', 370]].map(([t, y], i) => `<div class="ab ghost" style="left:480px;top:${y}px"></div><div class="ab pill mp${i + 1}" style="left:480px;top:${y}px">${e3(t, '1.2em')}</div>`).join('')}
</div></div>`;
  const quiz = `<div class="k"><div class="dip ab" style="inset:0">
<div class="ab" style="left:70px;top:56px;width:820px;height:22px;border-radius:11px;background:#26272b"></div>
<div class="ab q-fill" style="left:70px;top:56px;width:820px;height:22px;border-radius:11px;background:${LIME}"></div>
<div class="ab" style="left:70px;top:128px;width:660px;height:38px;border-radius:19px;background:#34353a"></div>
<div class="ab" style="left:70px;top:186px;width:440px;height:38px;border-radius:19px;background:#26272b"></div>
${[0, 1, 2].map((i) => `<div class="ab opt" style="left:70px;top:${262 + i * 88}px"><b></b><s style="width:${widths[i]}px"></s></div>`).join('')}
${[[1, 'qs1'], [0, 'qs2'], [2, 'qs3']].map(([r, k]) => `<div class="ab opt sel ${k}" style="left:70px;top:${262 + r * 88}px"><b>✓</b><s style="width:${widths[r]}px"></s></div>`).join('')}
</div></div>`;
  const chat = `<div class="k"><div class="dip ab" style="inset:0">${HDR}
<div class="ab gb" style="left:60px;top:168px;width:360px"></div><div class="ab gb" style="left:520px;top:278px;width:380px"></div><div class="ab gb" style="left:60px;top:388px;width:260px"></div>
<div class="ab bub in cb1" style="left:60px;top:168px;width:360px">${e3('Hey 👋','1.2em')}</div>
<div class="ab bub out cb2" style="left:520px;top:278px;width:380px">${e3('Hii 😄','1.2em')}</div>
<div class="ab bub in cb3" style="left:60px;top:388px;width:260px"><i class="td"></i><i class="td"></i><i class="td"></i></div>
</div></div>`;
  const streak = `<div class="k"><div class="dip ab" style="inset:0">
<div class="ab fl" style="left:60px;top:100px;width:300px;height:340px">${flame(2, 290)}</div>
<div class="ab s-num"></div>
<div class="ab" style="left:436px;top:352px;width:300px;height:30px;border-radius:15px;background:#34353a"></div>
<div class="ab" style="left:430px;top:420px;display:flex;gap:24px">${'<i class="dot"></i>'.repeat(6)}<i class="dot sd"></i></div>
</div></div>`;
  const badges = `<div class="k">${[0, 1, 2].map((i) => `<div class="ab" style="left:${70 + i * 290}px;top:70px;width:240px;height:290px"><div class="ab ${i === 2 ? 'b-un' : ''}" style="left:20px;top:20px">${badge(i, { size: 200 })}</div>${i === 2 ? '<div class="ab b-ring" style="left:20px;top:40px;width:200px;height:200px"></div>' : ''}</div><div class="ab bl ${i === 2 ? 'u' : ''}" style="left:${70 + i * 290}px;top:390px">${['3d', '7d', '14d'][i]}</div>`).join('')}</div>`;
  const stk = `<div class="k">${['st_love', 'st_cool', 'st_party'].map((id, i) => `<div class="ab gc" style="left:${80 + i * 285}px;top:110px"></div><div class="ab st st${i + 1}" style="left:${80 + i * 285}px;top:110px"><div class="bob">${sticker(id, 230)}</div></div>`).join('')}<div class="ab" style="left:70px;top:410px;width:820px;height:76px;border-radius:38px;background:#1f2024"></div></div>`;
  const safe = `<div class="k"><div class="dip ab" style="inset:0">${HDR}
<div class="ab bub in" style="left:90px;top:190px;width:780px;height:130px;border-radius:56px"><span class="dg">98765 43210</span></div>
<div class="ab" style="left:90px;top:352px;width:520px;height:30px;border-radius:15px;background:#26272b"></div>
<div class="ab b-ring" style="left:350px;top:150px;width:260px;height:260px;animation-delay:0s"></div>
<div class="ab shw" style="left:365px;top:130px;width:230px;height:276px">${shield}</div>
</div></div>`;
  const lng = `<div class="k">
<div class="ab bub in" style="left:90px;top:80px;width:780px;height:200px;border-radius:80px;font-size:120px"><span class="l1">Hello</span><span class="l2 ab" style="color:${LIME}">नमस्ते</span></div>
<div class="ab" style="left:230px;top:340px;width:500px;height:130px;border-radius:65px;background:#1f2024;border:4px solid #2e2f34;box-sizing:border-box"></div>
<div class="ab thumb" style="left:240px;top:350px;width:240px;height:110px;border-radius:55px;background:${LIME}"></div>
<div class="ab tl a" style="left:240px;top:350px">EN</div><div class="ab tl b" style="left:490px;top:350px">हिं</div>
</div>`;
  // ring order: colourful cards (streak, badges, stickers) sit on alternate slots
  return [match, streak, chat, badges, quiz, stk, safe, lng];
}

// opts: lang ('en'|'hi'), onDone, autoplay (false = caller drives frame(f), used for tests)
export function playIntro({ lang = 'en', onDone, autoplay = true } = {}) {
  const tx = TXT[lang] || TXT.en;
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.className = 'ik'; root.setAttribute('aria-hidden', 'true');
  const ch = (c) => `<i class="ik-ch">${c === ' ' ? '&nbsp;' : c}</i>`;
  const keyHtml = chars(tx.key).map(ch).join('');
  root.innerHTML = `<div class="ik-world"><svg class="ik-orbit"><ellipse fill="none" stroke="${LIME}" stroke-opacity=".16" stroke-width="1" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>
<div class="ik-cards">${cardsHtml().map((h) => `<div class="ik-card"><div class="ik-in">${h}</div><div class="ik-shine"></div><div class="ik-dim"></div></div>`).join('')}</div>
<div class="ik-scrim"></div>
<div class="ik-title"><div class="ik-up">${chars(tx.up).map(ch).join('')}</div><div class="ik-key"><span class="ik-mk"></span><span class="ik-w">${keyHtml}</span><span class="ik-ink">${keyHtml}</span></div><div class="ik-sub">${MASCOT}<span>${tx.sub}</span></div></div></div>
<div class="ik-skip">TAP TO SKIP</div>`;
  document.body.appendChild(root);

  const q = (s) => [...root.querySelectorAll(s)];
  const world = root.querySelector('.ik-world'), ell = root.querySelector('ellipse'), orb = root.querySelector('.ik-orbit');
  const scrim = root.querySelector('.ik-scrim'), title = root.querySelector('.ik-title'), sub = root.querySelector('.ik-sub'), skipEl = root.querySelector('.ik-skip');
  const mk = root.querySelector('.ik-mk'), wBox = root.querySelector('.ik-w'), inkBox = root.querySelector('.ik-ink');
  const upEls = q('.ik-up .ik-ch'), wEls = q('.ik-w .ik-ch'), inkEls = q('.ik-ink .ik-ch');
  const cards = q('.ik-card').map((el) => ({ el, dim: el.querySelector('.ik-dim'), shine: el.querySelector('.ik-shine'), inn: el.querySelector('.ik-in') }));
  let w = 0, h = 0, u = 1, cx = 0, cy = 0, cw = 0, chh = 0, keyW = 0;

  function layout() {
    w = root.clientWidth; h = root.clientHeight;
    u = Math.min(w / 390, 1.35, h / 640);
    cx = w / 2; cy = h * 0.43; cw = CW * u; chh = CH * u;
    root.style.setProperty('--u', u);
    cards.forEach((c) => { c.el.style.width = cw + 'px'; c.el.style.height = chh + 'px'; c.inn.style.transform = `scale(${cw / 960})`; });
    orb.setAttribute('width', w); orb.setAttribute('height', h); ell.setAttribute('cx', cx); ell.setAttribute('cy', cy);
    const sw = 350 * u, sh = 220 * u;
    Object.assign(scrim.style, { left: cx - sw / 2 + 'px', top: cy - sh / 2 + 'px', width: sw + 'px', height: sh + 'px' });
    title.style.top = cy + 'px'; world.style.transformOrigin = `${cx}px ${cy}px`; keyW = 0;
  }
  layout();
  addEventListener('resize', layout);

  function charFx(el, f, start, dur, fs) { // blur resolves over the whole duration, the drop only over the first third (quint-out)
    const p = quintOut(seg(f, start, dur)), pt = quintOut(seg(f, start, dur / 3));
    el.style.opacity = Math.min(1, p * 2.2).toFixed(3);
    el.style.transform = `translateY(${((1 - pt) * fs * 0.22).toFixed(2)}px)`;
    el.style.filter = p >= 1 ? 'none' : `blur(${((1 - p) * fs / 6).toFixed(2)}px)`;
  }

  function frame(f) {
    const ts = f / FPS, rs = 0.62 + 0.38 * expoOut(seg(f, 0, PLAY));
    if (f >= PLAY) root.classList.add('go');
    ell.setAttribute('rx', RX * u * rs); ell.setAttribute('ry', RY * u * rs);
    ell.setAttribute('stroke-dashoffset', (1 - quintOut(seg(f, 0, 30))).toFixed(4));
    cards.forEach((c, i) => {
      const th = -Math.PI / 2 + (i * Math.PI) / 4 + ts * OMEGA, d = Math.sin(th);
      const x = cx + Math.cos(th) * RX * u * rs, y = cy + d * RY * u * rs;
      const fp = seg(f, 2 + 1.5 * i, 11), sc = (1 + 0.12 * d) * (0.9 + 0.1 * quintOut(fp));
      const bl = d < 0 ? Math.round(-d * 1.6 * u * 5) / 5 : 0;
      const s = c.el.style;
      s.transform = `translate3d(${(x - cw / 2).toFixed(2)}px,${(y - chh / 2).toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
      s.zIndex = 10 + Math.round(d * 5); s.opacity = fp.toFixed(3); s.filter = bl ? `blur(${bl}px)` : 'none';
      c.dim.style.opacity = d < 0 ? (-d * 0.5).toFixed(3) : 0;
      c.shine.style.opacity = d > 0 ? (d * 0.8).toFixed(3) : 0;
    });
    const fsUp = 21 * u, fsKey = 74 * u;
    upEls.forEach((el, k) => charFx(el, f, 10 + k, 27, fsUp));
    wEls.forEach((el, k) => { charFx(el, f, 18 + 2 * k, 32, fsKey); charFx(inkEls[k], f, 18 + 2 * k, 32, fsKey); });
    // marker sweep + white->ink flip at the leading edge
    const m = Math.min(1.03, spring(f - 50));
    mk.style.transform = `scaleX(${m.toFixed(4)})`;
    if (!keyW && f >= 40) keyW = wBox.offsetWidth;
    const fx = keyW ? clamp((Math.min(1, m) * (keyW + 0.28 * fsKey) - 0.14 * fsKey) / keyW) * 100 : 0;
    wBox.style.clipPath = `inset(-30% 0 -30% ${fx.toFixed(2)}%)`;
    inkBox.style.clipPath = `inset(-30% ${(100 - fx).toFixed(2)}% -30% 0)`;
    const sp = quintOut(seg(f, 60, 16));
    sub.style.opacity = sp.toFixed(3); sub.style.transform = `translateY(${((1 - sp) * 8 * u).toFixed(2)}px)`; sub.style.filter = sp >= 1 ? 'none' : `blur(${((1 - sp) * 4).toFixed(2)}px)`;
    // optional exit: the whole title block blurs out, the ring keeps turning, then the overlay dissolves into the app
    const e = seg(f, 118, 10);
    title.style.opacity = (1 - e).toFixed(3); title.style.filter = e ? `blur(${(6.5 * e).toFixed(2)}px)` : 'none';
    skipEl.style.opacity = (0.35 * seg(f, 40, 10) * (1 - e)).toFixed(3);
    world.style.transform = `scale(${(1 + 0.025 * smooth(seg(f, 40, 70)) + 0.035 * smooth(seg(f, 126, 20))).toFixed(4)})`;
    root.style.opacity = (1 - smooth(seg(f, 128, 18))).toFixed(3);
  }

  let t0 = 0, raf = 0, skipAt = 0, skipFrom = 1, done = false;
  function end() { if (done) return; done = true; cancelAnimationFrame(raf); removeEventListener('resize', layout); root.remove(); style.remove(); if (onDone) onDone(); }
  function tick(now) {
    if (!t0) t0 = now;
    if (skipAt) { const k = (now - skipAt) / 260; root.style.opacity = (skipFrom * (1 - k)).toFixed(3); if (k >= 1) return end(); }
    else { const f = ((now - t0) * FPS) / 1000; if (f >= END) return end(); frame(f); }
    raf = requestAnimationFrame(tick);
  }
  root.addEventListener('pointerdown', () => { if (!skipAt) { skipAt = performance.now(); skipFrom = parseFloat(root.style.opacity || 1); } });
  frame(0);
  if (autoplay) raf = requestAnimationFrame(tick);
  return { frame, end };
}
