import { esc } from './ui.js';
export function openCommunity(X) {
  const o = document.createElement('div'); o.className = 'cmt'; o.style.zIndex = 210;
  o.innerHTML = '<div class="cmt-box"><header><b>Community</b><button type="button" data-x>✕</button></header><div class="cmt-list">…</div></div>';
  document.body.appendChild(o);
  const list = o.querySelector('.cmt-list'), gone = () => { o.remove(); removeEventListener('popstate', gone); };
  addEventListener('popstate', gone);
  const b = (a, id, label) => `<button type="button" data-a="${a}" data-id="${esc(id)}">${label}</button>`;
  const load = async () => {
    try {
      const d = await X.api('/community');
      list.innerHTML = d.asks.map((u) => `<p>${esc(u.name)} ne aapki help ki? ${b('yes', u.id, 'Haan')}${b('no', u.id, 'Nahi')}</p>`).join('')
        + `<h3>Skill Adla-Badli</h3><p>${d.skill ? `Sikha sakta: ${esc(d.skill.teach)} · Seekhna: ${esc(d.skill.learn)}` : ''} ${b('skill', '', 'Set skills')}</p>`
        + d.matches.map((m) => `<p><a href="#/u/${esc(m.id)}" data-x>${esc(m.name)}</a>: ${esc(m.teach)} sikhate, ${esc(m.learn)} seekhna</p>`).join('')
        + `<h3>Adhoori Post</h3>${b('start', '', '+ Shuru karein')}` + d.posts.map((p) => {
          const mine = p.starter === d.me;
          return `<p><b>${esc(p.starter_name)}</b>: ${esc(p.part1)}${p.finisher ? `<br><b>${esc(p.finisher_name || '')}</b>: ${esc(p.part2)}${p.approved ? '' : ' (approval baaki)'}` : ''}<br>${!p.finisher && !mine ? b('finish', p.id, 'Poora karein') : ''}${mine && p.finisher && !p.approved ? b('approve', p.id, 'Approve') + b('reject', p.id, 'Reject') : ''}${mine || p.finisher === d.me ? b('delete', p.id, 'Delete') : b('report', p.starter, 'Report')}</p>`;
        }).join('');
    } catch { list.textContent = 'Load nahi hua'; }
  };
  const post = async (path, body = {}) => { try { await X.api(path, { method: 'POST', body }); await load(); } catch { X.toast('Nahi ho paaya (contact details allowed nahi)'); } };
  o.onclick = (e) => {
    if (e.target === o || 'x' in e.target.dataset) return gone();
    const { a, id } = e.target.dataset; if (!a) return;
    if (a === 'yes' || a === 'no') post(`/helped/${id}/confirm`, { yes: a === 'yes' });
    else if (a === 'skill') { const teach = prompt('Main sikha sakta hoon (ek skill)'), learn = teach && prompt('Mujhe seekhna hai (ek skill)'); if (learn) post('/skills', { teach, learn }); }
    else if (a === 'start') { const text = prompt('Adhoori line likhein'); if (text) post('/adhoori', { text }); }
    else if (a === 'finish') { const text = prompt('Ise poora karein'); if (text) post(`/adhoori/${id}/finish`, { text }); }
    else if (a === 'report') { gone(); document.dispatchEvent(new CustomEvent('alike:postmenu', { detail: { id, name: 'User' } })); }
    else post(`/adhoori/${id}/${a}`);
  };
  load();
}
