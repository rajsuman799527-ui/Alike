// Report flow: 1) pick a reason  2) add proof screenshots (+ optional details)  3) sent.
import { $, esc, ic, haptic, lock } from './ui.js';

const REASONS = ['fake', 'harass', 'scam', 'contact', 'inappropriate', 'underage', 'impersonation', 'threat', 'spam', 'other'];
const RICON = { fake: 'user', harass: 'chats', scam: 'flag', contact: 'send', inappropriate: 'eye', underage: 'users', impersonation: 'users', threat: 'flag', spam: 'doc', other: 'more' };
const MAX = 3, TARGET_BYTES = 380_000;

const blobToDataUrl = (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(new Error('read')); r.readAsDataURL(b); });
// Shrinks a screenshot until it fits the server limit (JPEG, longest side 1280 -> 800)
async function shrinkProof(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  for (const side of [1280, 1000, 800]) {
    const k = Math.min(1, side / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(bmp.width * k)); cv.height = Math.max(1, Math.round(bmp.height * k));
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    for (const q of [0.72, 0.6, 0.5, 0.4]) {
      const blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', q));
      if (blob && blob.size <= TARGET_BYTES) return { blob, data: await blobToDataUrl(blob) };
    }
  }
  throw new Error('too_big');
}

export function reportPage(host, X, target) {
  const t = X.t; let step = 1, reason = null, imgs = [], details = '', busy = false;
  const cleanup = () => imgs.forEach((i) => URL.revokeObjectURL(i.url));
  const close = () => { cleanup(); X.back('home'); };

  function draw() {
    if (step === 1) {
      host.innerHTML = `<section class="screen rp"><div class="top"><button type="button" class="back" id="rp-bk" aria-label="${esc(t('cancel'))}">${ic('close')}</button><h3 class="xt">${esc(t('report'))}</h3><span style="width:44px"></span></div>
        <h2 class="rp-h">${esc(t('rp_why'))} <span class="rp-u">${esc(target.name || '')}</span>?</h2><p class="sub">${esc(t('rp_sub'))}</p>
        <div class="rp-list" role="radiogroup">${REASONS.map((r) => `<button type="button" role="radio" aria-checked="${reason === r}" class="rp-opt ${reason === r ? 'on' : ''}" data-r="${r}"><span class="rp-ic">${ic(RICON[r], 22)}</span><span class="rp-t">${esc(t('rp_r_' + r))}</span><span class="rp-dot"></span></button>`).join('')}</div>
        <div class="grow"></div><button type="button" class="btn" id="rp-next" ${reason ? '' : 'disabled'}>${esc(t('rp_next'))}</button></section>`;
      $('#rp-bk', host).onclick = close;
      host.querySelectorAll('.rp-opt').forEach((b) => b.onclick = () => { haptic(6); reason = b.dataset.r; host.querySelectorAll('.rp-opt').forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); }); $('#rp-next', host).disabled = false; });
      $('#rp-next', host).onclick = () => { step = 2; draw(); };
    } else if (step === 2) {
      host.innerHTML = `<section class="screen rp"><div class="top"><button type="button" class="back" id="rp-bk" aria-label="${esc(t('back'))}">${ic('back')}</button><h3 class="xt">${esc(t('rp_proof_t'))}</h3><span style="width:44px"></span></div>
        <p class="sub">${esc(t('rp_proof_s'))}</p>
        <div class="rp-th" id="rp-th">${imgs.map((im, i) => `<div class="rp-img"><img src="${im.url}" alt=""><button type="button" class="rp-x" data-i="${i}" aria-label="${esc(t('rp_remove'))}">${ic('close', 16)}</button></div>`).join('')}${imgs.length < MAX ? `<label class="rp-add">${ic('image', 28)}<b>${esc(t('rp_add'))}</b><small>${imgs.length}/${MAX}</small><input type="file" id="rp-file" accept="image/*" multiple hidden></label>` : ''}</div>
        <textarea class="field xcap" id="rp-det" rows="3" maxlength="400" placeholder="${esc(t('rp_details_ph'))}">${esc(details)}</textarea><p class="sub rp-err" id="rp-err" role="alert" hidden></p>
        <div class="grow"></div><button type="button" class="btn" id="rp-go" ${imgs.length && !busy ? '' : 'disabled'}>${esc(busy ? t('rp_sending') : t('rp_submit'))}</button></section>`;
      $('#rp-bk', host).onclick = () => { details = $('#rp-det', host).value; step = 1; draw(); };
      $('#rp-det', host).oninput = (e) => { details = e.target.value; };
      host.querySelectorAll('.rp-x').forEach((b) => b.onclick = () => { details = $('#rp-det', host).value; const [x] = imgs.splice(+b.dataset.i, 1); URL.revokeObjectURL(x.url); draw(); });
      const f = $('#rp-file', host);
      if (f) f.onchange = async (e) => {
        details = $('#rp-det', host).value; const files = [...e.target.files].slice(0, MAX - imgs.length); e.target.value = '';
        const err = $('#rp-err', host);
        for (const file of files) {
          try { const { blob, data } = await shrinkProof(file); imgs.push({ url: URL.createObjectURL(blob), data }); }
          catch { X.toast(t('rp_too_big')); }
        }
        draw();
      };
      $('#rp-go', host).onclick = lock(async () => {
        if (!imgs.length) { X.toast(t('rp_need_proof')); return; }
        busy = true; details = $('#rp-det', host).value; draw();
        try {
          await X.api('/report', { method: 'POST', body: { userId: target.id, reason, details: details.trim(), kind: target.kind || 'user', ref: target.ref || null, evidence: imgs.map((i) => i.data) } });
          step = 3; haptic(14);
        } catch (er) {
          const code = er.data?.error;
          if (er.status === 409) { X.toast(t('rp_dup')); busy = false; return close(); }
          X.toast(er.status === 429 ? t('rp_limit') : code === 'bad_image' ? t('rp_too_big') : code === 'proof_required' ? t('rp_need_proof') : t('err'));
        }
        busy = false; draw();
      });
    } else {
      host.innerHTML = `<section class="screen rp center"><div class="rp-ok">${ic('check', 44)}</div><h2>${esc(t('rp_done_t'))}</h2><p class="sub">${esc(t('rp_done_s'))}</p>
        <div class="grow"></div><button type="button" class="btn danger" id="rp-blk">${esc(t('rp_block'))}</button><button type="button" class="btn" id="rp-done">${esc(t('rp_done'))}</button></section>`;
      $('#rp-done', host).onclick = close;
      $('#rp-blk', host).onclick = lock(async () => { try { await X.api('/block', { method: 'POST', body: { userId: target.id } }); X.toast(t('blocked_ok')); close(); } catch { X.toast(t('err')); } });
    }
  }
  draw();
}
