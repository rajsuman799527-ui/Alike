import { DurableObject } from 'cloudflare:workers';
import { checkMessage } from './lib/contactGuard';
import { STICKERS } from './lib/stickers';
import type { Env } from './types';

type Att = { uid: string; matchId: string };

// One Durable Object per match = one real-time room (WebSocket hibernation API).
export class ChatRoom extends DurableObject<Env> {
  private rate = new Map<string, number[]>();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }
  private att(ws: WebSocket): Att { return ws.deserializeAttachment() as Att; }
  private others(uid: string, except?: WebSocket) { return this.ctx.getWebSockets().filter((w) => w !== except && this.att(w).uid !== uid); }
  private send(list: WebSocket[], obj: unknown) { const s = JSON.stringify(obj); for (const w of list) { try { w.send(s); } catch {} } }

  async fetch(req: Request) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('expected websocket', { status: 426 });
    const uid = req.headers.get('X-Uid')!, matchId = req.headers.get('X-Match')!;
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ uid, matchId } satisfies Att);
    const others = this.others(uid, server);
    server.send(JSON.stringify({ t: 'presence', online: others.length > 0 }));
    this.send(others, { t: 'presence', online: true });
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer) {
    if (typeof raw !== 'string' || raw.length > 6000) return;
    let m: any; try { m = JSON.parse(raw); } catch { return; }
    const { uid, matchId } = this.att(ws);

    const now = Date.now();
    const hits = (this.rate.get(uid) ?? []).filter((x) => now - x < 5000);
    if (hits.length >= 15) return ws.send(JSON.stringify({ t: 'error', code: 'slow_down' }));
    hits.push(now); this.rate.set(uid, hits);

    if (m.t === 'typing') return this.send(this.others(uid, ws), { t: 'typing', on: !!m.on });

    if (m.t === 'seen') {
      const at = new Date().toISOString();
      await this.env.DB.prepare('UPDATE messages SET seen_at=? WHERE match_id=? AND sender_id!=? AND seen_at IS NULL AND body IS NOT NULL').bind(at, matchId, uid).run();
      return this.send(this.others(uid, ws), { t: 'seen', at });
    }

    if (m.t === 'msg') {
      const isStk = typeof m.sticker === 'string' && STICKERS.includes(m.sticker);
      const text = isStk ? `:${m.sticker}:` : String(m.text ?? '').trim();
      if (!text || text.length > 2000) return;
      const u: any = await this.env.DB.prepare('SELECT status FROM users WHERE id=?').bind(uid).first();
      if (!u || u.status !== 'active') return ws.send(JSON.stringify({ t: 'error', code: 'muted' }));
      const id = crypto.randomUUID(), createdAt = new Date().toISOString();
      const verdict = isStk ? { blocked: false, reasons: [] as string[] } : checkMessage(text);

      if (verdict.blocked) {
        await this.env.DB.batch([
          this.env.DB.prepare('INSERT INTO messages (id,match_id,sender_id,body,blocked_reason,created_at) VALUES (?,?,?,NULL,?,?)').bind(id, matchId, uid, verdict.reasons.join(','), createdAt),
          this.env.DB.prepare("UPDATE users SET strikes=strikes+1, status=CASE WHEN strikes+1>=10 THEN 'muted' ELSE status END WHERE id=?").bind(uid),
        ]);
        return ws.send(JSON.stringify({ t: 'blocked', cid: m.cid, reasons: verdict.reasons })); // only the sender ever hears about it
      }

      let replyTo: string | null = null;
      if (typeof m.replyTo === 'string') {
        const r = await this.env.DB.prepare('SELECT id FROM messages WHERE id=? AND match_id=? AND body IS NOT NULL').bind(m.replyTo, matchId).first();
        if (r) replyTo = m.replyTo;
      }
      await this.env.DB.prepare('INSERT INTO messages (id,match_id,sender_id,body,reply_to,created_at) VALUES (?,?,?,?,?,?)').bind(id, matchId, uid, text, replyTo, createdAt).run();
      this.send(this.ctx.getWebSockets(), { t: 'msg', id, from: uid, text, replyTo, createdAt, cid: m.cid });

      if (this.others(uid).length === 0) { // recipient offline -> in-app notification (one unread per chat)
        const mt: any = await this.env.DB.prepare('SELECT user_a,user_b FROM matches WHERE id=?').bind(matchId).first();
        const other = mt && (mt.user_a === uid ? mt.user_b : mt.user_a);
        if (other) {
          const dup = await this.env.DB.prepare("SELECT 1 x FROM notifications WHERE user_id=? AND kind='message' AND ref=? AND read=0").bind(other, matchId).first();
          if (!dup) await this.env.DB.prepare("INSERT INTO notifications (id,user_id,kind,ref) VALUES (?,?,'message',?)").bind(crypto.randomUUID(), other, matchId).run();
        }
      }
    }
  }

  private async gone(ws: WebSocket) {
    const { uid } = this.att(ws);
    if (!this.ctx.getWebSockets().some((w) => w !== ws && this.att(w).uid === uid)) {
      this.send(this.others(uid, ws), { t: 'presence', online: false });
      await this.env.DB.prepare('UPDATE users SET last_seen=? WHERE id=?').bind(new Date().toISOString(), uid).run();
    }
  }
  async webSocketClose(ws: WebSocket, code: number) { await this.gone(ws); try { ws.close(code, 'bye'); } catch {} }
  async webSocketError(ws: WebSocket) { await this.gone(ws); }
}
