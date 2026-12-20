export type Env = {
  DB: D1Database; KV: KVNamespace; CHAT_ROOM: DurableObjectNamespace; AVATARS: R2Bucket;
  GOOGLE_CLIENT_ID: string; JWT_SECRET: string; ALLOWED_ORIGIN: string;
};
