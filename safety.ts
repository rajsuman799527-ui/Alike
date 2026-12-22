const sniffImage = (b: Uint8Array): string | null =>
  b[0] === 0xff && b[1] === 0xd8 ? 'image/jpeg'
  : b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 ? 'image/png'
  : b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50 ? 'image/webp' : null;

export const REASONS = ['fake', 'harass', 'scam', 'contact', 'inappropriate', 'underage', 'impersonation', 'threat', 'spam', 'other'];
export const KINDS = ['user', 'post', 'story', 'chat'];
export const PROOF_REQUIRED = false; // set false to make screenshots optional
export const MAX_PROOF = 3;
export const MAX_PROOF_BYTES = 450_000;

export const cleanDetails = (v: unknown) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400);

// Accepts "data:image/jpeg;base64,...." or raw base64. Returns the bytes' real type (sniffed, never trusted from the client) or null.
export function decodeEvidence(input: unknown): { mime: string; b64: string; size: number } | null {
  if (typeof input !== 'string') return null;
  const b64 = input.replace(/^data:[^,]*,/, '').replace(/\s/g, '');
  if (b64.length < 140 || b64.length > Math.ceil((MAX_PROOF_BYTES * 4) / 3) + 8 || !/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) return null;
  let bin: string; try { bin = atob(b64); } catch { return null; }
  if (bin.length > MAX_PROOF_BYTES) return null;
  const head = new Uint8Array(12); for (let i = 0; i < 12; i++) head[i] = bin.charCodeAt(i);
  const mime = sniffImage(head);
  return mime ? { mime, b64, size: bin.length } : null;
}

// 3 blocked attempts -> 10 min cool-down, 6 -> 1 h, 9 -> 6 h, 12+ -> muted until a human restores the account
export function strikePlan(n: number): { muteMinutes: number; status: 'active' | 'muted' } {
  if (n >= 12) return { muteMinutes: 0, status: 'muted' };
  if (n > 0 && n % 3 === 0) return { muteMinutes: [10, 60, 360][n / 3 - 1] ?? 360, status: 'active' };
  return { muteMinutes: 0, status: 'active' };
}

export async function safeEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(a)), crypto.subtle.digest('SHA-256', enc.encode(b))]);
  const A = new Uint8Array(x), B = new Uint8Array(y); let d = 0;
  for (let i = 0; i < 32; i++) d |= A[i] ^ B[i];
  return d === 0;
}

export const ADMIN_LIST_SQL = `SELECT r.id,r.kind,r.ref,r.reason,r.details,r.status,r.created_at,
  ru.id AS reported_id,ru.name AS reported_name,ru.username AS reported_username,ru.status AS reported_status,ru.strikes AS reported_strikes,
  rp.username AS reporter_username,(SELECT COUNT(*) FROM reports x WHERE x.reported=r.reported) AS total_reports
  FROM reports r JOIN users ru ON ru.id=r.reported LEFT JOIN users rp ON rp.id=r.reporter WHERE r.status=?1 ORDER BY r.created_at DESC LIMIT 50`;
export const ADMIN_EVIDENCE_SQL = `SELECT id,report_id FROM report_evidence WHERE report_id IN (SELECT id FROM reports WHERE status=?1 ORDER BY created_at DESC LIMIT 50) ORDER BY created_at`;
