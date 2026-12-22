# LIFE App — Complete V1.0 Project Audit

**Audit Date:** 2026-12-22  
**Backup Location:** `backup_original_v1/` (created before any edits; excluded from Git and Vercel deploys)

## 1. Architecture Overview (Original V1.0)
- **Hosting / Deployment:** Static HTML/CSS/JS + Vercel Serverless Functions (`api/content.js`, `api/gallery.js`) configured via `vercel.json`.
- **Database:** External JSONBin v3 bin accessed through serverless functions.
- **Media:** Local static assets (`love1.jpeg`–`love9.jpeg`, `love9.mp4`, `music1.mp3`, `abhishek_signature.png`) plus optional Cloudinary unsigned upload widget.
- **Core Pages:** `index.html` (main app, 1053 lines) and `admin.html` (content studio, 2354 lines).
- **Modules:** `css/style.css`, `js/app.js`, `js/app-content-defaults.js`, `js/quiz-data.js`, `js/scratch-cards.js`, `js/shared-letter.js`, `sw.js`, `manifest.json`.
- **Missing Infrastructure:** No `package.json`, no local dev server, no server-side auth/session endpoint, no automated tests.

## 2. Critical Security Vulnerabilities Identified
> **IMPORTANT:** No secret values are printed in this document. All exposed values must be treated as **compromised** and rotated immediately in their respective provider dashboards.

1. **Hardcoded Vercel deployment token** in `deploy.bat` → **Rotate in Vercel Dashboard → Tokens**.
2. **Hardcoded JSONBin bin ID and master key fallbacks** in `api/content.js` and `api/gallery.js` → **Rotate JSONBin Master Key in JSONBin Dashboard** and set `JSONBIN_BIN_ID` / `JSONBIN_MASTER_KEY` as environment variables only.
3. **Client-side-only authentication** in `js/app.js` and `admin.html` using hardcoded SHA-256 hash and plaintext allowed passcode patterns.
4. **Password disclosure in UI & defaults:** `js/app-content-defaults.js` exposed `settings.sitePin`, `admin.html` displayed the default passcode in the settings form hint, and failed-login error messages leaked the expected passcode.
5. **Static shared auth token:** `x-secret-auth` header reused the same static SHA-256 hash hardcoded in frontend JS and backend APIs.
6. **Unauthenticated read endpoints:** `GET /api/content` and `GET /api/gallery` returned full cloud records (including `settings.sitePin`) to any caller without authentication.
7. **Wildcard CORS (`*`)** on both `api/content.js` and `api/gallery.js`.
8. **Stored XSS vectors:** Unescaped `innerHTML` rendering in `applyCloudContent()` (timeline, vows, certificate fields), `js/scratch-cards.js`, and `pt.date` in `js/shared-letter.js`.
9. **No server-side rate limiting, HttpOnly sessions, CSRF checks, logout flow, or activity logs.**
10. **Service Worker caching risk:** `sw.js` cached `admin.html` and returned fake `200 OK []` responses when `/api/` failed offline.
11. **Missing CSP and HSTS headers** in `vercel.json`.

## 3. Public Media & Static Protection Notice
Because static files (`love*.jpeg/jpg`, `love9.mp4`, `music1.mp3`, `abhishek_signature.png`, and public HTML/CSS/JS shell) are served directly by static hosting, **frontend password screens do not make public static URLs private**. In V2.0, all **API endpoints, cloud records, gallery metadata, and admin actions** are protected by server-side authentication and HttpOnly session cookies. Truly private media would require signed/authenticated private storage (outside free static hosting).

## 4. Bugs, Sync & Data-Safety Issues Found
- **Duplicate/conflicting Cloudinary preset:** `admin.html` used a different preset name than `js/app.js`.
- **Deleted-item resurrection:** `applyCloudContent()` auto-merged local and cloud arrays whenever `merged.length > cloud.length`, causing deleted Notes, Bucket List items, and Gallery photos to reappear.
- **Swallowed gallery errors:** `saveSharedPhotos()` caught errors without throwing, leading the UI to report false success.
- **Pre-login cloud fetch:** `syncAdminCloudContent()` ran immediately on page load before authentication.
- **Missing controls:** No Delete button on Bucket List items, no Edit option on Love Notes, no confirmation on Love Note deletion, no Previous button or score summary on Quiz.
- **Date parsing bug:** `new Date("YYYY-MM-DD")` parsed UTC midnight instead of local midnight (5.5-hour offset in IST).
- **Duplicate music button listener** caused header and cassette controls to drift out of sync.
- **Memory leaks / performance:** Uncancelled `requestAnimationFrame` loops on Ambience and Constellation canvases, `shadowBlur` in per-frame particle loop, per-target `setInterval(..., 20)` in Catch Game, eager Memory Match timer start on page login, biased `.sort(() => Math.random() - 0.5)` shuffle, and double-tap scoring vulnerability on Catch Game targets.
- **Scratch card issues:** Arbitrary `pixelCount >= 22` trigger, auto-reshuffle wiping unlocked rewards after 1.8s, no keyboard/accessible fallback.

## 5. UI, Mobile & PWA Issues Found
- **Oversized PWA icons:** `icon-192.png` and `icon-512.png` were both 1254×1254 (2.19 MB each = 4.38 MB total).
- **Duplicate CSS rules** in `css/style.css` (`.android-shortcuts-bar`, `.bottom-nav-bar`).
- **Missing `--text-soft` custom property**, missing `env(safe-area-inset-*)` support, missing `:focus-visible` outlines.
- **Small-phone overflow risks:** Fixed `.wheel-wrapper` width (320px), `.letter-input { min-width: 240px }`, non-wrapping `.bucket-add-form`, cramped header and cassette window on 320px screens.
- **Excessive motion / pulsing:** Unnecessary constant pulsing and floating icons ignored calm UX principles.
- **Mandatory 3.4 MB `music1.mp3` precache** slowed Android PWA installation.

## 6. Required Credential Rotations (Manual Action Required)
1. **Vercel CLI Token:** Revoke the previously exposed token in Vercel Dashboard → Settings → Tokens, and use standard `npx vercel login`.
2. **JSONBin Master Key:** Regenerate the Master Key in JSONBin Dashboard → API Keys, then store the new value strictly in Vercel Environment Variables (`JSONBIN_MASTER_KEY`) and `.env.local`.
3. **App & Admin Passwords:** Choose new strong passwords and generate separate `scrypt` hashes using `npm run hash-password`. Set `APP_PASSWORD_HASH`, `ADMIN_PASSWORD_HASH`, and a fresh `SESSION_SECRET`.
