# Greg Furry Personal Website — Project Guide & Agent Rules

This file travels with the Git repository (`https://github.com/gfurry/greg-furry-site`) so any Antigravity session on any computer immediately has full context on Greg's site, aesthetic preferences, and workflows.

## Live URLs & Accounts
- **Live Website:** `https://gregfurry.web.app`
- **Phone Composer (Photo of the Moment + Voice Memo):** `https://gregfurry.web.app/post.html`
- **Versions / Changelog Ledger:** `https://gregfurry.web.app/versions.html`
- **GitHub Repo:** `https://github.com/gfurry/greg-furry-site` (GitHub account: `gfurry`, branch: `main` — note: do not use `gfurryLH`)
- **Firebase Project:** `gregfurry` (Google account / owner email: `gfurry@gmail.com`, **free Spark plan — never require Blaze / billing**)
- **Flickr Archive:** `https://www.flickr.com/photos/gfurry/` (`31,214+` photos, `224` albums, est. Feb 2005)

## Aesthetic & Architecture Rules
1. **Bold Swiss / International Typographic Style:**
   - Warm archival Paper background (`#F4F3EE`), deep ink (`#111111`), vivid Signal Red accent (`#E62B1E`), high-contrast dark exhibition band for Graphic Design, and a synced **Paper / Darkroom** theme toggle across all pages (`localStorage` key: `gf-theme`).
   - Typography: `Inter` (oversized, tightly tracked display headlines) + `IBM Plex Mono` (tabular index numbers, metadata, timestamps).
   - Keep graphic design plates (`object-fit: contain`) completely uncropped and always ensure global `[hidden] { display: none !important; }` remains intact.
2. **Zero-Build Static Stack:**
   - Plain HTML, CSS, and vanilla JavaScript — no bundler, no React/Next.js build step, works locally via `file://` and deploys directly from root (`.`) to Firebase Hosting.
   - All curated portfolio content (profile, hero slides, Nikon S3 lineage, Flickr/Google Photos gallery, albums, graphic design portfolio, hobbies, web bookmarks, and changelog) lives in `data.js` (`window.SITE_DATA`).
3. **Photo of the Moment + Voice Memo (Free Spark Plan):**
   - Uses Firebase Auth (Google Sign-In, locked to `gfurry@gmail.com` in `firestore.rules`) + Cloud Firestore (`nam5`).
   - Resizes phone photos client-side (`max 1400px` JPEG) into `moments/{id}` and stores compressed voice memos (Safari `audio/mp4` / Chrome `audio/webm;codecs=opus`, up to 60s / ~700 KB) in companion docs `momentAudio/{id}` fetched lazily on Play.
   - Keep `index.html`'s static Swiss Standby card intact inside `#moment-stage` so the page never stalls on loading text when offline or empty.
4. **Always Update the Revision Ledger (`versions.html`):**
   - On every meaningful change or release, bump `SITE_DATA.siteVersion` and prepend a new release entry to `SITE_DATA.changelog` in `data.js` using change types `FEATURE`, `DESIGN`, `FIX`, or `INFRA`.
5. **Deployment:**
   - Pushing to `main` on GitHub automatically deploys Firebase Hosting via `.github/workflows/firebase-deploy.yml` (using secret `FIREBASE_SERVICE_ACCOUNT_GREGFURRY`).
   - Only run `npx firebase-tools deploy --only firestore:rules` manually when `firestore.rules` changes.
