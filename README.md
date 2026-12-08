# @codebrew.ui

**UI animations, built in code.** 22 vertical reels (1080×1920, 15 s each) of interface components animated with HTML, CSS and GSAP. Every reel ships with its full source, a cover image, a caption and a hashtag set.

> Comment **"CODE"** on any reel and the source lands in your DMs. Or just clone this repo.

![codebrew.ui](brand/logo.jpg)

## What's inside

```
codebrew.ui/
├── reels/                 22 reels, one folder each
│   └── <name>/
│       ├── index.html         the composition (HyperFrames timeline; needs the preview player to play — see logo-motion/standalone.html)
│       ├── compositions/      the shared logo outro scene
│       ├── assets/            fonts + sound effects used by the reel
│       ├── vendor/gsap.min.js
│       ├── preview.mp4        720p web preview (full-quality MP4 delivered separately)
│       ├── cover.jpg          Instagram cover / thumbnail (1080×1920)
│       └── screenshot.jpg     still frame of the component
├── index.html             gallery page (GitHub Pages)
├── logo-motion/           the shared logo end card (scene + stand-alone player + 1.8 s render)
├── covers/                all 22 covers in one place
├── docs/                  audit report and documentation
├── scripts/               content verification script
├── thumbs/                small gallery thumbnails of the covers
├── stories/               50 story images (1080×1920) with an empty slot for a link sticker
├── captions/              22 captions + 22 hashtag sets
└── brand/                 logo (SVG + PNG) and palette
```

## The 22 reels

| # | Reel | Series | What it does |
|---|------|--------|--------------|
| 01 | [Admin Dashboard](reels/admin-dashboard) | V1 | Sidebar slides in, stats count up, line chart draws, donut fills |
| 02 | [Lamp Toggle Login Form](reels/lamp-login) | V1 | Pull the cord, the room lights up and the login form appears in the glow |
| 03 | [OTP Verification](reels/otp-verification) | V1 | Six code boxes fill one by one, verify, confetti |
| 04 | [Dynamic Island](reels/dynamic-island) | Pro | One pill morphs into call, music, ride and Face ID with springs |
| 05 | [Liquid Glass Control Center](reels/liquid-glass) | Pro | iOS 26 refraction in pure CSS with a gliding lens |
| 06 | [AI Chat Interface](reels/ai-chat) | Pro | Prompt types, reply streams word by word, image generates live |
| 07 | [Dark Mode Toggle](reels/dark-mode-toggle) | Pro | Sun to moon, stars, circular clip-path reveal |
| 08 | [Bento Grid Portfolio](reels/bento-grid) | Pro | Tiles fly in, lock, lift on hover, open a case study |
| 09 | [Crypto Wallet UI](reels/crypto-wallet) | Pro | Price chart draws, token highlights, send confirms |
| 10 | [Smart Home Dashboard](reels/smart-home) | Pro | Lights, blinds and thermostat react with springs |
| 11 | [Swipe Cards UI](reels/swipe-cards) | Pro | Drag physics, tilt, stamps, match with hearts |
| 12 | [3D Weather App UI](reels/weather-app) | Pro | Hourly strip in perspective, drifting moon and clouds |
| 13 | [Code Wrapped 2026](reels/wrapped-story) | Pro | Spotify-Wrapped-style story for developers |
| 14 | [Credit Card Checkout](reels/card-checkout) | 3D | Card flips as you type, signs on, pays |
| 15 | [Code to UI, Live](reels/code-to-ui) | 3D | HTML types itself and the UI renders live |
| 16 | [Exploding Dashboard](reels/exploding-dashboard) | 3D | Panel bursts into 3D layers, reassembles |
| 17 | [Flip Card Login Form](reels/flip-login) | 3D | Card flips between sign-in and sign-up |
| 18 | [Glass Music Player](reels/glass-player) | 3D | Vinyl spins, equalizer dances, crossfade |
| 19 | [Landing Page 3D Scroll](reels/landing-scroll) | 3D | Hero tilts, parallax sections, CTA pops |
| 20 | [Notification Stack](reels/notification-stack) | 3D | Notifications stack, fan out, clear on swipe |
| 21 | [3D Phone App Scroll](reels/phone-scroll) | 3D | Phone tilts while a shop app scrolls inside |
| 22 | [Pricing Carousel](reels/pricing-carousel) | 3D | Cards rotate in 3D, Pro comes forward |

## Preview a reel

The gallery at the repo root (also served on GitHub Pages) lets you browse, watch and copy every caption.

Each composition is a real HTML/CSS/GSAP UI on a paused timeline that the HyperFrames runtime (or the upcoming preview player) drives. To play one directly, serve the repo over HTTP and run:
```js
Object.values(window.__timelines)[0].play()
```
For a frame-accurate render:

```bash
npx hyperframes render --output renders/final.mp4
```

Built with [HyperFrames](https://hyperframes.heygen.com): every frame is a seek on a paused GSAP timeline, so renders are deterministic.

## Logo motion

`logo-motion/` is the shared end card used by all reels (1.8 s inside the reels, mounted at 13.2 s): the tile rises, the coffee bean drops in, the comma draws itself, a light sweep passes, then `codebrew.ui` cascades in and holds still. Source: `logo-motion/standalone.html` (open it over HTTP).

## Brand

| Token | Value |
|-------|-------|
| Bean (top) | `#FFC44E → #F8A23A → #E36E1A` |
| Comma (bottom) | `#FF9A5C → #FA6A62 → #EE1670` |
| Tile | `#111C45 → #080C22` |
| Wordmark | `codebrew` white · `.ui` gradient |

Vector logo: `brand/logo-mark.svg`. Palette swatches: `brand/palette.png`.

## License

All Rights Reserved © 2026 codebrew.ui. The code is published for reference. Reuse in products requires written permission. The codebrew.ui name and logo stay with the owner.
