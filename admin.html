<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Moderation</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#000;color:#fff;font:15px/1.45 system-ui,sans-serif;padding:18px;max-width:760px;margin:auto}
h1{font-size:24px;margin:6px 0 14px}.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
button,input{font:inherit;border-radius:14px;border:1px solid #2a2a2a;background:#161616;color:#fff;padding:10px 14px}button{cursor:pointer}button.on,button.pri{background:#C8F500;color:#000;border-color:#C8F500;font-weight:700}button.dg{color:#ff6b6b}
.card{background:#111;border:1px solid #232323;border-radius:20px;padding:14px;margin:12px 0}.tag{display:inline-block;background:#222;border-radius:99px;padding:3px 10px;font-size:12px;margin-right:6px}.tag.r{background:#3a1212;color:#ff8a8a}
.m{color:#8d8d8d;font-size:13px}.th{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.th img{width:110px;height:110px;object-fit:cover;border-radius:12px;cursor:zoom-in;background:#222}
#big{position:fixed;inset:0;background:#000d;display:none;place-items:center;padding:14px}#big img{max-width:100%;max-height:100%;border-radius:12px}p{margin:6px 0}
</style></head><body>
<h1>Reports</h1>
<div class="row" id="login"><input id="key" type="password" placeholder="Admin key" autocomplete="off" style="flex:1;min-width:200px"><button class="pri" id="go">Open</button></div>
<div class="row" id="tabs" hidden><button data-s="open" class="on">Open</button><button data-s="actioned">Actioned</button><button data-s="dismissed">Dismissed</button><button id="out" style="margin-left:auto">Lock</button></div>
<div id="list"></div><div id="big"><img alt=""></div>
<script src="config.js"></script>
<script>
const API = window.ORBIT.API; let KEY = sessionStorage.getItem('admin_key') || '', status = 'open';
const $ = (s) => document.querySelector(s), el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; };
async function call(path, opt = {}) { const r = await fetch(API + path, { ...opt, headers: { 'X-Admin-Key': KEY, 'Content-Type': 'application/json' } }); if (r.status === 403) { lock(); throw new Error('Wrong admin key'); } if (!r.ok) throw new Error('Error ' + r.status); return r; }
function lock() { KEY = ''; sessionStorage.removeItem('admin_key'); $('#login').hidden = false; $('#tabs').hidden = true; $('#list').replaceChildren(); }
async function load() {
  const list = $('#list'); list.replaceChildren(el('p', 'm', 'Loading…'));
  try {
    const rows = await (await call('/admin/reports?status=' + status)).json(); list.replaceChildren();
    if (!rows.length) list.append(el('p', 'm', 'Nothing here.'));
    for (const r of rows) {
      const c = el('div', 'card'), top = el('div', 'row');
      top.append(el('span', 'tag r', r.reason), el('span', 'tag', r.kind + (r.ref ? ' · ' + r.ref.slice(0, 8) : '')), el('span', 'm', r.created_at));
      c.append(top, el('p', '', 'Reported: @' + (r.reported_username || '?') + ' (' + (r.reported_name || '') + ')'), el('p', 'm', 'Status: ' + r.reported_status + ' · strikes: ' + r.reported_strikes + ' · total reports on this user: ' + r.total_reports + ' · by @' + (r.reporter_username || '?')));
      if (r.details) c.append(el('p', '', '“' + r.details + '”'));
      const th = el('div', 'th'); c.append(th);
      for (const id of r.evidence) { const im = el('img'); im.alt = 'proof'; th.append(im); call('/admin/evidence/' + id).then((x) => x.blob()).then((b) => { im.src = URL.createObjectURL(b); im.onclick = () => { $('#big img').src = im.src; $('#big').style.display = 'grid'; }; }).catch(() => {}); }
      if (status === 'open') { const a = el('div', 'row'); for (const [k, l, cls] of [['dismiss', 'Dismiss', ''], ['mute', 'Mute user', ''], ['ban', 'Ban user', 'dg'], ['restore', 'Restore user', '']]) { const b = el('button', cls, l); b.onclick = async () => { if (k === 'ban' && !confirm('Ban @' + r.reported_username + '?')) return; b.disabled = true; try { await call('/admin/reports/' + r.id, { method: 'POST', body: JSON.stringify({ action: k }) }); load(); } catch (e) { alert(e.message); b.disabled = false; } }; a.append(b); } c.append(a); }
      list.append(c);
    }
  } catch (e) { list.replaceChildren(el('p', 'm', e.message)); }
}
function open() { $('#login').hidden = true; $('#tabs').hidden = false; load(); }
$('#go').onclick = () => { KEY = $('#key').value.trim(); if (KEY.length < 16) return alert('Admin key is at least 16 characters'); sessionStorage.setItem('admin_key', KEY); $('#key').value = ''; open(); };
document.querySelectorAll('#tabs [data-s]').forEach((b) => b.onclick = () => { status = b.dataset.s; document.querySelectorAll('#tabs [data-s]').forEach((x) => x.classList.toggle('on', x === b)); load(); });
$('#out').onclick = lock; $('#big').onclick = () => { $('#big').style.display = 'none'; };
if (KEY) open();
</script></body></html>
