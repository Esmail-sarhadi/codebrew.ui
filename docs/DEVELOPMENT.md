# Development guide

Everything needed to work on this repository: what lives where, how to run things, and the
rules for changing content.

## Requirements

- Node.js 20 or newer (CI uses 22)
- Python 3.10+ with Playwright, only for the browser smoke test: `pip install playwright && playwright install chromium`
- HyperFrames CLI (`npx hyperframes`), only to re-render reels

## Day-to-day commands

| Command | What it does |
|---|---|
| `npm install` | installs the workspace dependencies (Astro) |
| `npm run dev` | copies `projects/*` into `public/preview/` and starts the Astro dev server |
| `npm run build` | same preparation, then a static build into `apps/gallery/dist` |
| `npm run verify` | runs both static suites (`scripts/verify-content.mjs`, `tests/verify-gallery.mjs`) |
| `node scripts/build-projects-data.mjs` | regenerates `data/projects.json` from the repository state |
| `npm --workspace apps/gallery run preview` | serves the built site locally |
| `python tests/e2e-smoke.py [url]` | browser smoke test against a served build |

## How the pieces fit

```
projects/<slug>/            source of truth for each UI (composition + scene + assets)
        │  scripts/prepare-public.mjs (copies, git-ignored)
        ▼
public/preview/<slug>/      served same-origin; the preview player loads it in an iframe
        ▼
apps/gallery                Astro: /projects/<slug>/ pages embed the preview player
```

- `data/projects.json` is **generated** by `scripts/build-projects-data.mjs`. It is committed,
  so the site can be built without running the generator first — but regenerate it whenever a
  project is added or its metadata changes.
- The preview player (`packages/preview-player/player.js`) does the three things the
  HyperFrames runtime would do when a composition plays in a browser: clip visibility over
  time, scene mounting, and audio sync. A composition is a paused GSAP timeline on a fixed
  1080×1920 canvas and never animates on its own.

## Adding a project

1. Create `projects/<slug>/` as a self-contained folder: `index.html` (the composition),
   `compositions/outro.html` (the shared logo end card), `assets/`, `vendor/gsap.min.js`.
2. Add its metadata to the `AUTHORED` table in `scripts/build-projects-data.mjs`
   (categories, tags, featured, description). Categories are the list in the same file.
3. Produce its public assets: `public/videos/<slug>.mp4` (the reel), `public/thumbnails/<slug>.jpg`,
   `public/covers/<slug>.jpg`, `public/screenshots/<slug>.jpg`.
4. `node scripts/build-projects-data.mjs && npm run verify`.

The site picks it up: homepage grid, category pages, its own project page, search.

## Editing a composition

- The composition is markup, styles and a **paused** GSAP timeline. Nothing animates until
  the HyperFrames runtime (for rendering) or the preview player (in the browser) drives it.
- GSAP's `seek()` suppresses events by default, so a direct seek does not fire `onUpdate`
  callbacks — the preview player seeks from 0 with events enabled to reproduce rendered
  frames exactly. Keep that behaviour if you touch the player.
- The logo end card is a scene file (`compositions/outro.html`) mounted at 13.2 s for 1.8 s.
  It is one file, shared by all 22 reels — change it there, not per reel.
- To re-render a reel after editing:

  ```bash
  cd projects/<slug>
  npx hyperframes render --output renders/final.mp4
  ffmpeg -i renders/final.mp4 -vf scale=720:-2 ... ../../public/videos/<slug>.mp4
  ```

  The 1080p master stays outside the repository; only the 720p preview is committed.

## Content pipeline (Instagram)

- Covers and stories are generated from the reel renders with local Playwright scripts
  (`make-covers-v2.py`, `make-stories-v2.py`) — not committed here; the outputs live in
  `public/covers/`, `public/thumbnails/` and `public/stories/`.
- Captions and hashtags: `captions/captions.json`, `captions/txt/*.txt`.
- The design language: a saturated colour field from the project's accents, a series badge
  with the logo, a two-line title, one keyword line, and the real UI preview. Essential
  content stays inside the central 1080×1350 band so the profile-grid 4:5 crop keeps it.

## Rules

- Never push to `main` without a diff review and passing tests; work on a phase branch and
  merge after the suites pass (CI mirrors them).
- `public/preview/` is generated — never commit it.
- No secrets in the repository; there is nothing to configure locally, and no tokens exist.
- The legacy `index.html` at the repository root is the currently published GitHub Pages
  site. Do not delete it until the Astro gallery is deployed (Vercel takes over in phase 4).
