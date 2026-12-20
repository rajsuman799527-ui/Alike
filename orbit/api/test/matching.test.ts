import { compare } from '../src/lib/matching.ts';
const qs: any[] = [
  { id: 'a', type: 'single', weight: 2 }, { id: 'b', type: 'multi', weight: 2 }, { id: 'c', type: 'scale', weight: 1 },
];
const me = { a: 'Honesty', b: ['Music', 'Travel', 'Gaming'], c: 4 };
const twin = { a: 'Honesty', b: ['Music', 'Travel', 'Gaming'], c: 4 };
const close = { a: 'Honesty', b: ['Music', 'Food'], c: 5 };
const far = { a: 'Humour', b: ['Books'], c: 1 };
const t = compare(qs, me, twin, 24, 24), c = compare(qs, me, close, 24, 26), f = compare(qs, me, far, 24, 40);
let bad = 0;
const ok = (cond: boolean, msg: string) => { if (!cond) { bad++; console.log('FAIL', msg); } };
ok(t.score > 0.99, 'twin ~1'); ok(t.score > c.score && c.score > f.score, 'ordering');
ok(c.common.includes('Honesty') && c.common.includes('Music'), 'common items');
ok(f.common.length === 0, 'no common');
ok(compare(qs, me, twin, 24, 24).score > compare(qs, me, twin, 24, 34).score, 'age matters');
console.log(bad ? bad + ' failures' : 'ALL PASSED'); process.exit(bad ? 1 : 0);
