import { REASONS, decodeEvidence, strikePlan, cleanDetails, safeEqual } from '../src/lib/safety.ts';
let fail = 0; const ok = (c: boolean, m: string) => { if (!c) { fail++; console.log('FAIL', m); } };
// strike escalation
ok(strikePlan(1).muteMinutes === 0 && strikePlan(2).muteMinutes === 0, 'no cooldown on 1-2');
ok(strikePlan(3).muteMinutes === 10 && strikePlan(6).muteMinutes === 60 && strikePlan(9).muteMinutes === 360, 'escalating cooldowns');
ok(strikePlan(12).status === 'muted' && strikePlan(11).status === 'active', 'muted at 12');
// evidence decoding: real tiny JPEG/PNG accepted, fakes rejected
const png = Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), Buffer.alloc(200, 1)]).toString('base64');
const jpg = Buffer.concat([Buffer.from('ffd8ffe0', 'hex'), Buffer.alloc(200, 2)]).toString('base64');
ok(decodeEvidence('data:image/png;base64,' + png)?.mime === 'image/png', 'png ok');
ok(decodeEvidence(jpg)?.mime === 'image/jpeg', 'jpeg ok');
ok(decodeEvidence('data:image/png;base64,' + Buffer.from('<script>alert(1)</script>'.repeat(10)).toString('base64')) === null, 'html disguised as image rejected');
ok(decodeEvidence('data:image/jpeg;base64,' + Buffer.alloc(600000, 1).toString('base64')) === null, 'oversize rejected');
ok(decodeEvidence('not base64 !!!') === null && decodeEvidence(null) === null && decodeEvidence('') === null, 'garbage rejected');
ok(cleanDetails('  hello\n\nworld\u0000 ' + 'x'.repeat(900)).length === 400, 'details trimmed to 400');
ok(REASONS.includes('contact') && REASONS.length === 10, 'reasons list');
ok((await safeEqual('abc', 'abc')) && !(await safeEqual('abc', 'abd')), 'safeEqual');
console.log(fail ? fail + ' failures' : 'ALL PASSED'); process.exit(fail ? 1 : 0);
