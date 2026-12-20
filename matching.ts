export type Q = { id: string; type: 'single' | 'multi' | 'scale'; weight: number };
export type Answers = Record<string, any>;

// 75% answer similarity (weighted) + 25% age closeness. Returns score 0..1 and what they share.
export function compare(qs: Q[], a: Answers, b: Answers, ageA: number, ageB: number) {
  let got = 0, tot = 0;
  const common: string[] = [];
  for (const q of qs) {
    const x = a[q.id], y = b[q.id];
    if (x === undefined || y === undefined) continue;
    let s = 0;
    if (q.type === 'single') { s = x === y ? 1 : 0; if (s) common.push(String(x)); }
    else if (q.type === 'multi') {
      const A = new Set<string>(x), B = new Set<string>(y);
      const inter = [...A].filter((v) => B.has(v));
      const uni = new Set([...A, ...B]).size;
      s = uni ? inter.length / uni : 0;
      common.push(...inter);
    } else { s = Math.max(0, Math.min(1, 1 - Math.abs(Number(x) - Number(y)) / 4)); }
    got += s * q.weight; tot += q.weight;
  }
  const ans = tot ? got / tot : 0;
  const ageSim = Math.exp(-Math.abs(ageA - ageB) / 6);
  return { score: 0.75 * ans + 0.25 * ageSim, common: [...new Set(common)].slice(0, 6) };
}
