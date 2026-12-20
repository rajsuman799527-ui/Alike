import { checkMessage } from '../src/lib/contactGuard.ts';
const bad = [
  'call me 9876543210', '98765 43210', '9 8 7 6 5 4 3 2 1 0', 'nau aath saat chhe paanch char teen do ek shunya',
  '९८७६५४३२१०', 'my insta is rahul_07', 'i n s t a: rahul07', 'add me on snapchat', 'mera whatsapp number do',
  'mail me test.user@gmail.com', 'test dot user at gmail dot com', 'find me @rahul.07', 'wa.me/919876543210', 'nine eight seven six five four three two one',
  'mera ig id rahul', 'ｉｎｓｔａ id bhej',
];
const good = ['hi kaise ho?', 'mujhe movies pasand hain', 'I am 24 years old', 'kal 5 baje milte hain', 'I love instagram reels lol', 'do din baad baat karte hain', 'ek baar try karo'];
let fail = 0;
for (const m of bad) { const r = checkMessage(m); if (!r.blocked) { fail++; console.log('MISSED :', m); } }
for (const m of good) { const r = checkMessage(m); if (r.blocked) { fail++; console.log('FALSE+ :', m, r.reasons); } }
console.log(fail ? `${fail} failures` : 'ALL PASSED');
process.exit(fail ? 1 : 0);
