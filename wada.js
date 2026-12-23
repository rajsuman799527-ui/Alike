import { esc } from './ui.js';
import { openCommunity } from './extras.js';
export function wadaButton(after, uid, X) {
  if (!after) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost'; b.textContent = 'Wada Wall';
  after.after(b);
  // Helped count takes the place of the follower count
  X.api(`/users/${encodeURIComponent(uid)}/helped`).then((h) => {
    const num = document.querySelectorAll(`[data-fc="${CSS.escape(uid)}"]`);
    num.forEach((n) => { n.textContent = h.count; n.removeAttribute('data-fc'); const label = n.closest('span')?.nextElementSibling; if (label) label.textContent = 'Helped'; });
    const more = b.cloneNode(); more.textContent = h.mine ? 'Community' : 'Maine help ki';
    more.onclick = h.mine ? () => openCommunity(X) : async () => { try { await X.api('/helped/' + uid, { method: 'POST' }); X.toast('Confirm ke liye bheja'); } catch { X.toast('Nahi ho paaya'); } };
    b.after(more);
  }).catch(() => {});
  X.api(`/users/${encodeURIComponent(uid)}/wadas`).then((d) => { if (d.score != null) b.textContent = `Wada Wall · ${d.score}%`; }).catch(() => {});
  b.onclick = () => openWall(uid, X);
}
function openWall(uid, X) {
  const o = document.createElement('div'); o.className = 'cmt'; o.style.zIndex = 210;
  o.innerHTML = '<div class="cmt-box"><header><b>Wada Wall</b><button type="button" data-x>✕</button></header><div class="cmt-list">…</div></div>';
  document.body.appendChild(o);
  const list = o.querySelector('.cmt-list'), gone = () => { o.remove(); removeEventListener('popstate', gone); };
  addEventListener('popstate', gone);
  let d;
  const load = async () => {
    try {
      d = await X.api(`/users/${encodeURIComponent(uid)}/wadas`);
      const btn = (a, i, l) => `<button type="button" data-a="${a}" data-i="${i}">${l}</button>`;
      list.innerHTML = (d.mine ? btn('new', 0, '+ Naya wada') : btn('report', 0, 'Report')) + d.items.map((w, i) => `<div class="card" style="margin:8px 0;padding:12px;background:var(--card);border-radius:16px"><b>${esc(w.title)}</b><p>${w.done}/${w.days} din · ${esc(w.deadline)} tak · gawah: ${esc(w.witnesses || 'koi nahi')}</p>${w.proofs.map((p) => `<p>${esc(p.day)}: ${esc(p.note)}</p>`).join('')}${d.mine ? (w.open ? btn('proof', i, 'Aaj ka proof') : '') + btn('wit', i, 'Gawah jodein') + btn('del', i, 'Delete') : ''}</div>`).join('') || '<p>Abhi koi wada nahi</p>';
    } catch { list.textContent = 'Load nahi hua'; }
  };
  const post = async (path, body, method = 'POST') => {
    try { await X.api(path, { method, body }); await load(); } catch (e) { X.toast(e.message === 'unsafe_challenge' ? 'Khatarnak ya diet/weight-loss wale wade allowed nahi hain' : e.message === 'contact_not_allowed' ? 'Contact details allowed nahi' : 'Nahi ho paaya'); }
  };
  o.onclick = async (e) => {
    if (e.target === o || 'x' in e.target.dataset) return gone();
    const { a, i } = e.target.dataset; if (!a) return;
    const w = d.items[i];
    if (a === 'new') {
      const title = prompt('Aapka wada (120 characters)'); if (!title) return;
      const days = prompt('Kitne din? (1 se 90)', '7'); if (days) post('/wadas', { title, days });
    } else if (a === 'proof') { const note = prompt('Aaj kya kiya?'); if (note) post(`/wadas/${w.id}/proof`, { note }); }
    else if (a === 'wit') { const name = prompt('Follower ka username'); if (name) post(`/wadas/${w.id}/witness`, { username: name }); }
    else if (a === 'del') { if (confirm('Ye wada delete karein?')) post(`/wadas/${w.id}`, undefined, 'DELETE'); }
    else if (a === 'report') { gone(); document.dispatchEvent(new CustomEvent('alike:postmenu', { detail: { id: uid, name: d.name } })); }
  };
  load();
}
