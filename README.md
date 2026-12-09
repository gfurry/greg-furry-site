# Greg Furry — Personal Website (Swiss Grid Edition)

Live at **https://gregfurry.web.app**

A zero-build static website built in plain HTML, CSS, and vanilla JavaScript — paired with a free Firebase Spark backend for posting **Photo of the Moment + Voice Memo** dispatches directly from your phone.

## Files
- `index.html` — Main portfolio & live `00 / Photo of the Moment` showcase
- `post.html` / `post.js` — Mobile-first Field Dispatch Studio (add to iPhone Home Screen to snap a photo + record a voice memo)
- `versions.html` / `versions.js` — Revision Ledger / Changelog page
- `styles.css` — Bold Swiss / International Typographic Style design system (Paper & Darkroom themes)
- `data.js` — **Single editable data file** for bio, Flickr/Google Photos images, albums, graphic design pieces, hobbies, web bookmarks, and changelog entries
- `app.js` / `moments.js` — Client rendering, lightbox, bookmark search, and live Firestore Moments + Voice Memo player
- `firebase-config.js` / `firestore.rules` / `firebase.json` — Firebase Hosting & owner-locked Firestore security rules

## One-Time Phone Posting Setup (Free Firebase Spark Plan)
1. **Enable Cloud Firestore:** Open [Firebase Console → Firestore](https://console.firebase.google.com/project/gregfurry/firestore) → **Create database** → Production mode → `nam5 (United States)` → **Create**.
2. **Enable Google Sign-In:** Open [Firebase Console → Auth Providers](https://console.firebase.google.com/project/gregfurry/authentication/providers) → **Get started** → **Google** → **Enable** → set support email `gfurry@gmail.com` → **Save**.
3. **Deploy security rules once:**
   ```bash
   npx firebase-tools deploy --only firestore:rules
   ```
   After that, open **https://gregfurry.web.app/post.html** on your phone, tap **Share → Add to Home Screen**, sign in with `gfurry@gmail.com`, and post anytime!

## Working From Any Computer (GitHub + Auto-Deploy)
1. Create an empty repository on [github.com/new](https://github.com/new) (e.g. `greg-furry-site`).
2. Push this local Git repo to GitHub:
   ```bash
   git remote add origin https://github.com/<your-username>/greg-furry-site.git
   git push -u origin main
   ```
3. Optional auto-deploy on every GitHub commit:
   Run `npx firebase-tools init hosting:github` (or add the `FIREBASE_SERVICE_ACCOUNT_GREGFURRY` secret in GitHub → Settings → Secrets → Actions). Then even editing `data.js` directly in GitHub's web editor automatically updates https://gregfurry.web.app!

## Manual Deploy Anytime
```bash
npx firebase-tools deploy --only hosting
```
