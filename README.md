# Abhi & Muskan — Hamari Pyaari Duniya (Android)

Native Android (Kotlin + Jetpack Compose + Material 3) rewrite of the imported web repository `abhishekgara81-gif/love`.

## Features Ported
- **Passcode Lock Screen** — Optional user-created local passcode stored as a salted SHA-256 hash, show/hide toggle, 7-day remember option, and quick entry.
- **Ijazat-e-Ishq Welcome Screen** — Animated falling rose petals canvas and romantic shayari gateway.
- **Multi-Theme System** — Switch live between **Royal Wine**, **Midnight Romance**, and **Rose Champagne** palettes with custom bundled Google Fonts (`Playfair Display`, `Cormorant Garamond`, `Inter`, `Marck Script`).
- **Home Hub** — Live relationship clock since **1 June 2024**, wedding countdown to **1 June 2029**, retro mixtape cassette player with spinning reels and real bundled audio (`music1.mp3`), and quick shortcuts bar.
- **Chits Jar & 16 Comfort Moods** — Tap the magical glass jar for daily compliments/shayari, and choose from 16 feelings for personalized comfort messages.
- **Our Story Timeline** — 4 milestones featuring the bundled couple photos (`love1`–`love8`) with persistent heart reaction counters.
- **Abhishek's 7 Sacred Vows** — Persistent sealable vows (`7 Waade`).
- **20 Reasons & 6 Open When Letters** — Interactive envelopes opening into styled luxury dialogs.
- **Hamara Sanjha Prem Patra (Shared Letter)** — Persistent dual-author letter with add, edit, delete, timestamps, and clipboard copy.
- **Sticky Love Notes Board** — Add, color-pick, edit, and delete sticky notes from Abhishek or Muskan.
- **Our Private Museum & Moving Memory** — Real bundled gallery + zero-permission Android Photo Picker uploads + favorites + bundled `love9.mp4` video player.
- **Polaroid Photo Booth & Creative Studio** — Vintage framed Polaroid creator (save PNG to `Pictures/AbhiMuskan`), 10 live `ColorMatrix` photo filters, brightness/contrast/saturation/rotation editor, 12 collage templates, and memories search/albums.
- **Star Sky Constellation** — Animated night sky canvas with wish generator.
- **5 Interactive Romantic Games** — 50-question personalized Love Quiz with secret reward letter, 10 touch-scratchable foil date coupons, spinning Love Wheel (`Pyaar Ka Pahiya`), 16-card Memory Match, and Catch the Hearts arcade game.
- **Bucket List** — Progress bar, custom dreams CRUD, and completion checkboxes.
- **Goodnight Mode & Secret Vault** — Soft calming lullaby mode, secret message, **Official Royal Certificate of Eternal Love** with real signature & downloadable HD PNG, heartbeat pulse counter, and JSON backup export.

## Build
- Kotlin + Jetpack Compose, Gradle Kotlin DSL (AGP 9.1.1, Gradle 9.3.1, SDK 36, minSdk 24)
- Local offline persistence in app files storage via `kotlinx.serialization`
- Zero dangerous permissions (uses Android Photo Picker)

## Omitted / Local-Only Notes
- Server-side Vercel/JSONBin cloud sync (`api/*`), external Cloudinary widget, and `admin.html` web studio were omitted in this standalone offline Android rewrite. All user entries persist locally on-device with JSON backup export inside the Secret Vault.
