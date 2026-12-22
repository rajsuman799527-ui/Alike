export type Env = {
  AI: any; DB: D1Database; KV: KVNamespace; CHAT_ROOM: DurableObjectNamespace; AVATARS: R2Bucket; ADMIN_KEY?: string; KLIPY_API_KEY?: string; CLOUDINARY_CLOUD_NAME?: string; CLOUDINARY_API_KEY?: string; CLOUDINARY_API_SECRET?: string;
  GOOGLE_CLIENT_ID: string; JWT_SECRET: string; ALLOWED_ORIGIN: string;
};
