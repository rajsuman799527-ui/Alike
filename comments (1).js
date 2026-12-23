import { esc } from './ui.js';
export async function openComments(pid, X) {
  const o = document.createElement('div'); o.className = 'cmt';
  o.innerHTML = '<div class="cmt-box"><header><b>Comments</b><button type="button" data-x aria-label="Close">✕</button></header><div class="cmt-list">…</div><label>🔒 Time capsule date (optional) <input type="date" data-t></label><div class="cmt-in"><input maxlength="300" placeholder="Add a comment" aria-label="Comment"><button type="button" data-s>Post</button></div></div>';
  document.body.appendChild(o);
  const list = o.querySelector('.cmt-list'), input = o.querySelector('input'), url = `/posts/${encodeURIComponent(pid)}/comments`;
  let data = { items: [] }, busy = false;
  const load = async () => {
    try {
      data = await X.api(url);
      list.innerHTML = data.items.map((c, i) => `<p><b data-u="${i}">${esc(c.name || '')}</b> ${esc(c.body)}${c.uid === data.me || data.owner === data.me ? ` <button type="button" data-d="${i}">Delete</button>` : ''}</p>`).join('') || '<p>No comments yet</p>';
    } catch { list.textContent = X.t('err'); }
  };
  const send = async () => {
    const text = input.value.trim(); if (!text || busy) return; busy = true;
    try { await X.api(url, { method: 'POST', body: { text, unlock: o.querySelector('[data-t]').value } }); input.value = ''; await load(); list.scrollTop = list.scrollHeight; } catch { X.toast('Comment post nahi hua'); }
    busy = false;
  };
  input.onkeydown = (e) => { if (e.key === 'Enter') send(); };
  const gone = () => { o.remove(); removeEventListener('hashchange', gone); };
  addEventListener('hashchange', gone);
  o.onclick = async (e) => {
    const d = e.target.dataset;
    if (e.target === o || 'x' in d) gone();
    else if ('s' in d) send();
    else if (d.d) { try { await X.api('/comments/' + data.items[d.d].id, { method: 'DELETE' }); await load(); } catch { X.toast(X.t('err')); } }
    else if (d.u) { const c = data.items[d.u]; if (c.uid !== data.me) { gone(); document.dispatchEvent(new CustomEvent('alike:postmenu', { detail: { id: c.uid, name: c.name, ref: pid } })); } }
  };
  load();
}
