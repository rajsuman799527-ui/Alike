// Avenly opening: beat-step list theme cycle. A fixed capsule "catches" the next word on every beat;
// list step, capsule colour and background colour all run off one clock. 150 frames @30fps, tap to skip.
const FPS = 30, SETUP = 30, BEAT = 18, JUMP = 6, BEATS = 4, FADE = 138, END = 150;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const snap = (x) => 1 - Math.pow(1 - x, 3.2);
const lerp = (a, b, t) => a + (b - a) * t;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t)))})`; };
const key = (t, pts) => { // piecewise-linear [frame, value]
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], clamp((t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])));
  return pts[pts.length - 1][1];
};

const SANS = "'Plus Jakarta Sans',system-ui,sans-serif";
// capsule (light) + background (dark) pairs, each with its own type voice
const THEMES = [
  { cap: '#F2EDE1', bg: '#1C1613', font: `800 1em ${SANS}` },
  { cap: '#FF9A4D', bg: '#2A1229', font: "700 1em 'Arial Rounded MT Bold','Nunito',system-ui,sans-serif" },
  { cap: '#B7A6FF', bg: '#171540', font: "italic 700 1.08em Georgia,'Times New Roman',serif" },
  { cap: '#8EF0C4', bg: '#072A31', font: "700 .9em Futura,'Century Gothic',system-ui,sans-serif", upper: true },
  { cap: '#C8F500', bg: '#0A1230', font: `800 1.06em ${SANS}` },
];
// one word above the first pick and two below the last, so it always reads as a list
const TXT = {
  en: { up: 'Find your', words: ['crush', 'friend', 'study buddy', 'travel mate', 'partner', 'people', 'vibe', 'crew'], skip: 'TAP TO SKIP' },
  hi: { up: 'ढूंढें अपने', words: ['क्रश', 'दोस्त', 'पढ़ाई के साथी', 'सफ़र के साथी', 'पार्टनर', 'लोग', 'वाइब', 'यार'], skip: 'स्किप के लिए टैप करें' },
};

const CSS = `
.av:lang(hi) .av-skip{letter-spacing:0;font-size:12px}
.av{position:fixed;inset:0;z-index:9999;overflow:hidden;touch-action:none;font-family:${SANS};color:#fff;-webkit-tap-highlight-color:transparent}
.av-brand,.av-up,.av-meta,.av-skip{position:absolute;left:0;right:0;text-align:center}
.av-brand{top:calc(env(safe-area-inset-top,0px) + 24px);font-weight:800;font-size:calc(22px*var(--u));letter-spacing:-.02em}
.av-up{font-weight:500;font-size:calc(21px*var(--u));color:rgba(255,255,255,.7)}
.av-view{position:absolute;left:0;right:0;-webkit-mask-image:linear-gradient(transparent,#000 24%,#000 76%,transparent);mask-image:linear-gradient(transparent,#000 24%,#000 76%,transparent)}
.av-row{position:absolute;left:0;right:0;top:50%;text-align:center;white-space:nowrap;line-height:1.4;margin-top:-.7em;font-weight:700}
.av-cap{position:absolute;left:50%;overflow:hidden;border-radius:999px;will-change:transform}
.av-row span{display:inline-block}
.av-cap .av-row{left:50%;right:auto;transform-origin:center;color:#0c0c10}
.av-meta{display:flex;flex-direction:column;align-items:center;gap:10px;font:600 11px ui-monospace,Menlo,monospace;letter-spacing:.2em;color:rgba(255,255,255,.6)}
.av-sw{display:flex;gap:6px}.av-sw i{width:22px;height:4px;border-radius:2px;opacity:.3}
.av-skip{bottom:calc(env(safe-area-inset-bottom,0px) + 24px);font:600 10px ui-monospace,Menlo,monospace;letter-spacing:.2em;opacity:.4}
`;

// opts: lang ('en'|'hi'), onDone, autoplay (false = caller drives frame(f), used for tests)
export function playIntro({ lang = 'en', onDone, autoplay = true } = {}) {
  const tx = TXT[lang] || TXT.en;
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.className = 'av'; root.lang = lang; root.setAttribute('aria-hidden', 'true');
  const themeOf = (i) => THEMES[clamp(i - 1, 0, THEMES.length - 1)];
  const rows = (inner) => tx.words.map((w, i) => {
    const th = themeOf(i);
    return `<div class="av-row"><span ${inner ? `style="font:${th.font}${th.upper ? ';text-transform:uppercase' : ''}"` : ''}>${w}</span></div>`;
  }).join('');
  root.innerHTML = `<div class="av-brand">Avenly</div><div class="av-up">${tx.up}</div>
<div class="av-view">${rows(false)}</div><div class="av-cap">${rows(true)}</div>
<div class="av-meta"><span class="av-n"></span><div class="av-sw">${THEMES.map((t) => `<i style="background:${t.cap}"></i>`).join('')}</div></div>
<div class="av-skip">${tx.skip}</div>`;
  document.body.appendChild(root);

  const $ = (s) => root.querySelector(s);
  const view = $('.av-view'), cap = $('.av-cap'), num = $('.av-n'), dots = [...root.querySelectorAll('.av-sw i')];
  const outer = [...view.children], inner = [...cap.children];
  let u = 1, rowH = 76, capH = 72, widths = [], last = 0;

  function layout() {
    const w = root.clientWidth, h = root.clientHeight;
    u = Math.min(w / 390, 1.35, h / 640);
    rowH = 76 * u; capH = 72 * u;
    root.style.setProperty('--u', u);
    const cy = h * 0.5, vh = rowH * 5;
    Object.assign(view.style, { top: cy - vh / 2 + 'px', height: vh + 'px' });
    cap.style.top = cy - capH / 2 + 'px'; cap.style.height = capH + 'px';
    $('.av-up').style.top = cy - vh / 2 - 28 * u + 'px';
    $('.av-meta').style.top = cy + vh / 2 + 4 * u + 'px';
    [...outer, ...inner].forEach((el) => { el.style.fontSize = 42 * u + 'px'; });
    inner.forEach((el) => { el.style.width = w + 'px'; el.style.marginLeft = -w / 2 + 'px'; });
    // capsule width comes from the measured word; long words are scaled down to fit the screen
    const max = w - 72 * u;
    widths = inner.map((el) => {
      const s = el.firstChild, fit = Math.min(1, max / s.offsetWidth);
      s.style.transform = `scale(${fit})`;
      return s.offsetWidth * fit + 52 * u;
    });
    frame(last);
  }

  function frame(f) {
    last = f;
    const t = f - SETUP, n = clamp(Math.floor(t / BEAT), 0, BEATS - 1);
    const inBeat = t < 0 ? BEAT : t - n * BEAT;
    const e = t < 0 ? 0 : snap(clamp(inBeat / JUMP));
    const pos = n + e; // 0..BEATS, the single clock for all three channels
    const a = THEMES[n], b = THEMES[n + 1], color = mix(a.cap, b.cap, e);
    root.style.backgroundColor = mix(a.bg, b.bg, e);

    outer.forEach((el, i) => {
      const d = i - 1 - pos, dist = Math.abs(d);
      el.style.transform = `translateY(${d * rowH}px) scale(${clamp(1 - 0.1 * dist, 0.7, 1)})`;
      el.style.opacity = clamp(0.42 - 0.15 * Math.max(0, dist - 1), 0, 0.42);
      el.style.filter = dist > 1.5 ? `blur(${Math.min(2, dist - 1.5)}px)` : 'none';
      inner[i].style.transform = `translateY(${d * rowH}px)`;
    });

    const cw = lerp(widths[n + 1], widths[n + 2], e);
    cap.style.width = cw + 'px'; cap.style.marginLeft = -cw / 2 + 'px';
    const sy = key(inBeat, [[0, 1], [1, 1.14], [4, 0.96], [JUMP, 1]]), sx = key(inBeat, [[0, 1], [1, 0.97], [4, 1.01], [JUMP, 1]]);
    cap.style.transform = `scale(${sx},${sy})`;
    const boost = t < 0 ? 0 : clamp(1 - Math.abs(inBeat - 3) / 3);
    cap.style.backgroundColor = color;
    cap.style.filter = `brightness(${1 + 0.18 * boost})`;
    cap.style.boxShadow = `0 0 ${(24 + 30 * boost) * u}px -6px ${color}`;

    const sel = Math.round(pos);
    num.textContent = `0${sel + 1} / 0${THEMES.length}`;
    dots.forEach((d, i) => { d.style.opacity = i === sel ? 1 : 0.3; });
    root.style.opacity = 1 - clamp((f - FADE) / (END - FADE));
  }

  let t0 = 0, raf = 0, skipAt = 0, skipFrom = 1, done = false;
  function end() { if (done) return; done = true; cancelAnimationFrame(raf); removeEventListener('resize', layout); root.remove(); style.remove(); if (onDone) onDone(); }
  function tick(now) {
    if (!t0) t0 = now;
    if (skipAt) { const k = (now - skipAt) / 260; root.style.opacity = skipFrom * (1 - k); if (k >= 1) return end(); }
    else { const f = ((now - t0) * FPS) / 1000; if (f >= END) return end(); frame(f); }
    raf = requestAnimationFrame(tick);
  }
  root.addEventListener('pointerdown', () => { if (!skipAt) { skipAt = performance.now(); skipFrom = parseFloat(root.style.opacity || 1); } });
  addEventListener('resize', layout);
  layout();
  document.fonts?.ready.then(() => { if (!done) layout(); });
  if (autoplay) raf = requestAnimationFrame(tick);
  return { frame, end };
}
