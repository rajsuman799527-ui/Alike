// Cloudinary storage with the same tiny interface the app already uses for R2 (put / get / delete),
// so index.ts needs no other change. Keys look like "avatars/<uuid>", "posts/<uuid>", "stories/<uuid>"
// and are stored in Cloudinary under the "alike/" folder. Uploads are signed on the server; the API
// secret never reaches the browser.
export type CloudEnv = { CLOUDINARY_CLOUD_NAME?: string; CLOUDINARY_API_KEY?: string; CLOUDINARY_API_SECRET?: string };

export const cloudinaryConfigured = (e: CloudEnv): boolean => !!(e.CLOUDINARY_CLOUD_NAME && e.CLOUDINARY_API_KEY && e.CLOUDINARY_API_SECRET);

const FOLDER = 'alike';
export const publicId = (key: string): string => `${FOLDER}/${key}`;

const hex = (b: ArrayBuffer): string => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

// Cloudinary signature: sort the params by name, join as "a=1&b=2", append the API secret, SHA-1, hex.
export async function sign(params: Record<string, string | number | boolean>, secret: string): Promise<string> {
  const base = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join('&');
  return hex(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(base + secret)));
}

export function cloudinaryStore(env: CloudEnv) {
  const cloud = env.CLOUDINARY_CLOUD_NAME!, apiKey = env.CLOUDINARY_API_KEY!, secret = env.CLOUDINARY_API_SECRET!;
  const api = `https://api.cloudinary.com/v1_1/${cloud}`;
  return {
    async put(key: string, buf: ArrayBuffer, opts?: { httpMetadata?: { contentType?: string } }): Promise<void> {
      const type = opts?.httpMetadata?.contentType ?? 'image/jpeg';
      const p = { invalidate: 'true', overwrite: 'true', public_id: publicId(key), timestamp: Math.floor(Date.now() / 1000) };
      const f = new FormData();
      f.append('file', new Blob([buf], { type }), 'upload');
      f.append('api_key', apiKey);
      f.append('signature', await sign(p, secret));
      for (const [k, v] of Object.entries(p)) f.append(k, String(v));
      const r = await fetch(`${api}/image/upload`, { method: 'POST', body: f });
      if (!r.ok) throw new Error('cloudinary_upload_' + r.status);
    },
    async get(key: string): Promise<{ body: ReadableStream | null; httpMetadata: { contentType?: string } } | null> {
      const r = await fetch(`https://res.cloudinary.com/${cloud}/image/upload/${publicId(key)}`);
      if (!r.ok) return null;
      return { body: r.body, httpMetadata: { contentType: r.headers.get('content-type') ?? undefined } };
    },
    async delete(keys: string | string[]): Promise<void> {
      const ids = (Array.isArray(keys) ? keys : [keys]).map(publicId);
      for (let i = 0; i < ids.length; i += 100) { // the delete API takes at most 100 ids per call
        const body = new URLSearchParams(); body.set('invalidate', 'true');
        for (const id of ids.slice(i, i + 100)) body.append('public_ids[]', id);
        const r = await fetch(`${api}/resources/image/upload`, { method: 'DELETE', body, headers: { Authorization: 'Basic ' + btoa(`${apiKey}:${secret}`) } });
        if (!r.ok) throw new Error('cloudinary_delete_' + r.status);
      }
    },
  };
}
