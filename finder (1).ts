import { compare, type Q, type Answers } from './matching';
import type { Env } from '../types';

export async function loadQuestions(env: Env) {
  const { results } = await env.DB.prepare('SELECT id,type,options,weight FROM questions ORDER BY position').all();
  return (results as any[]).map((q) => ({ id: q.id, type: q.type, weight: q.weight, options: q.options ? JSON.parse(q.options) : null }));
}

export async function loadAnswers(env: Env, ids: string[]): Promise<Record<string, Answers>> {
  const out: Record<string, Answers> = {};
  for (let i = 0; i < ids.length; i += 50) {
    const chunk = ids.slice(i, i + 50);
    const ph = chunk.map(() => '?').join(',');
    const { results } = await env.DB.prepare(`SELECT user_id,question_id,value FROM answers WHERE user_id IN (${ph})`).bind(...chunk).all();
    for (const r of results as any[]) (out[r.user_id] ??= {})[r.question_id] = JSON.parse(r.value);
  }
  return out;
}

export async function findBest(env: Env, uid: string, minScore = 0.35) {
  const me: any = await env.DB.prepare('SELECT age,lang FROM users WHERE id=?').bind(uid).first();
  if (!me?.age) return null;
  const { results } = await env.DB.prepare(
    `SELECT id,name,age,settings,lang,bio,avatar_v,(SELECT MAX(tier) FROM badges WHERE user_id=u.id) AS badge FROM users u WHERE u.id!=?1 AND u.profile_completed=1 AND u.status='active' AND ABS(u.age-?2)<=10
     AND u.id NOT IN (SELECT skipped_id FROM skips WHERE user_id=?1)
     AND u.id NOT IN (SELECT blocked FROM blocks WHERE blocker=?1)
     AND u.id NOT IN (SELECT blocker FROM blocks WHERE blocked=?1)
     AND u.id NOT IN (SELECT user_b FROM matches WHERE user_a=?1)
     AND u.id NOT IN (SELECT user_a FROM matches WHERE user_b=?1)
     ORDER BY RANDOM() LIMIT 300`).bind(uid, me.age).all();
  const cands = results as any[];
  if (!cands.length) return null;
  const [qs, ans] = await Promise.all([loadQuestions(env), loadAnswers(env, [uid, ...cands.map((c) => c.id)])]);
  let best: any = null;
  for (const c of cands) {
    const r = compare(qs as Q[], ans[uid] ?? {}, ans[c.id] ?? {}, me.age, c.age);
    const score = r.score + (me.lang && c.lang === me.lang ? 0.05 : 0); // small bonus for the same language
    if (score >= minScore && (!best || score > best.score)) best = { id: c.id, name: c.name, age: /"hideAge":true/.test(c.settings ?? '') ? null : c.age, bio: c.bio, avatarV: c.avatar_v, badge: c.badge, common: r.common, score };
  }
  return best && { id: best.id, name: best.name, age: best.age, bio: best.bio, avatarV: best.avatarV, badge: best.badge, percent: Math.min(99, Math.round(best.score * 100)), common: best.common };
}
