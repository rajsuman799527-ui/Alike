// Contact-sharing blocker v2. Runs on the SERVER before anything is stored.
// Layers: normalise -> digit clusters (words, decoys, "double nine") -> links/emails/@handles -> platform + handle -> asks -> conversation context.
// 100% is impossible (a human can always invent a new code), but every layer below removes one cheap trick.

export type Verdict = { blocked: boolean; reasons: string[] };
export type Ctx = { mine?: string[]; theirs?: string[] }; // recent messages, oldest -> newest

// ---------- vocabulary ----------
const DIGIT_WORDS: Record<string, string> = {
  zero: '0', shunya: '0', sunya: '0', one: '1', ek: '1', two: '2', do: '2', three: '3', teen: '3', tin: '3', four: '4', char: '4', chaar: '4',
  five: '5', panch: '5', paanch: '5', pach: '5', six: '6', chhe: '6', chhah: '6', chah: '6', che: '6', seven: '7', saat: '7', sat: '7', eight: '8', aath: '8', ath: '8', nine: '9', nau: '9', nao: '9',
  'शून्य': '0', 'एक': '1', 'दो': '2', 'तीन': '3', 'चार': '4', 'पांच': '5', 'पाँच': '5', 'छह': '6', 'छः': '6', 'सात': '7', 'आठ': '8', 'नौ': '9',
};
const MULT: Record<string, number> = { double: 2, dubal: 2, dabal: 2, dbl: 2, triple: 3, tripal: 3 };
const ROOTS_LONG = ['instagram', 'instagrm', 'instgram', 'snapchat', 'snapchatt', 'snpchat', 'whatsapp', 'whatsap', 'watsapp', 'watsap', 'whtsapp', 'whtsap', 'whatapp', 'telegram', 'telegrm', 'facebook', 'discord', 'messenger', 'wechat', 'skype', 'viber', 'tiktok', 'linkedin', 'gmail', 'yahoo', 'outlook', 'hotmail', 'protonmail', 'icloud', 'rediffmail'];
const ROOTS_EXACT = new Set(['insta', 'snap', 'ig', 'wa', 'wp', 'tg', 'fb', 'tele', 'whtsp', 'wtsp', 'wapp', 'snapid', 'instaid', 'emoinsta', 'emosnap', 'emomail']);
const HINDI_PLATFORM = ['इंस्टा', 'इन्स्टा', 'इंस्टाग्राम', 'स्नैप', 'स्नैपचैट', 'व्हाट्सएप', 'व्हाट्सऐप', 'वॉट्सएप', 'वाट्सएप', 'व्हाट्सप', 'टेलीग्राम', 'टेलिग्राम', 'फेसबुक', 'जीमेल'];
const CONTACT = new Set(['number', 'num', 'nmbr', 'nbr', 'mob', 'mobile', 'phone', 'ph', 'contact', 'call', 'calling', 'mobno', 'phno', 'emophone', 'cell', 'digits']);
const DECOY = new Set(['fake', 'ignore', 'remove', 'minus', 'hata', 'hatao', 'hatana', 'chhod', 'chod', 'galat', 'extra', 'dummy', 'nakli', 'asli', 'real', 'wrong', 'skip']);
// words that say "this next thing is my id"
const STRONG = new Set(['मेरा', 'मेरी', 'मेरे', 'आईडी', 'यूजरनेम', 'my', 'mera', 'meri', 'mere', 'id', 'ids', 'username', 'user', 'handle', 'add', 'follow', 'fllw', 'dm', 'dms', 'search', 'find', 'dhundo', 'dhundh', 'naam', 'name', 'nm', 'text', 'msg', 'message']);
const WEAK = new Set(['is', 'hai', 'hain', 'h', 'pe', 'on', 'par', 'ye', 'yeh', 'this', 'link', 'account', 'acc', 'profile', 'check', 'dekho', 'bhej', 'bhejo', 'send', 'share', 'give', 'de', 'dena', 'batao', 'bata', 'here', 'below', 'at', 'me', 'mein', 'mujhe', 'muje']);
const COMMON = new Set([...STRONG, ...WEAK, ...'a an the of and or also bhi toh to aur kar karo karna kr kro mil milo tum tu aap you your ur u i im am are was were be been it its in se ko ka ki ke ho hu hun hota hoti hote hoga yaar bro bhai dude hey hi hello ok okay accha achha theek sure yes no haan ha hmm fir phir then so but lekin magar agar if when jab tab now abhi later baad pls plz please yes nope not dont don t cant can will would should could kya kyun kyu kaise kaun kab kahan kitna what why how who where when which lol lmao haha hehe nice good great bad best cool fun amazing awesome boring addictive reels reel story stories post posts photo photos pic pics picture pictures video videos meme memes app apps feed scroll scrolling followers following likes comments notification notifications ban banned hacked deleted down working slow crashed use using used have has had love like hate really very too much lot lots always never daily everyday time waste free new old different same other another more most some any all every thing things stuff day night morning evening today tomorrow yesterday week weekend month year people friend friends guy girl boy man woman life work job college school class study exam music song songs movie movies show shows series food chai coffee tea dinner lunch breakfast trip travel city town home house room phone call calls spend spent hours hour minute minutes second seconds thanks thank welcome sorry how hii hiii groups group channels channel anyone everyone someone nothing something everything'.split(' ')]);

const LEET: Record<string, string> = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i', '8': 'b' };
const LOOK: Record<string, string> = { 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x', 'і': 'i', 'ѕ': 's', 'ј': 'j', 'һ': 'h', 'ԁ': 'd', 'ɡ': 'g', 'ı': 'i', 'α': 'a', 'ο': 'o', 'ν': 'v', 'ι': 'i', 'ρ': 'p', 'κ': 'k', 'τ': 't', 'ѵ': 'v', 'ӏ': 'l' };
const ZEROS = [0x660, 0x6f0, 0x7c0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66, 0xde6, 0xe50, 0xed0, 0xf20, 0x1040, 0x1090, 0x17e0, 0x1810];

export function normalize(input: string): string {
  let s = String(input ?? '').normalize('NFKC');
  s = s.replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF\u00AD\u034F\u180E\uFE0E\uFE0F\u20E3]/g, ''); // invisible, bidi, keycap
  s = s.replace(/[\u2776-\u277E]/g, (c) => String(c.charCodeAt(0) - 0x2775)).replace(/[\u2780-\u2788]/g, (c) => String(c.charCodeAt(0) - 0x277f)); // dingbat digits
  s = s.replace(/\p{Nd}/gu, (c) => { const cp = c.codePointAt(0)!; for (const z of ZEROS) if (cp >= z && cp < z + 10) return String(cp - z); return c; }); // every script's digits -> 0-9
  s = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // strip accents (Devanagari marks are not in this range)
  s = s.replace(/[\u0400-\u04ff\u0370-\u03ff\u0131\u0251\u0261\u04cf]/g, (c) => LOOK[c] ?? c);
  s = s.replace(/📸/g, ' emoinsta ').replace(/👻/g, ' emosnap ').replace(/[📞☎📱📲✆]/gu, ' emophone ').replace(/[📧✉💌📩]/gu, ' emomail ');
  s = s.replace(/(?<![\p{L}\p{N}])(?:\p{L}[._\-*]){2,}\p{L}(?![\p{L}\p{N}])/gu, (m) => m.replace(/[._\-*]/g, '')); // i.n.s.t.a -> insta
  s = s.replace(/\b(?:under\s?score|undrscore)\b/g, '_').replace(/\b(?:dot|d0t|dott)\b/g, '.').replace(/\b(?:dash|hyphen)\b/g, '-')
    .replace(/\b(?:at the rate(?: of)?|attherate|at rate)\b/g, '@').replace(/\bat\b(?=\s*(?:gmail|yahoo|outlook|hotmail|proton|icloud|rediff|live)\b)/g, '@');
  return s;
}

const TOK = /@[\p{L}\p{N}\p{M}._]+|[\p{L}\p{N}\p{M}]+(?:[._][\p{L}\p{N}\p{M}]+)*/gu;
const tokenize = (s: string) => (s.match(TOK) ?? []).map((t) => t.replace(/[._]+$/, '')).filter(Boolean);
const unleet = (t: string) => t.replace(/[013457@$!8]/g, (c) => LEET[c]).replace(/(.)\1{2,}/g, '$1');
const collapse = (t: string) => t.replace(/(.)\1{2,}/g, '$1');

// "i n s t a", "i.n.s.t.a", "s-n-a-p" -> one token
function joinSpelled(toks: string[]): string[] {
  const out: string[] = []; let run: string[] = [];
  const flush = () => { if (run.length >= 3) out.push(run.join('')); else out.push(...run); run = []; };
  for (const t of toks) { if (t.length === 1 && /\p{L}/u.test(t)) run.push(t); else { flush(); out.push(t); } }
  flush(); return out;
}
function isPlatform(tok: string): boolean {
  if (ROOTS_EXACT.has(tok)) return true;
  if (HINDI_PLATFORM.some((h) => tok.includes(h))) return true;
  const letters = (tok.match(/\p{L}/gu) ?? []).length;
  if (letters < 3) return false;
  const u = unleet(tok), c = collapse(tok);
  if (ROOTS_EXACT.has(u) && u !== 'ig' && u !== 'wa' && u !== 'wp' && u !== 'tg' && u !== 'fb') return true;
  return ROOTS_LONG.some((r) => c.startsWith(r) || u.startsWith(r) || (tok.length > 3 && tok.length <= r.length + 3 && r.startsWith(tok) && tok.length >= 6));
}
const dottedCommon = (t: string) => /[._]/.test(t) && t.split(/[._]/).every((p) => COMMON.has(p) || p.length <= 2);
const isMarkerHandle = (t: string) => !dottedCommon(t) && (/^[a-z][a-z0-9]*(?:[._][a-z0-9]+)+$/.test(t) || (/^[a-z]{3,}\d{2,}$/.test(t)) || (/^\d+[a-z]{3,}[a-z0-9]*$/.test(t) && /\d{2,}/.test(t)));
const isPlainHandle = (t: string) => /^[a-z]{3,30}$/.test(t) && !COMMON.has(t) && !DIGIT_WORDS[t] && !MULT[t];
const isHandle = (t: string) => t.length >= 3 && t.length <= 30 && !COMMON.has(t) && (isMarkerHandle(t) || isPlainHandle(t));

// ---------- digits ----------
type Atom = { d: boolean; len: number };
export function digitInfo(s0: string) {
  const s = s0.replace(/\b(?:19|20)\d{2}[-/.]\d{1,2}[-/.]\d{1,2}\b/g, ' ').replace(/\b\d{1,2}[-/.]\d{1,2}[-/.](?:19|20)?\d{2}\b/g, ' ').replace(/\b\d{1,2}:\d{2}(?::\d{2})?\s?(?:am|pm)?\b/g, ' ');
  const parts = s.match(/[\p{L}\p{M}]+|\d/gu) ?? [];
  const atoms: Array<Atom & { o?: boolean }> = []; let mult = 1;
  for (const p of parts) {
    if (/^\d$/.test(p)) { for (let k = 0; k < mult; k++) atoms.push({ d: true, len: 1 }); mult = 1; continue; }
    if (DIGIT_WORDS[p]) { for (let k = 0; k < mult; k++) atoms.push({ d: true, len: 1 }); mult = 1; continue; }
    if (MULT[p]) { mult = MULT[p]; continue; }
    mult = 1;
    atoms.push({ d: false, len: p.length, o: p === 'o' || p === 'oh' });
  }
  atoms.forEach((a, i) => { if (a.o && (atoms[i - 1]?.d || atoms[i + 1]?.d)) { a.d = true; a.len = 1; } });
  let sr = 0, lr = 0, gl = 0, strict = 0, loose = 0, total = 0;
  for (const a of atoms) {
    if (a.d) { sr++; lr = gl > 2 ? 1 : lr + 1; gl = 0; total++; strict = Math.max(strict, sr); loose = Math.max(loose, lr); }
    else { sr = 0; gl += a.len; if (gl > 2) lr = 0; }
  }
  const chars = s0.replace(/\s/g, '').length || 1;
  return { strict, loose, total, density: total / chars };
}

// ---------- core (single text, no conversation) ----------
function core(text: string) {
  const reasons = new Set<string>();
  const s = normalize(text);
  const raw = tokenize(s), toks = joinSpelled(raw);
  const di = digitInfo(s);
  const hasContactWord = toks.some((t) => CONTACT.has(t)), hasDecoy = toks.some((t) => DECOY.has(t));
  if (di.strict >= 7 || di.loose >= 9) reasons.add('phone_number');
  if (hasContactWord && (di.strict >= 5 || di.loose >= 6)) reasons.add('phone_number');
  if (hasDecoy && di.total >= 6) reasons.add('phone_number');
  if (di.total >= 10 && di.density >= 0.2) reasons.add('phone_number');
  if (/[a-z0-9._%+-]+\s?@\s?[a-z0-9-]+\s?\.\s?[a-z]{2,}/.test(s)) reasons.add('email');
  if (/(https?:\/\/|www\.|\b[a-z0-9-]{2,}\.(?:com|net|org|xyz|link|bio|page|app|gg|ly|ee)\b|linktr\.ee|bit\.ly|wa\.me|t\.me|ig\.me|snapchat\.com|instagram\.com)/.test(s)) reasons.add('link');
  if (/(?:^|[^a-z0-9._])@[a-z0-9._]{2,}/.test(s)) reasons.add('handle');
  const squash = s.replace(/[^\p{L}]/gu, '');
  const plat: number[] = []; toks.forEach((t, i) => { if (isPlatform(t)) plat.push(i); });
  const platSquash = ['instagram', 'snapchat', 'whatsapp', 'telegram', 'facebook', 'messenger'].some((r) => squash.includes(r));
  const strictOnly = (t: string) => t.startsWith('emo');
  const MY = new Set(['my', 'mera', 'meri', 'mere', 'मेरा', 'मेरी', 'मेरे']), IDW = new Set(['id', 'ids', 'username', 'handle', 'number', 'num', 'contact', 'nm', 'link']);
  const CTA = new Set(['add', 'follow', 'fllw', 'dm', 'text', 'msg', 'message', 'ping', 'contact', 'search', 'find', 'dhundo', 'dhundh', 'bhej', 'bhejo', 'send', 'hit']);
  for (const i of plat.length ? plat : platSquash ? [0] : []) {
    const emo = plat.length ? strictOnly(toks[i]) : false;
    const win = toks.slice(Math.max(0, i - 4), i + 5);
    const sAny = win.some((t) => STRONG.has(t));
    for (let j = i + 1; j < Math.min(toks.length, i + 7); j++) { // handle AFTER the platform word
      const t = toks[j];
      if (COMMON.has(t) || t.length < 3) continue;
      if (isMarkerHandle(t)) { reasons.add('handle_after_platform'); break; }
      if (!emo && isPlainHandle(t) && (sAny || toks.length <= 3)) reasons.add('handle_after_platform');
      break;
    }
    for (let j = i - 1; j >= Math.max(0, i - 6); j--) { // handle BEFORE the platform word ("rahul07 on insta")
      const t = toks[j];
      if (COMMON.has(t) || t.length < 3) continue;
      if (isMarkerHandle(t)) { reasons.add('handle_before_platform'); break; }
      if (!emo && isPlainHandle(t) && (sAny || toks.length <= 3)) reasons.add('handle_before_platform');
      break;
    }
    if (win.some((t) => CTA.has(t))) reasons.add('platform_mention');                              // "add me on snapchat"
    if (MY.has(toks[i - 1]) && IDW.has(toks[i + 1])) reasons.add('platform_mention');              // "mera whatsapp number", "my insta id"
    if (toks[i + 1] === 'me' || toks[i - 1] === 'me') reasons.add('platform_mention');             // "whatsapp me"
  }
  // a handle-looking token plus "my / mera / id / username" even without a platform word
  if (toks.some(isMarkerHandle) && toks.some((t) => STRONG.has(t) && !['name', 'naam', 'text', 'msg', 'message', 'find', 'search'].includes(t)) && toks.length <= 8) reasons.add('handle');
  // a message that is just a handle:  rahul_07 / rahul.sharma / rahul07
  if (raw.length === 1 && raw[0].length >= 5 && isMarkerHandle(raw[0]) && !/^\d/.test(raw[0])) reasons.add('handle');
  // spelled-out symbols: "rahul underscore zero seven"
  if (/\b(?:underscore|under score|dot|dash)\b/.test(text.toLowerCase()) && di.total >= 2 && toks.length <= 8) reasons.add('handle');
  // asking for contact details
  const ask = /(?:give|send|share|drop|bhej(?:o|na|de|do)?|de(?:do|na)?|dena|batao|bata|btao|tell|text|dm|msg)\s+(?:me\s+|mujhe\s+|muje\s+)?(?:(?:your|ur|apna|apni|tumhara|tumhari|tera|teri|aapka|aapki)\s+)?(?:insta(?:gram)?|ig|snap(?:chat)?|whatsapp|whatsap|wa|wp|tele(?:gram)?|tg|number|num|contact|mobile|phone|id)\b(?!\s+of\b)/.test(s)
    || /(?:what(?:'?s|\s+is)|wat(?:'?s)?|wats|whats|kya\s+hai|kya\s+h)\s+(?:your|ur|tumhara|tera|apna)\s+(?:insta(?:gram)?|ig|snap(?:chat)?|whatsapp|number|num|id|contact|mobile)/.test(s)
    || /(?:your|ur|tumhara|tera|apna|aapka)\s+(?:insta(?:gram)?|ig|snap(?:chat)?|whatsapp|number|num|contact|mobile|phone)(?:\s+id)?\s*(?:\?|kya|batao|dena|do\b|please|pls|plz)/.test(s);
  const ask2 = /(?:your|ur|apna|apni|tumhara|tumhari|tera|teri|aapka|aapki)\s+(?:number|num|insta(?:gram)?|ig|snap(?:chat)?|whatsapp|contact|mobile|phone)\s+(?:bhej(?:o|na|de|do)?|dena|dedo|de|do|batao|bata|btao|share|send)\b/.test(s) || /\b(?:number|num|insta(?:gram)?|snap(?:chat)?|whatsapp)\s+(?:bhej(?:o|na|de|do)?|dena|dedo|batao|bata|btao)\b/.test(s);
  const shortAsk = toks.length <= 3 && /\?/.test(text) && (plat.length > 0 || toks.some((t) => CONTACT.has(t) || t === 'id'));
  if (ask || ask2 || shortAsk) reasons.add('asking_contact');
  return { reasons, di, toks, raw };
}

export function checkText(text: string): Verdict {
  const { reasons } = core(text);
  return { blocked: reasons.size > 0, reasons: [...reasons] };
}
// username rule: no phone-like digits, no platform names inside
export function checkUsername(u: string): Verdict {
  const s = normalize(u), reasons: string[] = [];
  if ((s.match(/\d/g) ?? []).length >= 6) reasons.push('phone_number');
  if (s.split(/[._]+/).some(isPlatform) || ROOTS_LONG.some((r) => collapse(s).includes(r)) || /(?:^|[._])(?:insta|snap|whatsapp|telegram)/.test(s)) reasons.push('platform_mention');
  return { blocked: reasons.length > 0, reasons };
}

// ---------- chat (single text + recent conversation) ----------
const asksOrNames = (m: string) => { const v = core(m); return v.reasons.has('asking_contact') || v.toks.some((t) => isPlatform(t) || CONTACT.has(t)); };
const numericFragment = (m: string) => { const d = digitInfo(normalize(m)); return d.total >= 2 && d.density >= 0.4; };
export function checkMessage(text: string, ctx?: Ctx): Verdict {
  const c = core(text); const reasons = c.reasons;
  if (ctx) {
    const mine = (ctx.mine ?? []).slice(-12), theirs = (ctx.theirs ?? []).slice(-6);
    const intent = theirs.slice(-3).some(asksOrNames) || mine.slice(-2).some(asksOrNames);
    const lone = c.raw.length >= 1 && c.raw.length <= 2 && text.length <= 40 && c.raw.some((t) => isHandle(t));
    if (intent && lone) reasons.add('contact_reply');
    if (intent && c.di.loose >= 4) reasons.add('phone_number');
    const frag = mine.filter(numericFragment).reduce((n, m) => n + digitInfo(normalize(m)).total, 0) + (numericFragment(text) ? c.di.total : 0);
    if (numericFragment(text) && frag >= 8) reasons.add('phone_number_split');
  }
  return { blocked: reasons.size > 0, reasons: [...reasons] };
}
