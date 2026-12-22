// Pure helpers for the social features (no I/O), so they can be unit-tested.
export const USERNAME_RE = /^[a-z0-9_.]{3,20}$/;
export const ACCENTS = ['lime', 'mint', 'pink', 'sky', 'amber'];

export function cleanUsername(v: unknown): string | null {
  const s = String(v ?? '').trim().replace(/^@/, '').toLowerCase();
  if (!USERNAME_RE.test(s) || /^[._]|[._]$|\.\.|__/.test(s)) return null;
  return s;
}
export function cleanText(v: unknown, max: number): string {
  return String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u202a-\u202e]/g, '').trim().slice(0, max);
}
export function cleanSettings(v: any): Record<string, unknown> | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const o: Record<string, unknown> = {};
  if (typeof v.haptics === 'boolean') o.haptics = v.haptics;
  for (const k of ['intro', 'hideActivity', 'hideAge', 'hideCity', 'dmCircle', 'aiOff']) if (typeof v[k] === 'boolean') o[k] = v[k];
  if (typeof v.accent === 'string' && ACCENTS.includes(v.accent)) o.accent = v.accent;
  return o;
}
export function sniffImage(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  if (b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
  return null;
}
export const likeEscape = (q: string) => q.replace(/[\\%_]/g, (c) => '\\' + c);
export function usernameBase(name: string | null | undefined): string {
  return (name ?? '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '').slice(0, 12) || 'user';
}
