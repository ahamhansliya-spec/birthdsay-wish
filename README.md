# Neurocen — Interactive Birthday Wish Website

A cute, elegant, mobile-first single-page birthday wish website built with **HTML, CSS, vanilla JavaScript, and HTML5 Canvas** (no backend required).

## Features

- **Dark Maroon Theme:** `#3B0A14` and `#5C0F22` paired with rose pink, gold, and cream accents, rounded typography, soft glows, and smooth spring easing.
- **Single-Page App (Hash Routing):** `#welcome`, `#passcode`, `#reveal`, `#menu`, `#message`, `#wishes`, and `#gift` keep state and background music running smoothly between pages.
- **Welcome Screen:** Floating SVG balloons, birthday cake with flickering candles, falling confetti, twinkling hearts, *"Happy Birthday"* heading, and pulsing **Enter** button.
- **Secret Passcode:** Phone-style dialpad (`0–9`, `C`, delete) with 4 filling dots, full keyboard support, and fast-tap safety.
  - Default passcode: **`0701`** (editable in `content.js`)
  - Wrong code triggers a shake animation, cute sad teary character, `"Oopsie! Wrong code, try again 🥺"`, and auto-reset.
- **Fireworks Reveal:** Smooth 1.5s full blackout → single hero heart rocket burst → ~8s multi-rocket finale with gravity, exponential air drag, trails, flickering sparks, crackle bursts, and soft full-page illumination.
- **Interactive Menu & Subpages:**
  - **A Special Message for You:** Opening wax-seal envelope with sliding cream/gold letter and typewriter animation (plus "Show full letter" button).
  - **Birthday Wishes:** Animated wish cards framed by glossy floating balloons and confetti.
  - **A Secret Gift for You:** Shaking SVG gift box that pops open with confetti bursts to reveal an image, video, audio note, voucher, or cute placeholder if no file is set yet.
- **Sound & Music:** Built-in Web Audio API soft music-box birthday melody and gentle firework/tap sound effects that start only after a user tap, with a persistent Mute/Unmute button. Supports an optional custom MP3 in `content.js`.
- **Performance & Accessibility:** `requestAnimationFrame` with clamped delta time, object-pooled particles with mobile caps, pauses when the tab is hidden, handles resize/rotation, and respects `prefers-reduced-motion`.
- **No Broken Images:** All illustrations and the favicon are drawn with inline SVG/CSS. Missing or empty gift files display a cute placeholder instead of errors.

## Project Structure

```text
├── index.html          # SPA markup, inline SVGs, header & views
├── styles.css          # Mobile-first theme, responsive layout (320px → desktop), animations
├── app.js              # Hash router, passcode logic, typewriter, wishes & gift interactions
├── fireworks.js        # Canvas physics fireworks engine + Web Audio synthesizer
├── content.js          # Single configuration file for all text, code, wishes, gift & music
└── assets/
    ├── favicon.svg     # Neurocen branded SVG favicon
    └── README.md       # Instructions for adding optional photos, videos, or MP3s
```

## Customize Everything in `content.js`

Open `content.js` in any text editor to personalize:

- `brand` & `recipientName` — tab title, logo name, and recipient display name
- `passcode.code` — 4-digit passcode string (default `"0701"`)
- `passcode.hint` — clue shown under the dialpad (set `""` to hide)
- `message.paragraphs` — letter paragraphs shown by the typewriter
- `wishes.cards` — add/edit/remove wish cards (`sparkle`, `heart`, `star`, `cake`, `flower`, `moon`)
- `gift.type` & `gift.file` — drop your media into `/assets` and set e.g. `"assets/gift-photo.jpg"` (or leave `""` for the cute placeholder)
- `gift.voucherCode` & `gift.linkUrl` — optional redeem code or link button
- `music.file` — optional custom MP3 path (leave `""` for the built-in music-box melody)

## Run Locally

Because it is pure static HTML/CSS/JS, you can open `index.html` directly or serve the folder with any static server:

```bash
# Example using Python (if installed)
python -m http.server 8080
```

Then open `http://localhost:8080/` (or `http://<your-pc-ip>:8080/` from a phone on the same Wi-Fi).

## Publish Free

- **GitHub Pages:** Repo **Settings → Pages** → Deploy from branch `main` / `/ (root)` → **Save**.
- **Netlify (Auto-update from GitHub):** Connect this GitHub repo in Netlify so every push automatically updates your live link.
- **Cloudflare Pages:** Connect this repo or upload the folder directly.

## QA Verification Summary

Tested in headless Google Chrome (via Chrome DevTools Protocol):
- **32 / 32 checks passed** (welcome screen, enter button, `0000` & `1234` wrong codes, rapid tapping stress test, `0701` tap & keyboard unlock, blackout + fireworks finale, all 3 subpages + Back navigation without replaying intro, mute toggle)
- **~61 FPS** (`61` frames in `1006ms`)
- **0 console errors**, **0 failed network requests**
- **0 horizontal overflow or header overlap** at `360x640`, `390x844`, `768x1024`, and `1440x900`
