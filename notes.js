import { esc } from './ui.js';
// 60-character notes, visible to your followers for 24 hours
export async function loadNotes(host, api, toast) {
  try {
    const d = await api('/notes');
    const mine = d.items.find((n) => n.uid === d.me);
    host.innerHTML = `<div style="display:flex;gap:8px;overflow-x:auto;padding:4px 0 10px"><button type="button" class="btn ghost" style="width:auto;flex:none" data-n>${mine ? 'Your note: ' + esc(mine.body) : '+ Note'}</button>${d.items.filter((n) => n !== mine).map((n) => `<span class="btn ghost" style="width:auto;flex:none"><b>${esc(n.name || '')}</b>: ${esc(n.body)}</span>`).join('')}</div>`;
    host.querySelector('[data-n]').onclick = async () => {
      const text = prompt('Note (60 characters). Leave empty to delete.', mine?.body || '');
      if (text === null) return;
      try { await api('/notes', { method: 'POST', body: { text } }); loadNotes(host, api, toast); } catch { toast('Note save nahi hua'); }
    };
  } catch { host.innerHTML = ''; }
}
