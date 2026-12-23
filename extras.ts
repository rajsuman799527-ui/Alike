// Adhoori Post, Skill Adla-Badli, Helped Count
export function registerExtras(app: any, h: any) {
  const { auth, rateLimit, NB, VIS, body, id, cleanText, checkText, notify } = h;
  const see = (col: string) => `${NB(col, '?1')} AND ${VIS(col, '?1')}`;
  const active = (D: any, uid: string) => D.prepare("SELECT 1 x FROM users WHERE id=? AND status='active'").bind(uid).first();
  const clean = async (c: any, v: any, max: number) => {
    const t = cleanText(v, max);
    return t && !checkText(t).blocked && (await active(c.env.DB, c.get('uid'))) ? t : null;
  };
  app.get('/community', auth, async (c: any) => {
    const uid = c.get('uid'), D = c.env.DB;
    const all = async (sql: string) => (await D.prepare(sql).bind(uid).all()).results;
    return c.json({
      me: uid,
      posts: await all(`SELECT a.*,s.name AS starter_name,f.name AS finisher_name FROM adhoori a JOIN users s ON s.id=a.starter AND s.status='active' LEFT JOIN users f ON f.id=a.finisher
        WHERE ${see('a.starter')} AND (a.finisher IS NULL OR (${NB('a.finisher', '?1')} AND (a.approved=1 OR a.starter=?1 OR a.finisher=?1))) ORDER BY a.created_at DESC LIMIT 50`),
      skill: await D.prepare('SELECT teach,learn FROM skills WHERE user_id=?').bind(uid).first(),
      matches: await all(`SELECT u.id,u.name,s.teach,s.learn FROM skills s JOIN users u ON u.id=s.user_id AND u.status='active' JOIN skills m ON m.user_id=?1
        WHERE s.user_id<>?1 AND ${see('u.id')} AND instr(lower(s.teach),lower(m.learn))>0 ORDER BY instr(lower(s.learn),lower(m.teach))>0 DESC LIMIT 30`),
      asks: await all(`SELECT u.id,u.name FROM helped x JOIN users u ON u.id=x.helper WHERE x.helped=?1 AND x.confirmed=0 AND ${NB('u.id', '?1')}`),
    });
  });
  app.post('/adhoori', auth, rateLimit(10), async (c: any) => {
    const t = await clean(c, (await body(c)).text, 280); if (!t) return c.json({ error: 'bad_request' }, 400);
    await c.env.DB.prepare('INSERT INTO adhoori (id,starter,part1) VALUES (?,?,?)').bind(id(), c.get('uid'), t).run();
    return c.json({ ok: true });
  });
  app.post('/adhoori/:id/:action', auth, rateLimit(30), async (c: any) => {
    const uid = c.get('uid'), D = c.env.DB, aid = c.req.param('id'), action = c.req.param('action'), b = await body(c);
    const a: any = await D.prepare(`SELECT a.* FROM adhoori a WHERE a.id=?2 AND ${see('a.starter')}`).bind(uid, aid).first();
    if (!a) return c.json({ error: 'not_found' }, 404);
    if (action === 'finish' && !a.finisher && a.starter !== uid) {
      const t = await clean(c, b.text, 280); if (!t) return c.json({ error: 'bad_request' }, 400);
      const r = await D.prepare('UPDATE adhoori SET finisher=?,part2=? WHERE id=? AND finisher IS NULL').bind(uid, t, aid).run();
      if (r.meta.changes) await notify(D, a.starter, 'adhoori', uid);
    } else if (action === 'approve' && a.starter === uid && a.finisher) await D.prepare('UPDATE adhoori SET approved=1 WHERE id=?').bind(aid).run();
    else if (action === 'reject' && a.starter === uid) await D.prepare('UPDATE adhoori SET finisher=NULL,part2=NULL,approved=0 WHERE id=?').bind(aid).run();
    else if (action === 'delete' && (a.starter === uid || a.finisher === uid)) await D.prepare('DELETE FROM adhoori WHERE id=?').bind(aid).run();
    else return c.json({ error: 'bad_request' }, 400);
    return c.json({ ok: true });
  });
  app.post('/skills', auth, rateLimit(20), async (c: any) => {
    const b = await body(c), teach = await clean(c, b.teach, 40), learn = await clean(c, b.learn, 40);
    if (!teach || !learn) return c.json({ error: 'bad_request' }, 400);
    await c.env.DB.prepare('INSERT OR REPLACE INTO skills (user_id,teach,learn) VALUES (?,?,?)').bind(c.get('uid'), teach, learn).run();
    return c.json({ ok: true });
  });
  app.get('/users/:id/helped', auth, async (c: any) => {
    const r: any = await c.env.DB.prepare('SELECT COUNT(*) n FROM helped WHERE helper=? AND confirmed=1').bind(c.req.param('id')).first();
    return c.json({ count: r.n, mine: c.req.param('id') === c.get('uid') });
  });
  app.post('/helped/:id', auth, rateLimit(20), async (c: any) => { // "I helped this person"
    const uid = c.get('uid'), t = c.req.param('id'), D = c.env.DB;
    if (t === uid || !(await D.prepare(`SELECT 1 x FROM users u WHERE u.id=?2 AND ${see('u.id')}`).bind(uid, t).first())) return c.json({ error: 'not_found' }, 404);
    const r = await D.prepare('INSERT OR IGNORE INTO helped (helper,helped) VALUES (?,?)').bind(uid, t).run();
    if (r.meta.changes) await notify(D, t, 'helped', uid);
    return c.json({ ok: true });
  });
  app.post('/helped/:id/confirm', auth, async (c: any) => {
    const sql = (await body(c)).yes ? 'UPDATE helped SET confirmed=1 WHERE helper=? AND helped=?' : 'DELETE FROM helped WHERE helper=? AND helped=? AND confirmed=0';
    await c.env.DB.prepare(sql).bind(c.req.param('id'), c.get('uid')).run();
    return c.json({ ok: true });
  });
}
