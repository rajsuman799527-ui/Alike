// Small shared helpers: DOM, icons, segmented progress, bottom sheet.
export const $ = (s, r = document) => r.querySelector(s);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const haptic = (ms = 6) => { try { navigator.vibrate?.(ms); } catch { /* not supported */ } };
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Ignores a second tap while the first one is still running (double-submit guard).
export const lock = (fn) => { let busy = false; return async (...a) => { if (busy) return; busy = true; try { return await fn(...a); } finally { busy = false; } }; };

const P = {
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-1.9 5.3-5.3 1.9 1.9-5.3z"/>',
  bell: '<path d="M6 17v-6a6 6 0 1 1 12 0v6l1.6 2H4.4z"/><path d="M10 21.5h4"/>',
  heart: '<path d="M12 20.5C5 15.6 3.4 12 3.4 9.2A4.6 4.6 0 0 1 12 7.3a4.6 4.6 0 0 1 8.6 1.9c0 2.8-1.6 6.4-8.6 11.3z"/>',
  bookmark: '<path d="M6.6 4h10.8v16.4L12 16.6l-5.4 3.8z"/>',
  search: '<circle cx="11" cy="11" r="6.6"/><path d="m20 20-4.2-4.2"/>',
  userAdd: '<circle cx="9.5" cy="8.5" r="3.4"/><path d="M3.2 19.5c.8-3.4 3.1-5 6.3-5s5.5 1.6 6.3 5"/><path d="M19 8.5v6M16 11.5h6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  doc: '<path d="M7 3.5h7l4 4v13H7z"/><path d="M9.7 12h5M9.7 15.5h5"/>',
  share: '<path d="M12 15V3.8M7.6 8 12 3.6 16.4 8"/><path d="M5 12.5v7h14v-7"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.6 7l1 13h8.8l1-13"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="3.4"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5-5 4 4 3-3 4.5 4.5"/>',
  edit: '<path d="M4 20h4L19.5 8.5l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  eye: '<path d="M2.5 12S6 5.6 12 5.6 21.5 12 21.5 12 18 18.4 12 18.4 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.7"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  users: '<circle cx="9" cy="9" r="3.2"/><path d="M3 19c.7-3 2.8-4.6 6-4.6s5.3 1.6 6 4.6"/><circle cx="17" cy="9.8" r="2.4"/><path d="M17 14.4c2.3 0 3.6 1.2 4.2 3.6"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14c1 1.5 2.2 2.2 3.5 2.2s2.5-.7 3.5-2.2"/><path d="M9 9.8v.4M15 9.8v.4"/>',
  home: '<path d="M4 11.2 12 4l8 7.2V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
  chats: '<path d="M20 12a7.5 7.5 0 0 1-10.9 6.7L4 20l1.4-4.4A7.5 7.5 0 1 1 20 12z"/>',
  spark: '<path d="M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7z"/><path d="M19 16.5v3M17.5 18h3"/>',
  user: '<circle cx="12" cy="8.5" r="3.6"/><path d="M4.8 20c.9-3.6 3.7-5.4 7.2-5.4s6.3 1.8 7.2 5.4"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  send: '<path d="M5 12 20 4l-4.5 16-3.5-6.5z"/><path d="M12 13.5 20 4"/>',
  camera: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.2-2h5.6L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="13" r="3.4"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  flame: '<path d="M12 3c.5 3.2 3.9 5.2 3.9 9.1A3.9 3.9 0 0 1 12 16a3.9 3.9 0 0 1-3.9-3.9c0-1.6.9-2.8 1.6-3.7.3 1.2 1 1.9 1.6 2C11 8.5 11.4 5.6 12 3z"/><path d="M8.2 17.2A5 5 0 0 0 12 20a5 5 0 0 0 3.8-2.8"/>',
  flag: '<path d="M6 20V4M6 5h11l-2.2 3.5L17 12H6"/>',
};
export const ic = (name, size = 22, fill = false) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;

// Segmented progress (like the reference screens). Widths animate from the previous state.
let prevSegs = [];
export function segBar(total, active, frac) {
  const w = Array.from({ length: total }, (_, j) => (j < active ? 100 : j === active ? Math.round(frac * 100) : 0));
  const html = `<div class="segs" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(((active + frac) / total) * 100)}">${w.map((x, j) => `<i><b style="width:${prevSegs[j] ?? 0}%" data-w="${x}"></b></i>`).join('')}</div>`;
  prevSegs = w;
  return html;
}
export const runSegs = () => requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll('.segs b').forEach((b) => { b.style.width = b.dataset.w + '%'; })));

// Bottom sheet replacing prompt()/confirm(). actions: [{label, kind:'danger'|'ghost'|'primary', onClick}]
export function sheet({ title, sub, actions, cancel = 'Cancel', onClose }) {
  const o = document.createElement('div'); o.className = 'sheet-bg';
  o.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title || '')}"><div class="grab"></div>${title ? `<h3>${esc(title)}</h3>` : ''}${sub ? `<p class="sub">${esc(sub)}</p>` : ''}<div class="sacts">${actions.map((a, i) => `<button class="btn ${a.kind === 'danger' ? 'danger' : a.kind === 'primary' ? '' : 'ghost'}" data-i="${i}">${esc(a.label)}</button>`).join('')}<button class="btn plain" data-x="1">${esc(cancel)}</button></div></div>`;
  const close = () => { o.classList.add('out'); setTimeout(() => o.remove(), 220); document.removeEventListener('keydown', key); onClose?.(); };
  const key = (e) => { if (e.key === 'Escape') close(); };
  o.onclick = (e) => { if (e.target === o || e.target.dataset.x) close(); };
  o.querySelectorAll('[data-i]').forEach((b) => b.onclick = () => { close(); actions[b.dataset.i].onClick?.(); });
  document.addEventListener('keydown', key);
  document.body.appendChild(o);
  return close;
}

// Filled 8-lobe flower used for the settings button.
export const flowerIcon = (size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${[...Array(8)].map((_, i) => { const a = (i * Math.PI) / 4; return `<circle cx="${(12 + 5.2 * Math.cos(a)).toFixed(2)}" cy="${(12 + 5.2 * Math.sin(a)).toFixed(2)}" r="3.5"/>`; }).join('')}<circle cx="12" cy="12" r="6"/></svg>`;

// Handshake mark (traced from the supplied logo). Filled with currentColor so it follows the accent colour.
export const handshakeIcon = (size = 46) => `<svg class="hs-logo" width="${size}" height="${Math.round(size * 0.8030)}" viewBox="0 0 100.0 80.3" fill="currentColor" fill-rule="evenodd" role="img" aria-label="Find your partner"><path d="M38.1 76.9L38.1 77.2L38.8 77.7L42.3 79.2L45.3 80.0L47.9 80.3L50.7 80.3L53.6 80.0L56.7 79.2L59.4 78.3L59.9 77.9L59.8 77.5L48.6 66.6L48.1 66.7ZM57.7 57.4L52.0 63.0L51.9 63.6L62.3 73.7L63.8 74.4L65.4 74.4L67.0 73.8L68.2 72.8L69.0 71.1L69.1 69.1L68.8 68.1L68.0 67.0L58.8 57.8L58.0 57.3ZM49.8 52.1L48.8 51.5L47.4 51.2L46.1 51.2L45.0 51.4L43.7 52.1L30.6 65.0L29.7 66.5L29.3 67.8L29.3 68.8L29.9 70.5L31.1 72.0L32.1 72.6L33.3 73.0L34.9 73.0L36.7 72.2L49.6 59.5L50.9 57.9L51.4 56.5L51.4 55.1L51.2 54.1L50.6 53.0ZM62.0 49.1L61.2 50.1L60.8 51.7L60.9 53.0L61.2 54.0L62.3 55.3L73.2 66.2L74.6 66.9L76.7 66.9L78.0 66.4L79.0 65.6L79.6 64.5L80.0 63.0L79.9 61.9L79.5 60.8L78.8 59.9L68.0 49.1L66.9 48.3L65.8 48.0L64.0 48.1L62.7 48.6ZM39.0 43.4L37.5 42.6L35.5 42.4L34.0 42.9L33.0 43.5L19.5 57.1L18.8 58.3L18.6 60.1L19.2 61.8L20.4 63.4L21.6 64.1L22.8 64.3L25.0 64.1L26.3 63.4L39.9 50.0L40.6 48.4L40.8 46.8L40.3 44.9ZM28.1 34.5L27.3 34.0L25.7 33.4L24.2 33.5L22.8 34.1L22.0 34.7L10.2 46.7L9.3 48.5L9.3 50.5L9.7 51.5L10.7 52.9L11.6 53.6L13.3 54.1L15.1 54.1L16.5 53.5L17.5 52.8L28.6 41.7L29.1 41.0L29.7 39.5L29.8 37.5L29.3 35.9ZM50.9 17.7L50.3 18.3L50.0 19.0L49.1 23.1L49.2 24.1L49.7 25.1L82.9 58.2L84.1 58.9L85.8 58.9L87.3 58.5L88.2 57.9L89.3 56.5L89.6 55.3L89.6 53.5L88.5 51.7L54.9 18.2L54.1 17.6L53.1 17.2L52.0 17.2ZM38.7 8.2L37.0 10.9L35.6 13.8L34.3 17.8L33.5 21.8L32.8 28.7L32.8 30.0L33.0 31.1L33.5 32.0L34.9 33.4L36.8 34.2L37.8 34.3L38.8 34.1L40.7 33.3L42.0 31.9L42.3 31.3L42.9 29.4L45.0 18.0L46.1 15.5L47.0 14.1L48.4 12.7L49.7 11.8L50.9 11.2L53.0 10.5L56.0 10.4L58.5 10.8L61.1 11.8L64.0 13.9L83.2 32.9L84.0 33.9L84.0 34.1L83.7 34.4L79.0 34.6L78.4 34.7L78.4 35.0L92.6 49.4L93.2 49.6L93.6 49.3L95.2 46.7L97.3 42.3L98.5 38.4L99.6 33.4L99.9 27.2L100.0 1.7L99.8 0.8L99.4 0.3L98.6 0.0L54.0 0.0L52.1 0.2L49.0 0.9L45.0 2.7L42.0 4.7L39.9 6.8ZM38.3 0.1L5.7 0.0L0.9 0.1L0.2 0.6L0.0 1.5L0.2 30.6L0.7 35.0L1.5 38.2L2.4 40.8L3.8 43.5L4.2 43.5L9.0 38.7L9.8 37.4L9.8 8.9L10.2 8.6L30.9 8.5L31.6 8.1L38.0 0.9L38.3 0.4Z"/></svg>`;

// ---------- shared view helpers (avatars, numbers, colours) ----------
export const avUrl = (id, v) => `${window.ORBIT.API}/avatar/${encodeURIComponent(id)}?v=${Number(v) || 0}`;
export const mediaUrl = (p) => (/^https?:/.test(p) ? p : window.ORBIT.API + p);
export const ava = (id, v, name, cls = 'ava') => (v ? `<img class="${cls} img" loading="lazy" decoding="async" alt="" data-fb="${esc((name || '?').trim()[0] || '?')}" src="${avUrl(id, v)}">` : `<div class="${cls}">${esc((name || '?').trim()[0] || '?')}</div>`);
export const fmtN = (n) => { n = Number(n) || 0; return n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K' : String(n); };
const PAL = [['#7C5CFF', '#4FA3FF'], ['#FF3D9A', '#FF9A3D'], ['#12D6B0', '#5CE6A0'], ['#FFB02E', '#FF3D6E'], ['#34D6FF', '#A07BFF'], ['#9AD62B', '#12D6B0']];
const hash = (id) => { let h = 7; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
export const gradFor = (id) => PAL[hash(id) % PAL.length];
// 5-colour mesh palettes for profile cards (the first is the green from the reference)
export const MESH = [
  ['#0b6e4f', '#34b36b', '#a3dc8f', '#0d5a6b', '#e2d48c'], ['#4b2fb8', '#7c5cff', '#b6a2ff', '#2a6fdb', '#ffc2e6'], ['#c2185b', '#ff5c93', '#ffb199', '#ff9a3d', '#ffe3a0'],
  ['#0a5fa8', '#2fa0ff', '#9be0ff', '#14b8a6', '#d6f5c0'], ['#7a2e8f', '#e04fb0', '#ff9a8a', '#5b6cff', '#ffd9a8'], ['#1b6b3a', '#c8f500', '#6bd36f', '#0f8f7a', '#f6f3a8'],
];
export const meshFor = (id) => MESH[hash(id) % MESH.length];
export const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
