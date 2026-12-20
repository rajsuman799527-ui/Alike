// Original vector art: streak flames, badges, stickers. All SVG strings, no image files, tiny and sharp on any screen.
let U = 0; const nid = () => 'a' + ++U;
const grad = (id, stops, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const P = (x, y) => x.toFixed(1) + ' ' + y.toFixed(1);

export const BADGE_DAYS = [3, 7, 14, 30, 60, 100];
export const flameStage = (d) => (d >= 60 ? 5 : d >= 30 ? 4 : d >= 14 ? 3 : d >= 7 ? 2 : d >= 3 ? 1 : 0);

// ---------- flames (6 stages) ----------
const SHAPE = {
  drop: 'M52 6 C60 30 88 52 88 82 C88 104 70 116 50 116 C30 116 12 104 12 82 C12 54 40 36 52 6Z',
  curl: 'M62 6 C58 28 90 46 90 78 C90 102 72 116 50 116 C28 116 10 102 10 78 C10 58 24 50 32 40 C34 54 42 58 46 56 C40 40 50 22 62 6Z',
  flame: 'M50 4 C54 22 70 28 76 46 C84 36 80 24 80 24 C96 44 94 66 90 80 C86 102 70 116 50 116 C28 116 12 102 10 80 C8 62 16 50 24 42 C26 52 30 56 36 56 C32 36 44 22 50 4Z',
};
const INNER = 'M50 60 C54 74 68 80 68 94 C68 106 60 112 50 112 C40 112 32 106 32 94 C32 80 46 74 50 60Z';
const FL = [
  { s: 'drop', c: ['#FF3DA8', '#FF8A3D', '#FFE04A'], i: ['#FFC83D', '#FFF7B8'], l: '#3a0a2a' },
  { s: 'curl', c: ['#FF3DA8', '#FF7A3D', '#FFE04A'], i: ['#FFC83D', '#FFF7B8'], l: '#3a0a2a' },
  { s: 'flame', c: ['#FF2E93', '#FF6A2E', '#FFD93D'], i: ['#FFC83D', '#FFF7B8'], l: '#3a0a2a' },
  { s: 'flame', c: ['#FF1F8E', '#FF5A24', '#FFE14D'], i: ['#FFB62E', '#FFFBD0'], l: '#3a0a2a' },
  { s: 'flame', c: ['#7C5CFF', '#4FA3FF', '#7DF3FF'], i: ['#8DE9FF', '#F4FFFF'], l: '#14123a' },
  { s: 'flame', c: ['#12D6B0', '#5CE6A0', '#C8FFB0'], i: ['#D8FFD0', '#FFFFFF'], l: '#06302a' },
];
export function flame(stage = 0, size = 80) {
  const f = FL[Math.max(0, Math.min(5, stage))], g = nid(), gi = nid();
  return `<svg class="flame" width="${size}" height="${Math.round(size * 1.2)}" viewBox="0 0 100 120" role="img" aria-label="Streak flame"><defs>${grad(g, [[0, f.c[0]], [0.5, f.c[1]], [1, f.c[2]]])}${grad(gi, [[0, f.i[0]], [1, f.i[1]]])}</defs><path d="${SHAPE[f.s]}" fill="url(#${g})" stroke="${f.l}" stroke-width="5" stroke-linejoin="round"/><path class="fin" d="${INNER}" fill="url(#${gi})"/><path d="M28 72 C26 86 32 98 41 104" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`;
}

// ---------- badges (6 tiers) ----------
const scallop = (cx, cy, r, a, n) => { let d = ''; for (let i = 0; i <= 120; i++) { const t = (i / 120) * Math.PI * 2, rr = r + a * Math.cos(n * t); d += (i ? 'L' : 'M') + P(cx + rr * Math.cos(t), cy + rr * Math.sin(t)); } return d + 'Z'; };
const star = (cx, cy, R, r) => { let d = ''; for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + P(cx + rr * Math.cos(t), cy + rr * Math.sin(t)); } return d + 'Z'; };
const sparkle = (x, y, s) => `<path class="twk" d="M${x} ${y - s} L${x + s * 0.28} ${y - s * 0.28} L${x + s} ${y} L${x + s * 0.28} ${y + s * 0.28} L${x} ${y + s} L${x - s * 0.28} ${y + s * 0.28} L${x - s} ${y} L${x - s * 0.28} ${y - s * 0.28}Z" fill="#fff"/>`;
const BD = [
  { ring: ['#CDD1E6', '#8A90B0'], rose: ['#F6F7FD', '#B4BAD3'], core: ['#C4C9DE', '#868CAA'], rib: null },
  { ring: ['#43E6A4', '#0FA876'], rose: ['#C9FBE5', '#58D9A6'], core: ['#22C88C', '#0B8F66'], rib: null },
  { ring: ['#FFD86B', '#FF9A3D'], rose: ['#FFF1C2', '#FFC55E'], core: ['#FF9A5C', '#F0623A'], rib: ['#FFE39A', '#FFB347'] },
  { ring: ['#4FB6FF', '#2A5BFF'], rose: ['#D4EEFF', '#7CC4FF'], core: ['#2A66FF', '#1237B8'], rib: ['#BDE6FF', '#7FC1FF'] },
  { ring: ['#A66BFF', '#5B2BE0'], rose: ['#E5D4FF', '#B28CFF'], core: ['#7A3CF0', '#3D16A8'], rib: ['#C9B0FF', '#8D68F2'] },
  { ring: ['#FFB02E', '#FF3D9A'], rose: ['#FFE3F1', '#FFA3D1'], core: ['#FF4DA8', '#7A2CFF'], rib: ['#FF7ADB', '#FF9F43'] },
];
export function badge(tier = 0, o = {}) {
  const size = o.size ?? 80, b = BD[Math.max(0, Math.min(5, tier))], g1 = nid(), g2 = nid(), g3 = nid(), g4 = nid();
  const rays = tier >= 3 ? `<g class="rays" opacity=".28">${[...Array(12)].map((_, i) => `<path d="M50 48 L${P(50 + 56 * Math.cos((i * Math.PI) / 6 - 0.09), 48 + 56 * Math.sin((i * Math.PI) / 6 - 0.09))} L${P(50 + 56 * Math.cos((i * Math.PI) / 6 + 0.09), 48 + 56 * Math.sin((i * Math.PI) / 6 + 0.09))}Z" fill="${b.ring[0]}"/>`).join('')}</g>` : '';
  const rib = b.rib ? `<path d="M36 80 L28 116 L42 108 L50 118 L50 82Z" fill="url(#${g4})" stroke="${b.ring[1]}" stroke-width="2" stroke-linejoin="round"/><path d="M64 80 L72 116 L58 108 L50 118 L50 82Z" fill="url(#${g4})" stroke="${b.ring[1]}" stroke-width="2" stroke-linejoin="round" opacity=".85"/>` : '';
  const sp = tier >= 4 ? sparkle(14, 22, 5) + sparkle(88, 30, 4) + sparkle(84, 82, 3.5) : '';
  return `<svg class="bdg ${o.locked ? 'locked' : ''}" width="${size}" height="${Math.round(size * 1.2)}" viewBox="-6 -6 112 132" role="img" aria-label="Badge ${BADGE_DAYS[tier]} day streak"><defs>${grad(g1, [[0, b.ring[0]], [1, b.ring[1]]])}${grad(g2, [[0, b.rose[0]], [1, b.rose[1]]])}${grad(g3, [[0, b.core[0]], [1, b.core[1]]])}${grad(g4, [[0, b.rib?.[0] ?? '#fff'], [1, b.rib?.[1] ?? '#fff']])}</defs>${rays}${rib}<circle cx="50" cy="48" r="40" fill="url(#${g1})"/><circle cx="50" cy="48" r="36" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/><path d="${scallop(50, 48, 29, 2.4, 10)}" fill="url(#${g2})"/><circle cx="50" cy="48" r="20" fill="url(#${g3})"/><path d="${star(50, 48, 12, 5)}" fill="#fff"/>${sp}</svg>`;
}

// ---------- stickers (16 original characters) ----------
export const STICKER_IDS = ['st_happy', 'st_laugh', 'st_love', 'st_cool', 'st_wink', 'st_sad', 'st_angry', 'st_shock', 'st_think', 'st_kiss', 'st_stars', 'st_heart', 'st_broken', 'st_party', 'st_sleep', 'st_thumb'];
const BODY = {
  sq: { c: ['#FF4D8D', '#FF9A3D'], l: '#E0246A', t: '#FF4D8D' }, red: { c: ['#FF3D4A', '#FF9A3D'], l: '#D41F2E', t: '#FF3D4A' },
  green: { c: ['#6FE04A', '#FFF04A'], l: '#2FA84F', t: '#6FE04A' }, blue: { c: ['#34D6FF', '#A07BFF'], l: '#2A7FE0', t: '#34D6FF' },
  heart: { c: ['#FF7BC6', '#FFB07A'], l: '#E0408F' },
};
const HEART = 'M50 90 C12 64 4 40 22 25 C37 13 50 25 50 34 C50 25 63 13 78 25 C96 40 88 64 50 90Z';
const heartAt = (cx, cy, s, f = '#FF4D8D') => `<path d="M${cx} ${cy + 0.9 * s} C${cx - 1.7 * s} ${cy - 0.1 * s} ${cx - 0.9 * s} ${cy - 1.2 * s} ${cx} ${cy - 0.4 * s} C${cx + 0.9 * s} ${cy - 1.2 * s} ${cx + 1.7 * s} ${cy - 0.1 * s} ${cx} ${cy + 0.9 * s}Z" fill="${f}"/>`;
const INK = '#4a0d26';
const stroke = (d, w = 4.5) => `<path d="${d}" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="9.5" fill="#fff"/><circle cx="${x + 1.5}" cy="${y + 1.5}" r="4.8" fill="#1a0a14"/>`;
const EYES = {
  dot: () => dot(36, 50) + dot(64, 50),
  happy: () => stroke('M27 53 Q36 42 45 53') + stroke('M55 53 Q64 42 73 53'),
  squeeze: () => stroke('M29 44 L43 51 L29 58') + stroke('M71 44 L57 51 L71 58'),
  heart: () => heartAt(36, 50, 8) + heartAt(64, 50, 8),
  star: () => `<path d="M36 36 l3.5 8.5 9 .8 -6.8 6 2.2 9 -7.9 -4.8 -7.9 4.8 2.2 -9 -6.8 -6 9 -.8z" fill="#FFE04A" stroke="#E0A800" stroke-width="1.5"/><path d="M64 36 l3.5 8.5 9 .8 -6.8 6 2.2 9 -7.9 -4.8 -7.9 4.8 2.2 -9 -6.8 -6 9 -.8z" fill="#FFE04A" stroke="#E0A800" stroke-width="1.5"/>`,
  wink: () => dot(36, 50) + stroke('M56 44 L70 51 L56 58'),
  cry: () => stroke('M27 52 Q36 60 45 52') + stroke('M55 52 Q64 60 73 52'),
  shades: () => `<rect x="21" y="41" width="58" height="18" rx="9" fill="#14090f"/><rect x="26" y="44" width="14" height="4" rx="2" fill="#fff" opacity=".5"/>`,
  sleep: () => stroke('M27 50 Q36 58 45 50') + stroke('M55 50 Q64 58 73 50'),
};
const MOUTH = {
  smile: () => stroke('M38 68 Q50 79 62 68'),
  grin: () => `<path d="M35 64 Q50 86 65 64Z" fill="#7a0f2e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M42 75 Q50 70 58 75 Q50 82 42 75Z" fill="#FF7A9C"/>`,
  big: () => `<path d="M30 62 Q50 94 70 62Z" fill="#7a0f2e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M40 78 Q50 70 60 78 Q50 88 40 78Z" fill="#FF7A9C"/>`,
  frown: () => stroke('M39 76 Q50 64 61 76'),
  o: () => `<ellipse cx="50" cy="72" rx="6.5" ry="8.5" fill="#7a0f2e" stroke="${INK}" stroke-width="3"/>`,
  flat: () => stroke('M41 72 L59 72'),
  kiss: () => heartAt(50, 71, 7, '#FF2E6E'),
  small: () => `<ellipse cx="50" cy="72" rx="4" ry="5" fill="#7a0f2e"/>`,
};
const T = { fill: '#5CC8FF', stroke: '#2A8FD6' };
const EXTRA = {
  tears: () => `<g class="tear"><path d="M24 58 q-6 10 0 13 q6 -3 0 -13z" fill="${T.fill}"/><path d="M76 58 q-6 10 0 13 q6 -3 0 -13z" fill="${T.fill}"/></g>`,
  hearts: () => `<g class="flt">${heartAt(86, 22, 6)}${heartAt(14, 30, 5, '#FF8AD0')}</g>`,
  q: () => `<text class="flt" x="68" y="16" font-size="16" font-weight="800" fill="#FF8AD0">?</text><text class="flt" x="80" y="26" font-size="12" font-weight="800" fill="#FFB0E0">?</text>`,
  zzz: () => `<text class="flt" x="70" y="22" font-size="16" font-weight="800" fill="#9AD8FF">z</text><text class="flt" x="82" y="12" font-size="11" font-weight="800" fill="#C6E8FF">z</text>`,
  hat: () => `<path d="M58 22 L72 -2 L84 24Z" fill="#FFD84A" stroke="#E0A800" stroke-width="2" stroke-linejoin="round"/><circle cx="72" cy="-3" r="4" fill="#FF4D8D"/><path d="M64 14 L78 14" stroke="#FF4D8D" stroke-width="3"/>`,
  thumb: () => `<g class="thumb"><rect x="70" y="66" width="26" height="22" rx="9" fill="#FFC08A" stroke="#E08A4A" stroke-width="2.5"/><rect x="78" y="48" width="9" height="22" rx="4.5" fill="#FFC08A" stroke="#E08A4A" stroke-width="2.5"/></g>`,
  sweat: () => `<path class="tear" d="M82 24 q-6 10 0 13 q6 -3 0 -13z" fill="${T.fill}"/>`,
  crack: () => `<path d="M52 24 L44 44 L56 54 L46 76" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  brows: () => stroke('M24 36 L44 43', 5) + stroke('M76 36 L56 43', 5),
  blush: () => `<ellipse cx="22" cy="64" rx="7" ry="4" fill="#FF2E6E" opacity=".35"/><ellipse cx="78" cy="64" rx="7" ry="4" fill="#FF2E6E" opacity=".35"/>`,
};
const CFG = {
  st_happy: ['sq', 'dot', 'smile', ['blush']], st_laugh: ['sq', 'squeeze', 'big', ['tears']], st_love: ['sq', 'heart', 'grin', ['hearts']],
  st_cool: ['sq', 'shades', 'smile', []], st_wink: ['sq', 'wink', 'grin', ['blush']], st_sad: ['sq', 'cry', 'frown', ['tears']],
  st_angry: ['red', 'dot', 'frown', ['brows']], st_shock: ['blue', 'dot', 'o', ['sweat']], st_think: ['sq', 'dot', 'flat', ['q']],
  st_kiss: ['sq', 'happy', 'kiss', ['blush', 'hearts']], st_stars: ['sq', 'star', 'big', []], st_heart: ['heart', 'dot', 'smile', ['blush']],
  st_broken: ['heart', 'cry', 'frown', ['crack', 'tears']], st_party: ['green', 'dot', 'grin', ['hat']], st_sleep: ['blue', 'sleep', 'small', ['zzz']],
  st_thumb: ['sq', 'dot', 'smile', ['thumb', 'blush']],
};
export function sticker(id, size = 64) {
  const [bk, ey, mo, ex] = CFG[id] ?? CFG.st_happy, b = BODY[bk], g = nid(), isHeart = bk === 'heart';
  const body = isHeart ? `<path d="${HEART}" fill="url(#${g})" stroke="${b.l}" stroke-width="5" stroke-linejoin="round"/>`
    : `<circle cx="20" cy="20" r="9" fill="${b.t}" stroke="${b.l}" stroke-width="4"/><rect x="9" y="17" width="82" height="76" rx="28" fill="url(#${g})" stroke="${b.l}" stroke-width="5"/><path d="M20 34 Q22 26 30 25" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round" fill="none"/>`;
  const dy = isHeart ? 4 : 0, delay = (Math.random() * 3).toFixed(2);
  return `<svg class="stk" width="${size}" height="${size}" viewBox="-4 -10 108 112" role="img" aria-label="${id.slice(3)} sticker"><defs>${grad(g, [[0, b.c[0]], [1, b.c[1]]])}</defs><g class="sbody">${body}<g transform="translate(0 ${dy})"><g class="eyes" style="animation-delay:-${delay}s">${EYES[ey]()}</g>${MOUTH[mo]()}</g>${ex.map((e) => EXTRA[e]()).join('')}</g></svg>`;
}
