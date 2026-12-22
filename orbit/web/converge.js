// Bezier source-converge-merge (5.6 s): four "sources" draw in, slide along their own curves into one point
// and get swallowed; the Avenly mascot receives them. In Avenly the sources are what matching really uses:
// shared likes, vibe, age and language. Geometry is pre-computed in JS (no DOM measuring), so frame 1 is already correct.
export const CONV_MS = 5600;
const W = 440, H = 240, CX = 332, CY = 120, X0 = -22, XS = 74;
const YS = [36, 92, 148, 204];
const FILLS = ['#f6f6f6', '#dcdcdc', '#c2c2c2', '#a8a8a8']; // grey "porcelain" nodes, accent colour stays on the packets
const PK = ['#C8F500', '#FF6B0B', '#A6D8FF', '#FF3DA8'];
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const E = {
  linear: (x) => x,
  outQuad: (x) => 1 - (1 - x) * (1 - x),
  inOutCubic: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  outBack: (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
};
const seg = (t, a, b, e = E.linear) => e(clamp01((t - a) / (b - a)));
const MASCOT = '<path d="M150 330c-40-10-55-70-20-100 5-50 60-80 105-60 30-25 85-10 100 35 45 10 55 70 25 100-20 25-60 30-85 20-30 20-80 20-100 0-10 5-20 5-25 5z" fill="#C8F500"/><ellipse cx="215" cy="255" rx="16" ry="30" fill="#000"/><ellipse cx="297" cy="255" rx="16" ry="30" fill="#000"/>';

// path: M -22,y  L 74,y  C 186,y 214,120 332,120   (straight run, then a cubic into the convergence point)
function makePath(y) {
  const N = 240, pts = [[XS, y]], cum = [0];
  const bez = (u) => { const m = 1 - u; return [m * m * m * XS + 3 * m * m * u * 186 + 3 * m * u * u * 214 + u * u * u * CX, m * m * m * y + 3 * m * m * u * y + 3 * m * u * u * CY + u * u * u * CY]; };
  for (let i = 1; i <= N; i++) { const p = bez(i / N), q = pts[i - 1]; pts.push(p); cum.push(cum[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1])); }
  const straight = XS - X0, len = straight + cum[N];
  const at = (s) => {
    s = Math.min(len, Math.max(0, s));
    if (s <= straight) return [X0 + s, y];
    const c = s - straight; let lo = 0, hi = N;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid] <= c) lo = mid; else hi = mid; }
    const f = (c - cum[lo]) / ((cum[hi] - cum[lo]) || 1);
    return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * f, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * f];
  };
  return { len, f0: straight / len, at, d: `M ${X0},${y} L ${XS},${y} C 186,${y} 214,${CY} ${CX},${CY}` };
}

// host: empty element. opts: labels (4 short strings), loop (replay forever), hold (ms to rest on the logo before replaying)
export function convergeAnim(host, { labels = ['', '', '', ''], loop = false, hold = 1400 } = {}) {
  const P = YS.map(makePath);
  host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="display:block;max-width:440px;margin:0 auto;overflow:visible" aria-hidden="true">
${P.map((p) => `<path data-l d="${p.d}" pathLength="${p.len}" fill="none" stroke="#5c5c5c" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="${p.len}" stroke-dashoffset="${p.len}"/>`).join('')}
${PK.map((c) => `<g data-p opacity="0"><circle r="8" fill="${c}" opacity=".25"/><circle r="3.4" fill="${c}"/></g>`).join('')}
<circle data-rip cx="${CX}" cy="${CY}" r="34" fill="none" stroke="#C8F500" stroke-width="2" opacity="0"/>
${P.map((p, i) => `<g data-n opacity="0"><circle r="22" fill="${FILLS[i]}"/><text text-anchor="middle" dy=".35em" font-weight="800" fill="#111" style="font-family:inherit">${labels[i]}</text></g>`).join('')}
<g data-logo opacity="0"><circle cx="256" cy="256" r="116" fill="#000"/>${MASCOT}</g></svg>`;
  const lines = [...host.querySelectorAll('[data-l]')], pks = [...host.querySelectorAll('[data-p]')], nodes = [...host.querySelectorAll('[data-n]')];
  const logo = host.querySelector('[data-logo]'), rip = host.querySelector('[data-rip]');

  function frame(t, out = 0) {
    const erase = seg(t, 0.78, 0.9, E.outQuad);                  // lines retreat from the START (opposite of draw-on)
    const conv = seg(t, 0.34, 0.74, E.inOutCubic);               // nodes ride their own curve to the point
    const pk = (seg(t, 0.1, 0.74) * 2) % 1;                      // exactly two whole packet cycles
    const pkOn = seg(t, 0.1, 0.14) * (1 - seg(t, 0.7, 0.76));
    P.forEach((p, i) => {
      const draw = seg(t, 0.04 + i * 0.045, 0.21 + i * 0.045, E.outQuad); // staggered draw-on
      lines[i].style.strokeDashoffset = p.len * (1 - draw) - erase * p.len;
      // node: 44 -> 15 px slowly, then 15 -> 0 fast ("sucked in"); label scales with it
      const [x, y] = p.at((p.f0 + (1 - p.f0) * conv) * p.len);
      const size = conv < 0.75 ? 44 - 29 * (conv / 0.75) : 15 * (1 - (conv - 0.75) / 0.25);
      const nIn = seg(t, 0.05 + i * 0.045, 0.15 + i * 0.045, E.outQuad);
      const s = size * (0.6 + 0.4 * nIn), n = nodes[i];
      n.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      n.setAttribute('opacity', s < 0.4 ? 0 : (nIn * (1 - seg(conv, 0.92, 1))).toFixed(3));
      n.firstChild.setAttribute('r', (s / 2).toFixed(2));
      n.lastChild.setAttribute('font-size', (s * 0.26).toFixed(2));
      // data packet: only rides the part of the line that is drawn and not yet erased
      const c = (pk + i * 0.13) % 1, [px, py] = p.at(c * p.len);
      const on = c <= draw && c >= erase;
      pks[i].setAttribute('transform', `translate(${px.toFixed(2)} ${py.toFixed(2)})`);
      pks[i].setAttribute('opacity', on ? (pkOn * (1 - Math.abs(c - 0.5) * 0.6)).toFixed(3) : 0);
    });
    // logo: fade/grow in, +12% receive bump while merging, settle, one ripple
    const lin = seg(t, 0.16, 0.26);
    const sc = (0.7 + 0.3 * lin) * (1 + 0.12 * seg(t, 0.7, 0.78, E.outBack) - 0.12 * seg(t, 0.78, 0.86, E.outQuad));
    logo.setAttribute('transform', `translate(${CX} ${CY}) scale(${(sc * 150 / 512).toFixed(4)}) translate(-256 -256)`);
    logo.setAttribute('opacity', (lin * (1 - out)).toFixed(3));
    const r = seg(t, 0.78, 0.9, E.outQuad);
    rip.setAttribute('r', (34 + 30 * r).toFixed(1));
    rip.setAttribute('opacity', r > 0 ? (0.55 * (1 - r) * (1 - out)).toFixed(3) : 0); // only exists during the receive pulse
  }

  let t0 = 0, raf = 0;
  function tick(now) {
    if (!host.isConnected) return; // screen was replaced: stop quietly
    if (!t0) t0 = now;
    let el = now - t0; if (loop) el %= CONV_MS + hold;
    frame(Math.min(1, el / CONV_MS), loop ? seg(el, CONV_MS + hold - 450, CONV_MS + hold) : 0);
    if (loop || el < CONV_MS) raf = requestAnimationFrame(tick);
  }
  frame(0);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) frame(1); // no motion: show the end state
  else raf = requestAnimationFrame(tick);
  return { frame, stop: () => cancelAnimationFrame(raf) };
}
