# Deployment (Vercel)

The gallery is a static Astro build — no server, no environment variables, no custom domain
required. Vercel is the intended host; the GitHub Pages site at
`https://esmail-sarhadi.github.io/codebrew.ui/` (the legacy `index.html` gallery) stays up
until Vercel is live, then can be retired.

## One-time setup (done by hand, in the Vercel dashboard)

1. Sign in to [vercel.com](https://vercel.com) with GitHub and allow repository access for
   `Esmail-sarhadi/codebrew.ui`.
2. **Add New → Project** → import `codebrew.ui`.
3. Configure the project (Vercel also reads `vercel.json` from the repository root):
   - **Framework Preset:** Other
   - **Root Directory:** `.` (the repository root — `vercel.json` drives everything)
   - **Build Command:** `npm run build` (from `vercel.json`)
   - **Output Directory:** `apps/gallery/dist` (from `vercel.json`)
   - **Install Command:** `npm install`
4. Deploy. The first deployment produces a `*.vercel.app` URL; every push to `main` afterwards
   triggers a production deployment, and every pull request gets a preview deployment.

## What `vercel.json` configures

| Setting | Value | Why |
|---|---|---|
| `buildCommand` | `npm run build` | runs `scripts/prepare-public.mjs` (copies `projects/*` into `public/preview/`) and then the Astro build |
| `outputDirectory` | `apps/gallery/dist` | Astro's static output |
| `installCommand` | `npm install` | installs the workspace (Astro) |
| `cleanUrls` | `true` | `/projects/lamp-login` instead of `/projects/lamp-login/index.html` |
| `trailingSlash` | `false` | one canonical URL per page |
| `headers` | immutable caching for `jpg/png/mp4/woff2`, `nosniff`, `Referrer-Policy`, `X-Frame-Options` | media is content-hashed by filename; a small hardening pass |

## Project URLs after deployment

- Homepage: `https://<project>.vercel.app/`
- Project page: `https://<project>.vercel.app/projects/<slug>/`
- Live composition (loaded by the preview player): `https://<project>.vercel.app/preview/<slug>/index.html`
- Category: `https://<project>.vercel.app/categories/<category>/`
- Stories: `https://<project>.vercel.app/stories/`

## After the first successful deployment

1. Point the Instagram bio link at the Vercel URL.
2. Retire GitHub Pages for this repository (Settings → Pages → None) so only one host exists.
3. Remove the legacy root `index.html` gallery in a follow-up commit (it is kept only while
   GitHub Pages is live).

## Notes and limits

- The build needs no secrets and makes no network calls at runtime.
- The 720p preview videos are committed (~24 MB total); the 1080p masters stay outside Git.
- GitHub Pages continues to publish the legacy gallery from `main` until it is retired, so
  do not delete the legacy assets it references (`public/brand/`, `public/covers/`,
  `public/thumbnails/`, `public/stories/`, `public/videos/`, `captions/`, `docs/`,
  `logo-motion/`).
