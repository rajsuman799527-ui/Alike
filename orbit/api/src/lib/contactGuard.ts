// Contact-sharing blocker. Layered: normalise -> digit runs -> patterns -> keyword+intent.
// Runs on the SERVER before a message is stored. 100% is impossible; this raises the cost of evasion a lot.

const NUM_WORDS: Record<string, string> = {
  zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9',
  shunya: '0', ek: '1', do: '2', teen: '3', char: '4', chaar: '4', panch: '5', paanch: '5', chhe: '6', chhah: '6',
  che: '6', saat: '7', sat: '7', aath: '8', ath: '8', nau: '9', no: '9',
  'शून्य': '0', 'एक': '1', 'दो': '2', 'तीन': '3', 'चार': '4', 'पांच': '5', 'पाँच': '5', 'छह': '6', 'छः': '6', 'सात': '7', 'आठ': '8', 'नौ': '9',
};
const PLATFORMS = ['instagram', 'insta', 'snapchat', 'snap', 'whatsapp', 'whatsap', 'telegram', 'facebook', 'discord', 'twitter', 'tiktok', 'wechat', 'signal', 'skype', 'linkedin', 'gmail', 'ig', 'wa', 'tg', 'fb', 'sc'];
const INTENT = ['id', 'user', 'username', 'handle', 'add', 'follow', 'dm', 'number', 'num', 'contact', 'call', 'text', 'ping', 'search', 'dhundh', 'mera', 'mere', 'meri', 'my', 'send', 'share', 'bhej', 'on', 'pe', 'par', 'me'];

const HOMOGLYPH: Record<string, string> = { '０': '0', '１': '1', '２': '2', '３': '3', '४': '4' };

export function normalize(input: string): string {
  let s = input.normalize('NFKC').toLowerCase();
  s = s.replace(/[\u200B-\u200F\u2060\uFEFF\u00AD]/g, ''); // zero-width
  s = s.replace(/[\u0966-\u096F]/g, (d) => String(d.charCodeAt(0) - 0x0966)); // Devanagari digits
  s = s.replace(/[०-९]/g, (d) => HOMOGLYPH[d] ?? d);
  s = s.replace(/\bd[o0]t\b/g, '.').replace(/\bat the rate\b|\bat\b(?=\s*\w+\s*\.)/g, '@');
  return s;
}

function tokens(s: string): string[] {
  return s.split(/[^\p{L}\p{N}@._]+/u).filter(Boolean);
}

function longestDigitRun(toks: string[]): number {
  let best = 0, cur = 0;
  for (const t of toks) {
    if (/^\d+$/.test(t)) cur += t.length;
    else if (NUM_WORDS[t]) cur += 1;
    else { cur = 0; continue; }
    best = Math.max(best, cur);
  }
  return best;
}

// "i n s t a" -> "insta" (runs of 3+ single chars)
function joinSpelled(toks: string[]): string[] {
  const out: string[] = [];
  let run: string[] = [];
  const flush = () => { if (run.length >= 3) out.push(run.join('')); else out.push(...run); run = []; };
  for (const t of toks) { if (t.length === 1 && /\p{L}/u.test(t)) run.push(t); else { flush(); out.push(t); } }
  flush();
  return out;
}

export function checkMessage(text: string): { blocked: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const s = normalize(text);
  const toks = tokens(s);

  if (longestDigitRun(toks) >= 7) reasons.push('phone_number');
  if (/[a-z0-9._%+-]+\s?@\s?[a-z0-9-]+\s?\.\s?[a-z]{2,}/.test(s)) reasons.push('email');
  if (/(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|in|me|io|co|app|link|gg|ly)\b|wa\.me|t\.me|ig\.me)/.test(s)) reasons.push('link');
  if (/(^|\s)@[a-z0-9._]{3,}/.test(s)) reasons.push('handle');

  const joined = joinSpelled(toks);
  const squashed = joined.join('');
  const hasPlatform = joined.some((t) => PLATFORMS.includes(t)) ||
    ['instagram', 'snapchat', 'whatsapp', 'telegram'].some((p) => squashed.includes(p));
  const hasIntent = joined.some((t) => INTENT.includes(t));
  const handleLike = joined.some((t) => /^[a-z]+[._]?\d{2,}$|^[a-z0-9]+_[a-z0-9_]+$/.test(t));
  if (hasPlatform && (hasIntent || handleLike)) reasons.push('platform_mention');

  return { blocked: reasons.length > 0, reasons };
}
