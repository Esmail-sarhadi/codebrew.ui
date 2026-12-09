# codebrew.ui

**UI animations, built in code.** 22 real UI projects — each one an HTML/CSS/GSAP composition that runs live in the
browser, with its source code, a screenshot, and the reel that introduced it.

- **Gallery (Astro):** `apps/gallery` — the product.
- **Projects:** `projects/<slug>/` — the 22 real implementations. Not regenerated, not mocked.
- **Instagram:** [@codebrew.ui](https://instagram.com/codebrew.ui)

## Structure

```
codebrew.ui/
├── apps/gallery/            Astro app: homepage, category pages, project pages, stories page
├── projects/                the 22 UI projects (source of truth)
│   └── <slug>/
│       ├── index.html           composition: markup + styles + paused GSAP timeline
│       ├── compositions/        shared logo end-card scene
│       ├── assets/              fonts + audio used by the composition
│       └── vendor/gsap.min.js
├── packages/preview-player/ player.js — runs a composition live (clip visibility, scene mount, audio sync)
├── data/projects.json       generated project metadata (categories, tags, technologies, source files)
├── public/                  videos/, thumbnails/, covers/, screenshots/, stories/, brand/
├── scripts/                 data generator, public preparation, content verification
├── tests/                   gallery verification + browser smoke test
├── docs/AUDIT.md            phase-1 audit report
├── captions/                22 captions + 22 hashtag sets
├── public/logo-motion/      the shared logo end card (scene, stand-alone player, render)
├── index.html               legacy static gallery (kept until the Astro gallery is deployed)
├── LICENSE                  All Rights Reserved
└── package.json             workspaces: apps/gallery, packages/*
```

## Run the gallery

```bash
npm install
npm run dev      # copies projects/ into public/preview/, then starts Astro
npm run build    # static build into apps/gallery/dist
npm run verify   # content checks + gallery checks
```

`scripts/prepare-public.mjs` copies `projects/*` into `public/preview/*` (git-ignored). The preview player loads
`/preview/<slug>/index.html` in a same-origin iframe, so the project pages at `/projects/<slug>/` and the composition
files at `/preview/<slug>/` never collide.

## The project page

Each project page has exactly three things:

1. **Live preview** — the same composition the reel video is rendered from, running in the browser: title, brand pill,
   the animation and the logo end card, on the same timeline. The player supplies the three things the HyperFrames
   runtime normally does: clip visibility over time, scene mounting, and audio sync (sound is off until you enable it).
2. **Screenshot** — a still frame of the same timeline.
3. **Source code** — HTML, CSS and JavaScript tabs, syntax-highlighted, with Copy code.

## The 22 projects

| # | Project | Series | Category |
|---|---------|--------|----------|
| 01 | [Admin Dashboard](projects/admin-dashboard) | V1 | Dashboard |
| 02 | [Lamp Toggle Login Form](projects/lamp-login) | V1 | Authentication UI |
| 03 | [OTP Verification](projects/otp-verification) | V1 | Authentication UI |
| 04 | [Dynamic Island](projects/dynamic-island) | Pro | Mobile UI |
| 05 | [Liquid Glass Control Center](projects/liquid-glass) | Pro | Mobile UI |
| 06 | [AI Chat Interface](projects/ai-chat) | Pro | Web UI |
| 07 | [Dark Mode Toggle](projects/dark-mode-toggle) | Pro | Components |
| 08 | [Bento Grid Portfolio](projects/bento-grid) | Pro | Web UI |
| 09 | [Crypto Wallet UI](projects/crypto-wallet) | Pro | Mobile UI |
| 10 | [Smart Home Dashboard](projects/smart-home) | Pro | Dashboard |
| 11 | [Swipe Cards UI](projects/swipe-cards) | Pro | Mobile UI |
| 12 | [3D Weather App UI](projects/weather-app) | Pro | Mobile UI |
| 13 | [Code Wrapped 2026](projects/wrapped-story) | Pro | Mobile UI |
| 14 | [Credit Card Checkout](projects/card-checkout) | 3D | E-commerce UI |
| 15 | [Code to UI, Live](projects/code-to-ui) | 3D | Web UI |
| 16 | [Exploding Dashboard](projects/exploding-dashboard) | 3D | Dashboard |
| 17 | [Flip Card Login Form](projects/flip-login) | 3D | Authentication UI |
| 18 | [Glass Music Player](projects/glass-player) | 3D | Mobile UI |
| 19 | [Landing Page 3D Scroll](projects/landing-scroll) | 3D | Landing Page |
| 20 | [Notification Stack](projects/notification-stack) | 3D | Mobile UI |
| 21 | [3D Phone App Scroll](projects/phone-scroll) | 3D | E-commerce UI |
| 22 | [Pricing Carousel](projects/pricing-carousel) | 3D | Landing Page |

## Working on a composition

A composition is a paused GSAP timeline on a fixed 1080×1920 canvas. It does not animate on its own: the HyperFrames
runtime (for rendering) or the preview player (in the browser) drives it. To render the reel:

```bash
cd projects/<slug>
npx hyperframes render --output renders/final.mp4
```

## Adding a project

1. Put the composition in `projects/<slug>/` (self-contained: `index.html`, `compositions/`, `assets/`, `vendor/`).
2. Add its metadata to the `AUTHORED` table in `scripts/build-projects-data.mjs`.
3. Run `npm run data`, then `npm run verify`.

Categories are a list in the same script; adding one there makes it appear in the navigation, the homepage and the
category pages.

## Logo motion

`public/logo-motion/` holds the shared end card: the scene file the reels mount at 13.2 s, a stand-alone
player (`/logo-motion/standalone.html`, served by the gallery) and the rendered clip.

## License

All Rights Reserved © 2026 codebrew.ui. See [LICENSE](LICENSE).
