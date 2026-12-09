#!/usr/bin/env node
// Builds data/projects.json from the real repository state.
// Every field is either authored (category, tags, featured, description) or derived from the
// actual files (source files, detected technologies, chrome selectors). Nothing is invented.
//
// Usage: node scripts/build-projects-data.mjs [repoRoot]
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.argv[2] ? join(process.cwd(), process.argv[2]) : dirname(dirname(fileURLToPath(import.meta.url)));
const REPO_URL = "https://github.com/Esmail-sarhadi/codebrew.ui";

// Authored editorial data. Categories are extensible: add a category here and it appears everywhere.
const CATEGORIES = [
  "Web UI", "Mobile UI", "Dashboard", "Admin Panel", "Landing Page",
  "Authentication UI", "E-commerce UI", "Components", "Forms",
  "Charts and Data Visualization", "Animation and Interaction",
];

const AUTHORED = {
  "admin-dashboard": { categories: ["Dashboard", "Admin Panel"], tags: ["dashboard", "charts", "count-up", "sidebar"], featured: true,
    description: "An admin panel that assembles itself: the sidebar slides in, four stat cards count up to their values, the revenue line draws itself, the donut fills and the weekly orders bars grow." },
  "lamp-login": { categories: ["Authentication UI", "Forms"], tags: ["login", "lamp", "light", "gsap"], featured: true,
    description: "A login form that only exists when the lamp is on. Pull the cord, the room fills with warm light, the card appears inside the glow, the credentials are typed in and the button turns green. The light flickers off and on once more at the end." },
  "otp-verification": { categories: ["Authentication UI", "Forms"], tags: ["otp", "verification", "input", "confetti"], featured: false,
    description: "A one-time-code screen: an envelope card opens, six code boxes fill one by one with a blinking caret, the Verify button is pressed and a green check with confetti confirms it." },
  "dynamic-island": { categories: ["Mobile UI", "Animation and Interaction"], tags: ["ios", "pill", "spring", "morph"], featured: true,
    description: "The iPhone Dynamic Island rebuilt for the web. One pill morphs into a call, a music player, a ride and Face ID, each with spring physics and its own layout." },
  "liquid-glass": { categories: ["Mobile UI", "Components"], tags: ["glass", "ios26", "refraction", "sliders"], featured: false,
    description: "An iOS 26 style control centre in pure CSS: frosted tiles, refraction, live sliders and a magnifying lens that glides across the panel." },
  "ai-chat": { categories: ["Web UI", "Animation and Interaction"], tags: ["chat", "streaming", "ai", "typing"], featured: true,
    description: "A ChatGPT-style interface: the prompt types itself, the reply streams word by word, an image card generates with a progress bar, and the copy button confirms." },
  "dark-mode-toggle": { categories: ["Components", "Animation and Interaction"], tags: ["theme", "toggle", "clip-path", "sun-moon"], featured: true,
    description: "A theme switch where the sun turns into the moon, stars come out and the whole page flips with a circular clip-path reveal." },
  "bento-grid": { categories: ["Web UI", "Landing Page"], tags: ["bento", "portfolio", "grid", "hover"], featured: false,
    description: "A bento portfolio grid: tiles fly in and lock into place, lift on hover, and one project tile opens into a full case study." },
  "crypto-wallet": { categories: ["Mobile UI", "Dashboard"], tags: ["wallet", "web3", "chart", "send"], featured: false,
    description: "A crypto wallet screen: the balance counts up, the price chart draws, a token row highlights and a hold-to-confirm send flow lands on a success state." },
  "smart-home": { categories: ["Dashboard", "Mobile UI"], tags: ["iot", "lights", "thermostat", "3d-room"], featured: false,
    description: "A smart home panel with an isometric room: lights toggle, blinds slide, the thermostat dial turns and every control answers with a spring." },
  "swipe-cards": { categories: ["Mobile UI", "Animation and Interaction"], tags: ["swipe", "drag", "physics", "match"], featured: false,
    description: "Tinder-style cards with real drag physics: tilt, release, stamps, a super-like and a match screen with floating hearts." },
  "weather-app": { categories: ["Mobile UI", "Dashboard"], tags: ["weather", "forecast", "3d", "moon"], featured: false,
    description: "A weather app with depth: the hourly strip tilts in perspective, the moon and clouds drift, and the week forecast slides in row by row." },
  "wrapped-story": { categories: ["Mobile UI", "Animation and Interaction"], tags: ["story", "wrapped", "stats", "confetti"], featured: false,
    description: "A Spotify-Wrapped style story for developers: a top 1% badge, confetti, streak stats and a share card in one vertical story." },
  "card-checkout": { categories: ["E-commerce UI", "Forms"], tags: ["checkout", "credit-card", "flip", "payment"], featured: true,
    description: "A credit card that flips as you type: the number formats itself, the name signs on the card, the CVV turns it over and the payment lands on a success check." },
  "code-to-ui": { categories: ["Web UI", "Animation and Interaction"], tags: ["live-coding", "typing", "preview", "profile"], featured: false,
    description: "HTML types itself into a code window while the profile card renders live underneath it, line by line." },
  "exploding-dashboard": { categories: ["Dashboard", "Charts and Data Visualization"], tags: ["dashboard", "3d", "layers", "charts"], featured: true,
    description: "A dashboard that bursts into floating 3D layers over a grid, then reassembles while the stat cards count up and the chart draws." },
  "flip-login": { categories: ["Authentication UI", "Forms"], tags: ["login", "flip", "3d", "card"], featured: false,
    description: "A login card that flips in 3D between sign-in and sign-up, gets filled in and lands on a welcome state." },
  "glass-player": { categories: ["Mobile UI", "Components"], tags: ["music", "player", "glass", "equalizer"], featured: false,
    description: "A frosted glass music player: the vinyl spins, the progress bar fills, the equalizer dances and the track changes with a crossfade." },
  "landing-scroll": { categories: ["Landing Page", "Web UI"], tags: ["landing", "scroll", "parallax", "3d"], featured: false,
    description: "A landing page that scrolls in 3D: the hero tilts, sections slide in with parallax and the call to action lands with a pop." },
  "notification-stack": { categories: ["Mobile UI", "Components"], tags: ["notifications", "stack", "lock-screen", "swipe"], featured: false,
    description: "Notifications that stack like cards in 3D, fan out on drag and clear with a swipe, while the lock screen clock stays sharp." },
  "phone-scroll": { categories: ["E-commerce UI", "Mobile UI"], tags: ["phone", "shop", "scroll", "3d"], featured: false,
    description: "A phone tilts in 3D while a shop app scrolls inside it: product cards slide by, a sneaker rotates and the cart updates." },
  "pricing-carousel": { categories: ["Landing Page", "E-commerce UI"], tags: ["pricing", "carousel", "3d", "plans"], featured: false,
    description: "Pricing cards rotate in a 3D carousel, the Pro card comes forward and the subscribe button lands on a success state." },
};

const TITLE = {
  "admin-dashboard": "Admin Dashboard", "lamp-login": "Lamp Toggle Login Form", "otp-verification": "OTP Verification",
  "dynamic-island": "Dynamic Island", "liquid-glass": "Liquid Glass Control Center", "ai-chat": "AI Chat Interface",
  "dark-mode-toggle": "Dark Mode Toggle", "bento-grid": "Bento Grid Portfolio", "crypto-wallet": "Crypto Wallet UI",
  "smart-home": "Smart Home Dashboard", "swipe-cards": "Swipe Cards UI", "weather-app": "3D Weather App UI",
  "wrapped-story": "Code Wrapped 2026", "card-checkout": "Credit Card Checkout", "code-to-ui": "Code to UI, Live",
  "exploding-dashboard": "Exploding Dashboard", "flip-login": "Flip Card Login Form", "glass-player": "Glass Music Player",
  "landing-scroll": "Landing Page 3D Scroll", "notification-stack": "Notification Stack", "phone-scroll": "3D Phone App Scroll",
  "pricing-carousel": "Pricing Carousel",
};

const SERIES = { "admin-dashboard": "V1", "lamp-login": "V1", "otp-verification": "V1" };

// Technology detection: only report what the source actually uses.
function detectTech(html) {
  const t = ["HTML", "CSS"];
  if (/gsap/i.test(html)) t.push("GSAP 3.15");
  if (/<svg[\s>]/i.test(html)) t.push("inline SVG");
  if (/perspective\s*:/.test(html)) t.push("CSS 3D transforms");
  if (/backdrop-filter/.test(html)) t.push("backdrop-filter");
  if (/clip-path/.test(html)) t.push("clip-path");
  if (/mask-image|-webkit-mask/.test(html)) t.push("CSS masks");
  if (/linear-gradient|radial-gradient/.test(html)) t.push("CSS gradients");
  if (/<audio/.test(html)) t.push("Web Audio (SFX + music)");
  return t;
}

// Chrome = the reel's title/brand/outro layers. The live preview hides these so the UI itself is what plays.
function detectChrome(html) {
  const ids = [...html.matchAll(/<div id="([a-z0-9-]+)"[^>]*class="clip"/gi)].map((m) => m[1]);
  const extra = [...html.matchAll(/id="(ob-outro)"/g)].map((m) => m[1]);
  return [...new Set([...ids, ...extra])].filter((id) => /^(titleclip|textclip|endclip|ctaclip|ob-outro)$/.test(id));
}

function sourceFiles(dir, slug) {
  const files = [
    { path: `projects/${slug}/index.html`, label: "index.html", language: "html", role: "composition (markup + styles + timeline)" },
    { path: `projects/${slug}/compositions/outro.html`, label: "compositions/outro.html", language: "html", role: "logo end-card scene" },
    { path: `projects/${slug}/vendor/gsap.min.js`, label: "vendor/gsap.min.js", language: "javascript", role: "GSAP runtime (vendored)" },
  ];
  return files.filter((f) => existsSync(join(root, f.path)));
}

const slugs = readdirSync(join(root, "projects")).filter((d) => statSync(join(root, "projects", d)).isDirectory()).sort();
const projects = [];
const problems = [];

for (const slug of slugs) {
  const a = AUTHORED[slug];
  if (!a) { problems.push(`${slug}: no authored metadata`); continue; }
  const dir = join(root, "projects", slug);
  const html = readFileSync(join(dir, "index.html"), "utf8");
  const chrome = detectChrome(html);
  if (chrome.length === 0) problems.push(`${slug}: no chrome selectors detected`);
  for (const c of a.categories) if (!CATEGORIES.includes(c)) problems.push(`${slug}: unknown category ${c}`);
  const tech = detectTech(html);
  projects.push({
    id: slug,
    slug,
    title: TITLE[slug] || slug,
    description: a.description,
    category: a.categories[0],
    categories: a.categories,
    tags: a.tags,
    technologies: tech,
    series: SERIES[slug] || (/^(dynamic-island|liquid-glass|ai-chat|dark-mode-toggle|bento-grid|crypto-wallet|smart-home|swipe-cards|weather-app|wrapped-story)$/.test(slug) ? "Pro" : "3D"),
    featured: a.featured,
    createdAt: "2026-12-08",
    thumbnail: `thumbnails/${slug}.jpg`,
    cover: `covers/${slug}.jpg`,
    screenshot: `screenshots/${slug}.jpg`,
    video: `videos/${slug}.mp4`,
    preview: { url: `preview/${slug}/index.html`, chrome },
    sourceFiles: sourceFiles(dir, slug),
    githubUrl: `${REPO_URL}/tree/main/projects/${slug}`,
    install: {
      open: `Serve the repo over HTTP and open /preview/${slug}/index.html — the composition is a paused GSAP timeline (scripts/prepare-public.mjs copies projects/ there).`,
      play: "Object.values(window.__timelines)[0].play()",
      embed: `<iframe src="/preview/${slug}/index.html" width="1080" height="1920"></iframe>`,
      render: `cd projects/${slug} && npx hyperframes render --output renders/final.mp4`,
    },
  });
}

// related projects: same primary category, then same secondary category, then shared tags
for (const p of projects) {
  p.related = projects
    .filter((o) => o.slug !== p.slug)
    .map((o) => {
      let score = 0;
      if (o.category === p.category) score += 3;
      for (const c of o.categories) if (p.categories.includes(c)) score += 1;
      for (const t of o.tags) if (p.tags.includes(t)) score += 2;
      return { slug: o.slug, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((r) => r.slug);
}

const data = { generatedAt: "2026-12-08", repo: REPO_URL, categories: CATEGORIES, projects };
mkdirSync(join(root, "data"), { recursive: true });
writeFileSync(join(root, "data", "projects.json"), JSON.stringify(data, null, 2) + "\n");

console.log(`projects: ${projects.length}  categories: ${CATEGORIES.length}  featured: ${projects.filter((p) => p.featured).length}`);
console.log(`source files listed: ${projects.reduce((n, p) => n + p.sourceFiles.length, 0)}  chrome selectors: ${[...new Set(projects.flatMap((p) => p.preview.chrome))].join(", ")}`);
if (problems.length) { console.error("PROBLEMS:\n- " + problems.join("\n- ")); process.exit(1); }
console.log("data/projects.json written");
