// 3D emoji set. Original glossy vector art (radial-gradient volume, rim light, soft shadow), drawn once into a hidden SVG sprite.
// em(name, size) -> inline <svg><use/></svg>.  e3(escapedText) -> swaps known unicode emoji inside already-escaped text for the 3D art.
const R = (id, stops, cx = 0.36, cy = 0.3, r = 0.85) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
const L = (id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;

const DEFS = [
  R('e-y', [[0, '#FFF3A6'], [0.32, '#FFD93B'], [0.74, '#F6A516'], [1, '#D2720A']]),
  R('e-r', [[0, '#FFB9A8'], [0.32, '#FF5C4A'], [0.78, '#D52A1C'], [1, '#98120A']]),
  R('e-sh', [[0, '#000', 0.38], [1, '#000', 0]], 0.5, 0.5, 0.5),
  L('e-gl', [[0, '#fff', 0.85], [1, '#fff', 0]]),
  L('e-ink', [[0, '#6e3c00'], [1, '#3b1d00']]),
  R('e-wh', [[0, '#fff'], [1, '#d6dfe9']], 0.4, 0.3, 0.9),
  R('e-rd', [[0, '#FF9AB0'], [0.45, '#FF3D6E'], [1, '#B8123F']]),
  R('e-gr', [[0, '#B9F7C4'], [0.45, '#35D466'], [1, '#0B8A3A']]),
  R('e-bk', [[0, '#8a8a98'], [0.4, '#34343f'], [1, '#0d0d12']]),
  R('e-pk', [[0, '#FFD1E6'], [0.5, '#FF7FB8'], [1, '#D6397F']]),
  R('e-bl', [[0, '#B5E6FF'], [0.5, '#3FA9FF'], [1, '#1259D6']]),
  R('e-go', [[0, '#FFF2A8'], [0.45, '#FFC933'], [1, '#C77A06']]),
  L('e-sk', [[0, '#FFD9B0'], [1, '#EFA567']], 0, 0, 1, 1),
  L('e-lens', [[0, '#3a3a46'], [1, '#08080c']]),
  L('e-or', [[0, '#FFE066'], [0.5, '#FF9A2E'], [1, '#F0381E']]),
  L('e-fl2', [[0, '#FFF7B8'], [1, '#FFC72C']]),
  L('e-tear', [[0, '#C9F0FF'], [1, '#3FA9FF']]),
  L('e-wood', [[0, '#F2C58A'], [1, '#B9772F']], 0, 0, 1, 0),
  L('e-sil', [[0, '#FFFFFF'], [1, '#B7C3D3']], 0, 0, 1, 1),
  L('e-pu', [[0, '#C6A6FF'], [1, '#6A33E0']]),
  '<clipPath id="cm-grin"><path d="M28 58 Q50 102 72 58 Q50 65 28 58Z"/></clipPath>',
  '<clipPath id="cm-big"><path d="M24 56 Q50 108 76 56 Q50 64 24 56Z"/></clipPath>',
].join('');

const INK = 'stroke="url(#e-ink)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"';
const ink = (d, w = 5) => `<path d="${d}" stroke="url(#e-ink)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const eyeO = (x, y, rx = 6.5, ry = 9) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#e-ink)"/><ellipse cx="${x + 2}" cy="${y - 3.5}" rx="2.3" ry="2.8" fill="#fff" opacity=".9"/>`;
const heart = (cx, cy, s, f = 'url(#e-rd)') => `<path d="M${cx} ${cy + 0.95 * s} C${cx - 1.8 * s} ${cy - 0.1 * s} ${cx - 1 * s} ${cy - 1.3 * s} ${cx} ${cy - 0.45 * s} C${cx + 1 * s} ${cy - 1.3 * s} ${cx + 1.8 * s} ${cy - 0.1 * s} ${cx} ${cy + 0.95 * s}Z" fill="${f}"/>`;
const tear = (x, y) => `<path d="M${x} ${y} q-7 11 0 15 q7 -4 0 -15z" fill="url(#e-tear)" stroke="#2a8fd6" stroke-width="1.2"/>`;

const EYES = {
  o: () => eyeO(36, 42) + eyeO(64, 42),
  bigO: () => eyeO(36, 41, 7.5, 10.5) + eyeO(64, 41, 7.5, 10.5),
  arc: () => ink('M26 46 Q35 33 44 46', 5.5) + ink('M56 46 Q65 33 74 46', 5.5),
  squeeze: () => ink('M27 33 L44 42 L27 51', 5.5) + ink('M73 33 L56 42 L73 51', 5.5),
  heart: () => heart(35, 42, 9) + heart(65, 42, 9),
  wink: () => eyeO(36, 42) + ink('M56 44 Q65 53 74 44', 5.5),
  sleep: () => ink('M26 44 Q35 53 44 44', 5.5) + ink('M56 44 Q65 53 74 44', 5.5),
  shades: () => '<rect x="16" y="33" width="30" height="21" rx="9" fill="url(#e-lens)"/><rect x="54" y="33" width="30" height="21" rx="9" fill="url(#e-lens)"/><path d="M46 40 Q50 37 54 40" stroke="#1a1a22" stroke-width="3.5" fill="none"/><path d="M21 38 L33 38" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/><path d="M59 38 L71 38" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>',
  zany: () => eyeO(35, 42, 6.5, 9) + '<circle cx="66" cy="40" r="11" fill="url(#e-wh)" stroke="#a65d00" stroke-opacity=".5" stroke-width="2"/><circle cx="68" cy="42" r="4.6" fill="url(#e-ink)"/>',
  cry: () => eyeO(36, 42, 6, 8.5) + eyeO(64, 42, 6, 8.5) + tear(30, 54) + tear(70, 54),
  glasses: () => '<circle cx="35" cy="42" r="12" fill="#fff" fill-opacity=".35" stroke="#3b1d00" stroke-width="3.5"/><circle cx="65" cy="42" r="12" fill="#fff" fill-opacity=".35" stroke="#3b1d00" stroke-width="3.5"/><path d="M47 42 H53" stroke="#3b1d00" stroke-width="3.5"/>' + eyeO(35, 43, 4, 5.5) + eyeO(65, 43, 4, 5.5),
};
const MOUTH = {
  smile: () => ink('M32 62 Q50 80 68 62', 5.5),
  grin: () => '<path d="M28 58 Q50 102 72 58 Q50 65 28 58Z" fill="#5b1220"/><g clip-path="url(#cm-grin)"><ellipse cx="50" cy="75" rx="11" ry="6.5" fill="#FF6F8B"/></g><path d="M30 58.5 Q50 66 70 58.5 L68 64.5 Q50 71 32 64.5Z" fill="url(#e-wh)"/>',
  big: () => '<path d="M24 56 Q50 108 76 56 Q50 64 24 56Z" fill="#5b1220"/><g clip-path="url(#cm-big)"><ellipse cx="50" cy="78" rx="13" ry="8" fill="#FF6F8B"/></g><path d="M26 56.5 Q50 66 74 56.5 L72 63 Q50 72 28 63Z" fill="url(#e-wh)"/>',
  frown: () => ink('M34 76 Q50 60 66 76', 5.5),
  o: () => '<ellipse cx="50" cy="72" rx="8" ry="10.5" fill="#5b1220"/><ellipse cx="50" cy="77" rx="5" ry="4.5" fill="#FF6F8B"/>',
  flat: () => ink('M38 70 H62', 5.5),
  kiss: () => `<path d="M42 66 Q50 60 58 66 Q50 69 42 66Z" fill="#E0305F"/><path d="M42 66 Q50 74 58 66 Q50 69 42 66Z" fill="#FF5A86"/>`,
  tongue: () => '<path d="M28 58 Q50 102 72 58 Q50 65 28 58Z" fill="#5b1220"/><path d="M40 66 Q50 100 62 66Z" fill="#FF6F8B"/><path d="M51 70 V82" stroke="#D94467" stroke-width="2" stroke-linecap="round"/>',
  tiny: () => '<ellipse cx="50" cy="72" rx="4.5" ry="5.5" fill="#5b1220"/>',
  stache: () => '<path d="M50 62 C44 55 30 56 27 66 C34 66 42 68 50 63 C58 68 66 66 73 66 C70 56 56 55 50 62Z" fill="#4a2a10"/>',
};
const EXTRA = {
  blush: () => '<ellipse cx="21" cy="56" rx="7.5" ry="4.5" fill="#FF3D6E" opacity=".35"/><ellipse cx="79" cy="56" rx="7.5" ry="4.5" fill="#FF3D6E" opacity=".35"/>',
  tears: () => tear(24, 56) + tear(76, 56),
  brows: () => ink('M22 28 L44 36', 5.5) + ink('M78 28 L56 36', 5.5),
  browsUp: () => ink('M24 24 Q35 18 44 24', 4.5) + ink('M56 24 Q65 18 76 24', 4.5),
  hearts: () => heart(86, 14, 6) + heart(12, 22, 5, 'url(#e-pk)'),
  zzz: () => '<text x="70" y="22" font-size="17" font-weight="800" fill="#6aa8ff" font-family="system-ui">z</text><text x="82" y="11" font-size="12" font-weight="800" fill="#9cc4ff" font-family="system-ui">z</text>',
  q: () => '<text x="72" y="20" font-size="22" font-weight="800" fill="#6A33E0" font-family="system-ui">?</text>',
  hat: () => '<path d="M52 18 L64 -2 L80 22Z" fill="url(#e-pk)" stroke="#B02A6C" stroke-width="2" stroke-linejoin="round"/><circle cx="64" cy="-2" r="5" fill="#FFE04A"/><path d="M56 12 L72 16" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><circle cx="14" cy="14" r="3" fill="#35D466"/><circle cx="90" cy="46" r="3" fill="#3FA9FF"/><rect x="8" y="40" width="6" height="3" rx="1.5" fill="#FF7FB8" transform="rotate(30 11 41)"/>',
  fedora: () => '<ellipse cx="50" cy="20" rx="40" ry="9" fill="#3a2a22"/><path d="M26 20 Q28 -4 50 -4 Q72 -4 74 20Z" fill="#54382c"/><path d="M27 15 Q50 22 73 15 L74 20 Q50 27 26 20Z" fill="#241611"/>',
  nose: () => '<ellipse cx="50" cy="55" rx="9" ry="7" fill="#E88F3A"/>',
};
const FACES = {
  grin: ['y', 'o', 'grin', ['blush']], smile: ['y', 'o', 'smile', []], joy: ['y', 'squeeze', 'big', ['tears']], heart_eyes: ['y', 'heart', 'grin', []],
  cool: ['y', 'shades', 'smile', []], kiss: ['y', 'wink', 'kiss', ['blush', 'hearts']], blush: ['y', 'arc', 'smile', ['blush', 'hearts']], wink: ['y', 'wink', 'smile', []],
  cry: ['y', 'cry', 'frown', []], angry: ['r', 'o', 'frown', ['brows']], shock: ['y', 'bigO', 'o', ['browsUp']], think: ['y', 'o', 'flat', ['q']],
  sleep: ['y', 'sleep', 'tiny', ['zzz']], party: ['y', 'o', 'grin', ['hat']], grin2: ['y', 'arc', 'grin', ['blush']], zany: ['y', 'zany', 'tongue', []],
  disguise: ['y', 'glasses', 'stache', ['nose']], detective: ['y', 'shades', 'flat', ['fedora']], upside: ['y', 'o', 'smile', [], true],
};
function face(k) {
  const [b, e, m, x, flip] = FACES[k];
  return `<ellipse cx="50" cy="94" rx="27" ry="5" fill="url(#e-sh)"/><circle cx="50" cy="48" r="44" fill="url(#e-${b})"/><circle cx="50" cy="48" r="43" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1.5"/><g${flip ? ' transform="rotate(180 50 48)"' : ''}>${EYES[e]()}${x.includes('nose') ? EXTRA.nose() : ''}${MOUTH[m]()}${x.filter((n) => n !== 'nose').map((n) => EXTRA[n]()).join('')}</g><ellipse cx="36" cy="22" rx="21" ry="11" fill="url(#e-gl)" transform="rotate(-24 36 22)" opacity=".8"/>`;
}
const SH = '<ellipse cx="50" cy="95" rx="28" ry="4.5" fill="url(#e-sh)"/>';
const GL = (d) => `<path d="${d}" fill="url(#e-gl)" opacity=".75"/>`;
const HEART = 'M50 88 C14 62 6 40 20 24 C32 12 46 18 50 30 C54 18 68 12 80 24 C94 40 86 62 50 88Z';
const heartObj = (g, st) => `${SH}<path d="${HEART}" fill="url(#${g})" stroke="${st}" stroke-width="2"/><ellipse cx="29" cy="31" rx="12" ry="7" fill="#fff" opacity=".6" transform="rotate(-35 29 31)"/>`;
const star5 = (cx, cy, Ro, ri) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? ri : Ro; d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1); } return d + 'Z'; };
const spark = (x, y, s, f = 'url(#e-go)') => `<path d="M${x} ${y - s} Q${x + s * 0.15} ${y - s * 0.15} ${x + s} ${y} Q${x + s * 0.15} ${y + s * 0.15} ${x} ${y + s} Q${x - s * 0.15} ${y + s * 0.15} ${x - s} ${y} Q${x - s * 0.15} ${y - s * 0.15} ${x} ${y - s}Z" fill="${f}" stroke="#B87400" stroke-width="1.2" stroke-linejoin="round"/>`;
const petals = [0, 1, 2, 3, 4].map((i) => { const a = (i * 72 - 90) * Math.PI / 180; return `<circle cx="${(50 + 20 * Math.cos(a)).toFixed(1)}" cy="${(50 + 20 * Math.sin(a)).toFixed(1)}" r="17" fill="url(#e-pk)" stroke="#D6397F" stroke-width="1.5"/>`; }).join('');

const OBJ = {
  heart: () => heartObj('e-rd', '#9d0f36'),
  green_heart: () => heartObj('e-gr', '#07692b'),
  black_heart: () => heartObj('e-bk', '#000'),
  two_hearts: () => `${SH}<g transform="translate(-14 6) scale(.72)">${`<path d="${HEART}" fill="url(#e-pk)" stroke="#B02A6C" stroke-width="2.4"/>`}</g><g transform="translate(26 -2) scale(.7)"><path d="${HEART}" fill="url(#e-rd)" stroke="#9d0f36" stroke-width="2.4"/><ellipse cx="29" cy="31" rx="12" ry="7" fill="#fff" opacity=".6" transform="rotate(-35 29 31)"/></g>`,
  fire: () => `${SH}<path d="M50 4 C53 24 76 34 78 58 C80 80 66 95 50 95 C33 95 20 80 22 60 C23 48 30 42 35 33 C37 44 43 46 46 43 C41 29 43 16 50 4Z" fill="url(#e-or)" stroke="#C2260F" stroke-width="2" stroke-linejoin="round"/><path d="M50 50 C55 62 66 66 65 79 C64 89 57 93 50 93 C42 93 35 88 36 77 C37 66 46 62 50 50Z" fill="url(#e-fl2)"/><path d="M30 62 C29 72 33 80 39 85" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  sparkles: () => `${spark(46, 54, 36)}${spark(80, 20, 14)}${spark(78, 82, 11)}<path d="M36 40 Q42 30 48 28" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  star: () => `${SH}<path d="${star5(50, 52, 44, 19)}" fill="url(#e-go)" stroke="#B87400" stroke-width="3" stroke-linejoin="round"/><path d="${star5(50, 52, 31, 13)}" fill="#fff" opacity=".28"/><path d="M30 38 Q38 30 46 24" stroke="#fff" stroke-opacity=".8" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  thumb: () => `${SH}<rect x="8" y="46" width="19" height="42" rx="6" fill="url(#e-bl)" stroke="#0e3f9a" stroke-width="2"/><path d="M30 50 L44 48 C50 38 50 24 56 14 C64 12 70 22 66 36 L64 44 H84 C92 44 94 54 89 60 C93 66 90 74 84 76 C86 83 80 88 74 87 H34 C31 87 30 85 30 82Z" fill="url(#e-sk)" stroke="#C8773A" stroke-width="2.4" stroke-linejoin="round"/><path d="M42 62 H82 M44 74 H78" stroke="#C8773A" stroke-width="2" stroke-linecap="round" opacity=".6"/><path d="M52 22 Q50 34 46 44" stroke="#fff" stroke-opacity=".6" stroke-width="3.5" stroke-linecap="round" fill="none"/>`,
  clap: () => `${SH}<g transform="rotate(-18 40 60)"><rect x="14" y="30" width="30" height="56" rx="14" fill="url(#e-sk)" stroke="#C8773A" stroke-width="2.4"/><path d="M22 36 V20 M30 32 V14 M38 34 V18" stroke="#EFA567" stroke-width="8" stroke-linecap="round"/></g><g transform="rotate(22 64 60)"><rect x="52" y="30" width="30" height="56" rx="14" fill="url(#e-sk)" stroke="#C8773A" stroke-width="2.4"/><path d="M60 36 V20 M68 32 V14 M76 34 V18" stroke="#EFA567" stroke-width="8" stroke-linecap="round"/></g><path d="M44 8 L48 18 M56 4 V15 M68 8 L63 18" stroke="#FFC933" stroke-width="3.5" stroke-linecap="round"/>`,
  wave: () => `${SH}<g transform="rotate(14 50 60)"><path d="M26 56 C22 40 22 30 30 30 C36 30 36 38 36 44 V24 C36 16 46 16 46 24 V40 V18 C46 10 56 10 56 18 V40 V24 C56 17 66 17 66 24 V52 C72 44 78 48 76 56 C74 72 66 90 48 90 C36 90 28 80 26 56Z" fill="url(#e-sk)" stroke="#C8773A" stroke-width="2.4" stroke-linejoin="round"/></g><path d="M14 30 Q8 40 12 52 M88 20 Q96 32 92 46" stroke="#3FA9FF" stroke-width="3.5" stroke-linecap="round" fill="none"/>`,
  tada: () => `${SH}<path d="M12 90 L30 36 L64 70Z" fill="url(#e-or)" stroke="#C2260F" stroke-width="2.4" stroke-linejoin="round"/><path d="M24 58 L44 76 M19 74 L30 85" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/><circle cx="54" cy="26" r="4.5" fill="#35D466"/><circle cx="78" cy="42" r="4" fill="#3FA9FF"/><rect x="70" y="14" width="10" height="5" rx="2" fill="#FF3D6E" transform="rotate(30 75 16)"/><rect x="40" y="10" width="9" height="5" rx="2" fill="#FFD93B" transform="rotate(-20 44 12)"/><path d="M50 40 Q62 28 74 30 M60 62 Q74 56 86 62" stroke="#FF7FB8" stroke-width="3.5" stroke-linecap="round" fill="none"/>`,
  ghost: () => `${SH}<path d="M50 8 C28 8 18 24 18 44 V86 C18 92 24 92 28 86 L36 78 L44 88 L50 82 L56 88 L64 78 L72 86 C76 92 82 92 82 86 V44 C82 24 72 8 50 8Z" fill="url(#e-wh)" stroke="#aebccc" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="38" cy="42" rx="6" ry="9" fill="#2b2b3a"/><ellipse cx="62" cy="42" rx="6" ry="9" fill="#2b2b3a"/><ellipse cx="50" cy="62" rx="6" ry="7.5" fill="#2b2b3a"/><ellipse cx="30" cy="24" rx="12" ry="6" fill="#fff" opacity=".8" transform="rotate(-30 30 24)"/>`,
  rocket: () => `${SH}<g transform="rotate(45 50 50)"><path d="M50 4 C66 18 70 42 66 66 H34 C30 42 34 18 50 4Z" fill="url(#e-sil)" stroke="#8795a8" stroke-width="2.4"/><path d="M50 4 C58 10 63 18 65 26 H35 C37 18 42 10 50 4Z" fill="url(#e-rd)"/><circle cx="50" cy="42" r="8.5" fill="url(#e-bl)" stroke="#0e3f9a" stroke-width="2.4"/><circle cx="47" cy="39" r="2.6" fill="#fff" opacity=".8"/><path d="M34 52 L20 74 L36 68Z M66 52 L80 74 L64 68Z" fill="url(#e-rd)" stroke="#98120A" stroke-width="2" stroke-linejoin="round"/><path d="M40 66 Q50 98 60 66Z" fill="url(#e-or)"/></g>`,
  flower: () => `${SH}${petals}<circle cx="50" cy="50" r="12" fill="url(#e-go)" stroke="#B87400" stroke-width="2"/><circle cx="46" cy="46" r="3.5" fill="#fff" opacity=".7"/>`,
  music: () => `${SH}<path d="M38 20 L82 10 V66 C82 74 76 80 68 80 C60 80 54 75 54 68 C54 61 60 56 68 56 C71 56 74 57 76 58 V26 L44 33 V76 C44 84 38 90 30 90 C22 90 16 85 16 78 C16 71 22 66 30 66 C33 66 36 67 38 68Z" fill="url(#e-pu)" stroke="#4a1fb0" stroke-width="2.4" stroke-linejoin="round"/><path d="M48 36 L74 30" stroke="#fff" stroke-opacity=".5" stroke-width="3.5" stroke-linecap="round"/>`,
  plane: () => `${SH}<g transform="rotate(-38 50 50)"><path d="M50 6 C56 6 58 14 58 22 V38 L90 58 V66 L58 58 V76 L68 84 V90 L50 86 L32 90 V84 L42 76 V58 L10 66 V58 L42 38 V22 C42 14 44 6 50 6Z" fill="url(#e-sil)" stroke="#8795a8" stroke-width="2.4" stroke-linejoin="round"/><path d="M50 12 V38" stroke="#3FA9FF" stroke-width="5" stroke-linecap="round"/></g>`,
  cricket: () => `${SH}<g transform="rotate(38 40 50)"><rect x="32" y="6" width="17" height="58" rx="6" fill="url(#e-wood)" stroke="#8a531c" stroke-width="2.4"/><rect x="37" y="60" width="7" height="30" rx="3.5" fill="#3a2a22"/><path d="M36 20 H45 M36 30 H45" stroke="#8a531c" stroke-width="2" opacity=".5"/></g><circle cx="74" cy="70" r="15" fill="url(#e-r)" stroke="#98120A" stroke-width="2"/><path d="M62 62 Q74 70 62 80 M86 60 Q76 70 86 82" stroke="#fff" stroke-width="2" stroke-dasharray="3 3" fill="none" opacity=".8"/><ellipse cx="68" cy="63" rx="5" ry="3" fill="#fff" opacity=".6"/>`,
  lock: () => `${SH}<path d="M28 46 V32 C28 18 38 10 50 10 C62 10 72 18 72 32 V46" stroke="url(#e-sil)" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M28 46 V32 C28 18 38 10 50 10" stroke="#8795a8" stroke-width="2" fill="none" opacity=".6"/><rect x="16" y="42" width="68" height="48" rx="14" fill="url(#e-go)" stroke="#B87400" stroke-width="2.4"/><circle cx="50" cy="62" r="7" fill="#7a4a00"/><rect x="47" y="64" width="6" height="14" rx="3" fill="#7a4a00"/><path d="M24 52 Q28 47 40 47" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  chat: () => `${SH}<path d="M50 12 C27 12 10 26 10 45 C10 56 16 65 25 71 L20 88 L40 77 C43 78 46 78 50 78 C73 78 90 64 90 45 C90 26 73 12 50 12Z" fill="url(#e-bl)" stroke="#0e3f9a" stroke-width="2.4" stroke-linejoin="round"/><circle cx="32" cy="45" r="6" fill="#fff"/><circle cx="50" cy="45" r="6" fill="#fff"/><circle cx="68" cy="45" r="6" fill="#fff"/><path d="M22 28 Q30 20 42 18" stroke="#fff" stroke-opacity=".6" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  clock: () => `${SH}<circle cx="50" cy="50" r="42" fill="url(#e-go)" stroke="#B87400" stroke-width="2.4"/><circle cx="50" cy="50" r="33" fill="url(#e-wh)"/><path d="M50 50 V28 M50 50 L66 58" stroke="#2b2b3a" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#E0305F"/><path d="M26 34 Q32 24 44 20" stroke="#fff" stroke-opacity=".8" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  no: () => `${SH}<circle cx="50" cy="50" r="40" fill="none" stroke="url(#e-rd)" stroke-width="14"/><path d="M22 78 L78 22" stroke="url(#e-rd)" stroke-width="14" stroke-linecap="round"/><path d="M26 30 Q32 22 42 16" stroke="#fff" stroke-opacity=".6" stroke-width="3.5" stroke-linecap="round" fill="none"/>`,
  film: () => `${SH}<rect x="8" y="16" width="84" height="68" rx="10" fill="#26262f" stroke="#0d0d12" stroke-width="2.4"/><rect x="20" y="28" width="26" height="44" rx="4" fill="url(#e-bl)"/><rect x="54" y="28" width="26" height="44" rx="4" fill="url(#e-pk)"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${12 + i * 17}" y="19" width="8" height="5" rx="1.5" fill="#f3f3f8"/><rect x="${12 + i * 17}" y="76" width="8" height="5" rx="1.5" fill="#f3f3f8"/>`).join('')}`,
  pin: () => `${SH}<path d="M50 6 C32 6 20 20 20 36 C20 58 50 94 50 94 C50 94 80 58 80 36 C80 20 68 6 50 6Z" fill="url(#e-rd)" stroke="#9d0f36" stroke-width="2.4"/><circle cx="50" cy="36" r="12" fill="#fff"/><path d="M30 24 Q36 14 46 12" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  check: () => `${SH}<rect x="8" y="8" width="84" height="84" rx="24" fill="url(#e-gr)" stroke="#07692b" stroke-width="2.4"/><path d="M28 52 L44 68 L74 34" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  diamond: () => `${SH}<path d="M24 14 H76 L94 38 L50 92 L6 38Z" fill="url(#e-bl)" stroke="#0e3f9a" stroke-width="2.4" stroke-linejoin="round"/><path d="M6 38 H94 M36 38 L50 92 L64 38 M24 14 L36 38 L50 14 L64 38 L76 14" stroke="#fff" stroke-opacity=".7" stroke-width="2.2" fill="none" stroke-linejoin="round"/><path d="M16 36 L26 20" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`,
  bell: () => `${SH}<path d="M50 10 C34 10 26 22 26 38 C26 56 20 62 14 70 H86 C80 62 74 56 74 38 C74 22 66 10 50 10Z" fill="url(#e-go)" stroke="#B87400" stroke-width="2.4" stroke-linejoin="round"/><path d="M40 76 C41 84 45 88 50 88 C55 88 59 84 60 76Z" fill="url(#e-go)" stroke="#B87400" stroke-width="2.4"/><path d="M34 30 Q38 20 46 16" stroke="#fff" stroke-opacity=".8" stroke-width="4" stroke-linecap="round" fill="none"/>`,
};

// unicode -> sprite name (variation selectors are stripped before lookup)
export const MAP = {
  '😀': 'grin', '😄': 'grin2', '🙂': 'smile', '😂': 'joy', '😍': 'heart_eyes', '😎': 'cool', '😘': 'kiss', '🥰': 'blush', '😉': 'wink', '😢': 'cry', '😡': 'angry', '😮': 'shock', '🤔': 'think', '😴': 'sleep', '🥳': 'party',
  '🤪': 'zany', '🥸': 'disguise', '🕵': 'detective', '🙃': 'upside', '❤': 'heart', '💚': 'green_heart', '🖤': 'black_heart', '💞': 'two_hearts', '🔥': 'fire', '✨': 'sparkles', '⭐': 'star', '👍': 'thumb', '👏': 'clap', '👋': 'wave',
  '🎉': 'tada', '👻': 'ghost', '🚀': 'rocket', '🌸': 'flower', '🎵': 'music', '✈': 'plane', '🏏': 'cricket', '🔒': 'lock', '💬': 'chat', '🕓': 'clock', '🚫': 'no', '🎞': 'film', '📍': 'pin', '✅': 'check', '💎': 'diamond', '🔔': 'bell',
};
export const PICKER = ['grin', 'joy', 'heart_eyes', 'blush', 'kiss', 'wink', 'cool', 'smile', 'grin2', 'zany', 'upside', 'think', 'shock', 'cry', 'angry', 'sleep', 'party', 'disguise', 'heart', 'two_hearts', 'green_heart', 'black_heart', 'fire', 'sparkles', 'star', 'thumb', 'clap', 'wave', 'tada', 'flower', 'ghost', 'rocket', 'music', 'plane', 'cricket', 'diamond'];
export const CHAR = Object.fromEntries(Object.entries(MAP).map(([c, n]) => [n, c]).concat([['heart', '❤️'], ['plane', '✈️'], ['detective', '🕵️'], ['film', '🎞️']]));

function symbol(name) {
  if (FACES[name]) return face(name);
  return OBJ[name]?.() ?? '';
}
const NAMES = [...new Set([...Object.values(MAP), 'upside'])];
export function mountEmoji() {
  if (document.getElementById('e3sprite')) return;
  const d = document.createElement('div');
  d.innerHTML = `<svg id="e3sprite" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false"><defs>${DEFS}</defs>${NAMES.map((n) => `<symbol id="e-${n}" viewBox="-4 -8 108 108" overflow="visible">${symbol(n)}</symbol>`).join('')}</svg>`;
  document.body.prepend(d.firstChild);
}
export const em = (name, size = 24, cls = '') => `<svg class="e3i ${cls}" width="${size}" height="${size}" viewBox="-4 -8 108 108" role="img" aria-label="${name.replace('_', ' ')}"><use href="#e-${name}"/></svg>`;
export const emJoin = (name, size) => `<span class="e3" style="--s:${size}px">${em(name, size)}</span>`;

const RX = new RegExp('(' + Object.keys(MAP).sort((a, b) => b.length - a.length).map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?:\\uFE0F|\\uFE0E)?', 'g');
// Takes text that is ALREADY html-escaped (never markup) and swaps known emoji for the 3D art.
export const e3 = (escaped, size = '1.35em') => String(escaped ?? '').replace(RX, (_, c) => { const n = MAP[c]; return n ? `<span class="e3" role="img" aria-label="${n.replace('_', ' ')}" style="--s:${size}"><svg viewBox="-4 -8 108 108" aria-hidden="true"><use href="#e-${n === 'upside' ? 'upside' : n}"/></svg></span>` : c; });
