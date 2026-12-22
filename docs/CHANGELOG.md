# LIFE App — V2.0 Changelog

**Date:** 2026-12-22

## Security
- Added `api/_security.js` shared security module (zero hardcoded secrets):
  - `scrypt` password hashing + `timingSafeEqual` verification.
  - Stateless HMAC-SHA256 signed `HttpOnly`, `SameSite=Lax` (and `Secure` on HTTPS/production) session cookies with expiration (`24h` / `7d` user, `8h` admin).
  - Independent `app` and `admin` scopes (`life_app_session`, `life_admin_session`).
  - Server-side sliding-window rate limiting (`8` failed attempts / `15` min) with `429` and `Retry-After`.
  - Origin/CSRF validation and strict allowlisted CORS (removed wildcard `*`).
  - Request body size limits, prototype-pollution protection, `sitePin` stripping, and HTTPS-only remote image URL validation.
  - Sanitized activity logging (no passwords, hashes, or tokens).
- Added `api/auth.js` (`GET` session check, `POST` login/logout).
- Added `api/activity.js` (admin-only activity log endpoint).
- Rewrote `api/content.js` and `api/gallery.js`:
  - Removed all hardcoded JSONBin IDs/keys and static `x-secret-auth` tokens.
  - Fail safely with `503` when required env vars are missing.
  - Require valid session cookie for `GET` and `POST`; enforce admin-only writes for protected sections and optimistic concurrency (`409 Conflict`).
- Removed hardcoded Vercel token from `deploy.bat`.
- Removed plaintext passwords, hashes, allowed patterns, password hints, and fake anti-hacker blockers from `index.html`, `admin.html`, `js/app.js`, and `js/app-content-defaults.js`.
- Added strict Content-Security-Policy, HSTS, and `no-store` cache headers for `/admin` and `/api/*` in `vercel.json`.
- Added `.env.example`, `scripts/hash-password.mjs`, and updated `.gitignore` / `.vercelignore`.

## Data Safety & Sync
- Switched Notes, Bucket List, Shared Letter, and Gallery to server-authoritative sync on authenticated load (eliminates resurrection of deleted items).
- Accurate sync badges (`Syncing…`, `Synced with cloud`, `Saved locally (offline / sync pending)`, `Local save failed`).
- Fixed `saveSharedPhotos()` to propagate errors instead of silently succeeding.
- Added client-side JSON backup export in both main app and admin panel.
- Added admin-side optimistic concurrency check (`_expectedLastUpdated`).

## Features & Bugs Fixed
- **Love Notes:** Added Edit functionality, Delete confirmation, input validation, and clear toast feedback.
- **Bucket List:** Added Delete button with confirmation, empty-state messaging, and validation.
- **Shared Letter:** Safe DOM rendering (escaped dates & text), accurate cloud sync status, character limit validation.
- **Quiz:** Added Previous button, answer persistence while navigating, optional score summary (when `correct` is set), and clean progress reset on replay.
- **Scratch Cards:** Safe DOM rendering, real alpha-coverage scratch detection (~40%), accessible `Tap to Reveal` fallback button, removed premature 1.8s auto-wipe.
- **Memory Match:** Fisher-Yates shuffle, lazy timer start on first flip, accessible button cards.
- **Catch Game:** `requestAnimationFrame` delta loop, double-tap prevention (`caught` flag + `{ once: true }`), clean stop on hidden tab/end/restart.
- **Constellation Sky:** Responsive DPR canvas resize, `prefers-reduced-motion` support, loop cancellation/resume on visibility change.
- **Love Wheel:** Responsive HiDPI canvas, spin lock preventing overlapping spins, reduced-motion support.
- **Polaroid Booth:** Image load validation, mobile-friendly `toBlob` download.
- **Music Player:** Unified single playback controller syncing header and cassette controls.
- **Live Clock:** Fixed UTC vs local date parsing and prevented duplicate intervals.
- **7 Waade:** Persisted sealed vow states across reloads with toggleable `aria-pressed`.
- **Admin Studio:** Independent server login, logout, activity log tab, duplicate photo prevention, aligned Cloudinary preset (`yx0vmjjc`), JSON snapshot export.

## UI, Performance & PWA
- Resized oversized PWA icons: `icon-192.png` (2.19 MB → 93 KB), `icon-512.png` (2.19 MB → 602 KB).
- Added safe-area inset support, `:focus-visible` outlines, offline banner, update-ready banner, toast notifications, and small-phone layout fixes (320px+).
- Toned down excessive pulsing/floating animations and honored `prefers-reduced-motion`.
- Rewrote `sw.js` (`v20`): excludes `/api/*` and `/admin`, stops returning fake `200 OK []` offline, supports `SKIP_WAITING` update flow, drops 3.4 MB `music1.mp3` from mandatory install precache.
- Separated `any` and `maskable` icon entries in `manifest.json`.
- Added zero-dependency `package.json` and local `server.mjs` mirroring Vercel serverless routes.
