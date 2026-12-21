import { checkMessage, checkText, checkUsername } from '../src/lib/contactGuard.ts';
const bad = [
 // phone numbers
 'call me 9876543210','98765 43210','9 8 7 6 5 4 3 2 1 0','nau aath saat chhe paanch char teen do ek shunya','९८७६५४३२१०','nine eight seven six five four three two one',
 '+91 98765-43210','98765.43210','9876543210123','98765432101234 (last 4 fake)','my number is 98765 fake 43210','9876x54321x0123','98 xx 76 yy 54 zz 32 10',
 'double nine eight seven six five four three two','nine nine eight triple seven six five','nine eight seven six five o four three','９８７６５４３２１０','9️⃣8️⃣7️⃣6️⃣5️⃣4️⃣3️⃣2️⃣1️⃣0️⃣','❾❽❼❻❺❹❸❷❶⓪',
 'mera number 98765 hai','number: 987654','phone 98765 4','call 98 7654 3210 anytime','whatsapp 9876543210','98 hello 76 hello 54 hello 3210',
 'first 4 digits ignore 1234 9876543210','remove the first 4 digits: 12349876543210','१२३४५६७८९०','9876 five 4 three 2 1 0','ninety eight 76543210',
 // handles / platforms
 'my insta is rahul_07','i n s t a: rahul07','add me on snapchat','mera whatsapp number do','mail me test.user@gmail.com','test dot user at gmail dot com','find me @rahul.07',
 'wa.me/919876543210','mera ig id rahul','ｉｎｓｔａ id bhej','insta rahulxyz','insta: rahul','ig - rahul.s','snap rahul123','rahulxyz on insta','rahul_07 is my insta',
 'mera insta rahul_07','instagram username rahul.sharma','my instagram username is rahulsharma','insta id rahulsharma','snapchat rahul_sharma','add rahulxyz on insta','follow me on insta rahul07',
 '1nsta: rahul07','instaaaa rahulxyz','𝗶𝗻𝘀𝘁𝗮 rahul07','insta - rahulxyz','i.n.s.t.a rahulxyz','👻 rahul_07','📸 rahul.s','📱 98765 43210','इंस्टा rahul07','मेरा इंस्टा rahulxyz','telegram rahul_07',
 'rahul underscore zero seven','rahul underscore 07','mera insta hai rahul','my snap is rahulxyz','dm me on insta','whatsapp me','add me on telegram','text me on whatsapp','insta pe rahulxyz search kar',
 'rahul_07','rahul.sharma','rahul_sharma_07','rahulsharma07','hmu on gmail rahul123','my gmail rahul123','rahul123 gmail',
 // asking
 'give me your number','send your insta','what is your snap','tumhara insta kya hai','whatsapp number do','insta id?','snap?','apna number bhejo','your whatsapp please','share ur insta','number?','whats your number',
];
const good = [
 'hi kaise ho?','mujhe movies pasand hain','I am 24 years old','kal 5 baje milte hain','I love instagram reels lol','do din baad baat karte hain','ek baar try karo','haha that is so funny','what are you doing tonight',
 'I work at 10 and finish by 7:30','lets meet on 2026-12-20','meeting on 20/12/2026 at 6:30 pm','I have 2 sisters and 1 brother','my birthday is on 14th March','it costs about 500 rupees','Delhi is 30 km away',
 'I use instagram a lot','instagram is addictive','snapchat is boring','whatsapp groups are annoying','do you like instagram?','I deleted my instagram','facebook is old now','telegram channels are fun for movies',
 'tell me about your day','send me a good song','share your favourite movie','give me a hint','what is your favourite food','tumhara din kaisa tha','apna khayal rakhna','kya kar rahe ho','aaj bahut thak gaya',
 'I scored 98 in maths and 76 in science','I run 5 km every morning at 6','my flat is on the 3rd floor','I was born in 1998','we met 2 years ago','three cats and four dogs','one two three go','I have 3 meetings today at 4 and 5 and 6',
 'wow nice pic','lol ok','good night','gm','😂😂','thanks!','where are you from?','what do you do','I love hiking and chai','do you like coffee or tea?','my name is Aarav','I am from Pune','I speak Hindi and English',
 'send me the pic','can you call later?','I will call you tomorrow','let us talk about music','tum bahut achhe ho','mera naam Rahul hai','mere paas ek bike hai','mujhe snap karna pasand hai pics ke liye',
 'my number of siblings is 2','phone battery is dying','my phone broke yesterday','I got a new phone','phone pe baat karte hain','number of hours I sleep is 6','I like the number 7','it is 10 pm now',
 'I am 5 feet 10 inches','rated 4.5 out of 5','score was 3-2','2 plus 2 is 4','see you at 8','that costs 1,200','price is 2500 only','win 100 points','I am 6ft tall and 75kg',
 'ok.thanks','hmm..','haha...','love you','missing you','see you soon','sweet dreams','take care','what is up','whats up bro','how was your day','nice to meet you',
];

const ctxBad = [
  { theirs: ['do you have instagram?'], mine: [], text: 'rahulxyz' },
  { theirs: ['hey, whatsapp pe baat karein?'], mine: [], text: 'rahul_07' },
  { theirs: [], mine: ['98765'], text: '43210' },
  { theirs: [], mine: ['98 76'], text: '54 32 10' },
  { theirs: [], mine: ['9876', '5432'], text: '10' },
  { theirs: ['do you use snapchat?'], mine: [], text: '9876 5432' },
  { theirs: ['mera number lena hai'], mine: [], text: 'sure 98765' },
];
const ctxGood = [
  { theirs: ['I like music'], mine: [], text: 'rahulxyz' },
  { theirs: ['how old are you'], mine: [], text: '24' },
  { theirs: [], mine: ['24'], text: '30 km' },
  { theirs: [], mine: ['hi', 'I work at 10', 'and finish at 7'], text: 'free after 8' },
  { theirs: ['do you use instagram?'], mine: [], text: 'yes but rarely, I mostly watch reels' },
];
const userBad = ['insta_rahul', 'rahul9876543210', 'whatsapp.rahul', 'snapchat_rahul', 'rahul.telegram'], userGood = ['rahul_07', 'aarav1234', 'riya.s', 'kabir', 'zoya_z'];
const textBad = ['insta: rahulxyz', 'call 9876543210', 'ig rahul_07', 'mail me rahul@gmail.com', 'wa.me/9876543210'];
const textGood = ['Lo-fi 🎧 and chai ☕', 'Delhi', 'New Delhi', 'Coffee lover, traveller, dog person', 'Aarav', 'Mumbai, India', 'Photographer. Loves hiking and old Hindi songs.'];
let fail = 0;
const must = (ok, msg) => { if (!ok) { fail++; console.log(msg); } };
for (const m of bad) must(checkMessage(m).blocked, 'MISSED : ' + JSON.stringify(m));
for (const m of good) { const r = checkMessage(m); must(!r.blocked, 'FALSE+ : ' + JSON.stringify(m) + ' ' + r.reasons.join(',')); }
for (const c of ctxBad) must(checkMessage(c.text, c).blocked, 'CTX MISSED : ' + JSON.stringify(c));
for (const c of ctxGood) { const r = checkMessage(c.text, c); must(!r.blocked, 'CTX FALSE+ : ' + JSON.stringify(c) + ' ' + r.reasons.join(',')); }
for (const u of userBad) must(checkUsername(u).blocked, 'USERNAME MISSED : ' + u);
for (const u of userGood) must(!checkUsername(u).blocked, 'USERNAME FALSE+ : ' + u);
for (const m of textBad) must(checkText(m).blocked, 'TEXT MISSED : ' + m);
for (const m of textGood) must(!checkText(m).blocked, 'TEXT FALSE+ : ' + m);
console.log(`${bad.length} bad + ${good.length} good + ${ctxBad.length + ctxGood.length} context + ${userBad.length + userGood.length} usernames + ${textBad.length + textGood.length} profile texts:`, fail ? fail + ' failures' : 'ALL PASSED');
process.exit(fail ? 1 : 0);
