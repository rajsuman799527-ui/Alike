import { sign, publicId, cloudinaryConfigured, cloudinaryStore } from '../src/lib/cloudinary.ts';
import { createHash } from 'node:crypto';
let fail = 0; const ok = (c: boolean, m: string) => { if (!c) { fail++; console.log('FAIL', m); } };

// config detection: all three must be present
ok(!cloudinaryConfigured({}), 'empty env = off');
ok(!cloudinaryConfigured({ CLOUDINARY_CLOUD_NAME: 'x', CLOUDINARY_API_KEY: 'k' }), 'missing secret = off');
ok(cloudinaryConfigured({ CLOUDINARY_CLOUD_NAME: 'x', CLOUDINARY_API_KEY: 'k', CLOUDINARY_API_SECRET: 's' }), 'all three = on');

// signature: params sorted by name, joined with &, secret appended, SHA-1 (checked against node:crypto)
const p = { timestamp: 1700000000, public_id: 'alike/avatars/abc', overwrite: 'true', invalidate: 'true' };
const want = createHash('sha1').update('invalidate=true&overwrite=true&public_id=alike/avatars/abc&timestamp=1700000000' + 'sekret').digest('hex');
ok(await sign(p, 'sekret') === want, 'signature matches the documented algorithm');
ok(publicId('posts/u1') === 'alike/posts/u1', 'public id has the alike/ folder');

// request shapes, with fetch mocked
const calls: any[] = [];
(globalThis as any).fetch = async (url: string, init: any = {}) => {
  calls.push({ url: String(url), init });
  if (String(url).includes('res.cloudinary.com')) return new Response('IMG', { status: String(url).includes('missing') ? 404 : 200, headers: { 'content-type': 'image/png' } });
  return new Response('{}', { status: 200 });
};
const st = cloudinaryStore({ CLOUDINARY_CLOUD_NAME: 'demo', CLOUDINARY_API_KEY: 'key', CLOUDINARY_API_SECRET: 'sekret' });

await st.put('avatars/u1', new Uint8Array([0xff, 0xd8, 1, 2, 3]).buffer, { httpMetadata: { contentType: 'image/jpeg' } });
const up = calls.at(-1);
ok(up.url === 'https://api.cloudinary.com/v1_1/demo/image/upload' && up.init.method === 'POST', 'upload goes to the image/upload endpoint');
const fd: FormData = up.init.body;
ok(fd.get('public_id') === 'alike/avatars/u1' && fd.get('api_key') === 'key' && fd.get('overwrite') === 'true' && fd.get('invalidate') === 'true', 'upload fields set');
ok(!fd.has('api_secret'), 'secret is never sent');
const ts = fd.get('timestamp');
const sig = createHash('sha1').update(`invalidate=true&overwrite=true&public_id=alike/avatars/u1&timestamp=${ts}sekret`).digest('hex');
ok(fd.get('signature') === sig, 'upload signature is correct');

const g = await st.get('posts/p1');
ok(calls.at(-1).url === 'https://res.cloudinary.com/demo/image/upload/alike/posts/p1', 'get reads the delivery URL');
ok(g?.httpMetadata.contentType === 'image/png' && (await new Response(g?.body).text()) === 'IMG', 'get returns body and content type');
ok(await st.get('posts/missing') === null, 'missing file -> null');

await st.delete(Array.from({ length: 230 }, (_, i) => `posts/x${i}`));
const dels = calls.filter((c) => c.init?.method === 'DELETE');
ok(dels.length === 3, 'deletes are chunked by 100 (230 ids = 3 calls)');
ok(dels[0].init.headers.Authorization === 'Basic ' + Buffer.from('key:sekret').toString('base64'), 'delete uses basic auth');
ok(String(dels[0].init.body).includes('public_ids%5B%5D=alike%2Fposts%2Fx0'), 'delete sends public_ids[]');
await st.delete('avatars/u1');
ok(calls.filter((c) => c.init?.method === 'DELETE').length === 4, 'single key delete works');

// a failed upload must throw so the route does not save a photo that was never stored
(globalThis as any).fetch = async () => new Response('no', { status: 401 });
let threw = false; try { await st.put('avatars/u2', new ArrayBuffer(4)); } catch { threw = true; }
ok(threw, 'upload failure throws');

console.log(fail ? fail + ' FAILED' : 'ALL PASSED'); if (fail) process.exit(1);
