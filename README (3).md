# Alike: friendship + partner matching app

- `api/`  Cloudflare Worker (Hono) + D1 + KV + Durable Objects (real-time chat) + cron
- `web/`  Installable PWA (plain JS, no build step), deploy on Cloudflare Pages

## Deploy
### API
```
cd api && npm i
npx wrangler d1 create orbit-db            # paste database_id into wrangler.toml
npx wrangler kv namespace create KV         # paste id into wrangler.toml
npx wrangler secret put JWT_SECRET          # any long random string
npx wrangler r2 bucket create orbit-avatars  # profile photos
npm run db:init                             # already deployed v2? run: npm run db:migrate (adds usernames, follows, posts, stories, saves; nobody loses data)
npm test
npm run deploy                              # note your https://orbit-api.<you>.workers.dev URL
```
### Google login
Google Cloud Console -> APIs & Services -> Credentials -> OAuth client ID (Web). Add your web URL to "Authorized JavaScript origins". Put the client ID in `api/wrangler.toml` (GOOGLE_CLIENT_ID) and `web/config.js`.
### Web
Edit `web/config.js` (API URL + client ID). Then:
```
npx wrangler pages deploy web --project-name orbit
```
Set `ALLOWED_ORIGIN` in `api/wrangler.toml` to your exact Pages URL (no trailing slash, e.g. https://orbit.pages.dev) and redeploy the API.

## Not included yet (needs your accounts/keys or a decision)
Face scan, payments, web push notifications, search, crash-reporting service, CSP header tuning, legal text review (terms.html/privacy.html are drafts).

## Animations
`web/converge.js`: four sources (likes, vibe, age, language) draw in, slide along Bezier curves and merge into the mascot. Plays once on the "searching" screen (`CONV_MS` = 5.6 s minimum wait) and loops on the "waiting" screen.

`web/intro.js`: opening animation (8 feature cards on an orbiting ring + title). Plays once per app launch, tap to skip, off for reduced-motion. Internal names (`orbit-api`, `orbit-db`, `orbit_token`, `window.ORBIT`) are kept on purpose so existing deploys and logins keep working.

## Streaks, badges, stickers
Streak = days in a row the user opens the app (India time). Flame changes at 3 / 7 / 14 / 30 / 60 days. Badges unlock at 3 / 7 / 14 / 30 / 60 / 100 day streaks. All art is original SVG in `web/art.js` (16 stickers; ids must match `api/src/lib/stickers.ts`). Profile photos are public by unguessable user id.

## Onboarding and navigation (v2)
- `web/onboarding.js`: name, age ruler, language and the 20 questions. Single choice = cards, multi = chips, 1-5 scales = wheel picker with a live caption, humour and watch questions (`q19`, `q7`) = swipe deck that ends in editable chips. Segmented progress per category (goals, lifestyle, interests, values, personality). Answers are saved as a draft, so a refresh resumes where the person left off.
- `web/qmeta.js`: all presentation copy (subtitles, option descriptions, scale captions, swipe cards). Question ids, types and option strings still come from the API, so no API change or redeploy is needed. Unknown or new questions fall back to a clean default for their type.
- `web/ui.js`: icons, segmented bar, bottom sheet (replaces `prompt()`/`confirm()`), double-tap lock.
- Navigation: hash routes with real history (`#/home`, `#/chats`, `#/me`, `#/chat/<id>`), so the phone's back button works. Tab bar stays mounted and only the content swaps; unread count shows on Chats.
- Reliability: 15 s request timeout, offline bar, retry screens, no leaked chat listeners, stale-search guard, double-submit locks, Google sign-in timeout message. Service worker cache is `alike-v5`.


## v3: social layer (this release)
- **Navigation** (bottom bar): Home, Explore, + (create), Chats, Profile (your avatar). Find-your-partner now lives on Explore.
- **Home**: settings button (flower, top left), streak pill (3D flame + number, tap for week and progress), bell (follows, likes, matches), stories row, For you cards (Follow / Message), Top posts. Badges moved to **Settings**.
- **Stories**: add from + or the first bubble. 24 hours, tap left/right, hold to pause, swipe down or back button to close, like, owners see views and likes. Files are deleted by the cron job.
- **Posts**: photo + caption, like (double tap too), save, share, delete. **Follow / unfollow** everywhere, counts update live.
- **Search**: Chats and Explore search by username or name; Message opens (or creates) a DM using the same chat engine.
- **Profile**: reference-style card (white card with mesh banner for others, full mesh card for you): streak, posts, followers, Get in Touch. Edit profile: name, username, city, bio, photo.
- **Settings** (saved on the device and on the account): accent colour, vibration, opening animation, language, saved posts and people.
- **3D emoji**: `web/emoji3d.js` draws a glossy SVG emoji set (faces, hearts, fire, sparkles ...). Known emoji in chat, bios and captions are swapped automatically; the chat has an Emoji / Stickers picker.
- API additions: `migrations/004_social.sql`, `src/lib/social.ts` (+ tests), routes in `src/index.ts` (`/users/search`, `/users/:id`, `/follow/:id`, `/posts`, `/stories`, `/save`, `/dm/:id`, `/feed/*`, `/media/*`). Photos use the existing R2 bucket (`posts/`, `stories/` prefixes). Service worker cache is `alike-v6`.
- Deploy order for an existing install: `npm run db:migrate`, `npm run deploy` (API), then deploy `web/`.


---
## v4 changes (navigation, contact guard, reports)

**Navigation** is now the glass pill (Home, Explore, Chats, Profile) with a round "+" that morphs into a menu panel (Post, Story, Find, Search, Saved, Invite, Streak, Alerts, Edit, Settings).

**Contact guard v2** (`api/src/lib/contactGuard.ts`, 200+ tests in `api/test/contactGuard.test.ts`): handles with no @ (`insta rahulxyz`, `rahulxyz on insta`), lone handles (`rahul_07`), decoy digits (`98765 fake 43210`, 14 digits "4 are fake"), digit words in English/Hindi, `double nine`, keycap and other-script digits, spaced letters, leetspeak, asking for contact details, replies to "insta?" using the recent conversation, and numbers sent in pieces. The same check runs on bio, name, city, username and post/story captions. Repeated attempts trigger a chat cool-down (3 blocked = 10 min, 6 = 1 h, 9 = 6 h, 12 = muted).

**Reports**: reason -> proof screenshots (1 to 3, required) -> sent. Proof images are stored privately in the database (no R2 needed).

### Deploy v4
```
cd api
npm run db:migrate                 # adds migration 005 (if you never ran 004: npm run db:migrate:004 first)
npx wrangler secret put ADMIN_KEY  # any random string, 16+ characters. Needed to open the moderation page
npm test
npm run deploy
npx wrangler pages deploy ../web --project-name <your-pages-project>
```
Moderation page: `https://<your-site>/admin.html` (paste the ADMIN_KEY). It lists open reports with the proof images and lets you dismiss, mute, ban or restore.

## Photos on Cloudinary (profile photos, posts, stories)
Photos are stored in Cloudinary under the `alike/` folder. Nothing else needs a bucket.
1. Cloudinary dashboard -> copy **Cloud name**, **API Key**, **API Secret**.
2. In `api/` run (one at a time, paste the value when asked):
   `npx wrangler secret put CLOUDINARY_CLOUD_NAME`
   `npx wrangler secret put CLOUDINARY_API_KEY`
   `npx wrangler secret put CLOUDINARY_API_SECRET`
3. `npm run deploy`.

If an R2 bucket is bound as `AVATARS` it is used first; otherwise Cloudinary is used when all three secrets exist; otherwise photo upload stays off like before. The secret never goes to the browser: the Worker signs every upload and delete.
