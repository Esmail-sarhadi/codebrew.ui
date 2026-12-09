#!/usr/bin/env node
// Content verification for the codebrew.ui repository.
// Usage: node scripts/verify-content.mjs [repoRoot]
// Exits non-zero if any check fails. Checks the on-disk state only (no browser needed).
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.argv[2] ? join(process.cwd(), process.argv[2]) : dirname(dirname(fileURLToPath(import.meta.url)));
const failures = [];
const checks = [];
const check = (name, ok, detail = "") => {
  checks.push({ name, ok, detail });
  if (!ok) failures.push(`${name}${detail ? " — " + detail : ""}`);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};

const REELS = [
  "admin-dashboard", "lamp-login", "otp-verification",
  "ai-chat", "bento-grid", "crypto-wallet", "dark-mode-toggle", "dynamic-island",
  "liquid-glass", "smart-home", "swipe-cards", "weather-app", "wrapped-story",
  "card-checkout", "code-to-ui", "exploding-dashboard", "flip-login", "glass-player",
  "landing-scroll", "notification-stack", "phone-scroll", "pricing-carousel",
];

// 1. every reel has its complete file set
for (const id of REELS) {
  const dir = join(root, "projects", id);
  const files = ["index.html", "compositions/outro.html", "vendor/gsap.min.js"];
  const missing = files.filter((f) => !existsSync(join(dir, f)));
  check(`project ${id}: core files`, missing.length === 0, missing.join(", "));
  const assets = existsSync(join(dir, "assets")) ? readdirSync(join(dir, "assets")) : [];
  const missingAssets = ["music.mp3", "whoosh.mp3", "pop.mp3", "click.mp3", "swipe.mp3", "success.mp3", "typing.mp3", "riser.mp3", "poppins-400.woff2", "poppins-600.woff2", "poppins-800.woff2"].filter((f) => !assets.includes(f));
  check(`project ${id}: self-contained assets`, missingAssets.length === 0, missingAssets.join(", "));
  check(`project ${id}: public assets`, ["videos", "screenshots", "covers", "thumbnails"].every((d) => existsSync(join(root, "public", d, `${id}.${d === "videos" ? "mp4" : "jpg"}`))));
}

// 2. no broken asset references in any composition
// NOTE: `compositions/outro.html` is a scene file that the HyperFrames runtime injects into
// the host document (reels/<id>/index.html), so its relative URLs resolve against the HOST
// directory — that is why its `./assets/...` font paths are checked from the reel root.
let broken = [];
for (const id of REELS) {
  const dir = join(root, "projects", id);
  for (const f of ["index.html", "compositions/outro.html"]) {
    const s = readFileSync(join(dir, f), "utf8");
    const base = f.endsWith("outro.html") ? dir : join(dir, f, "..");
    for (const m of s.matchAll(/(?:src|url\()\s*=?\s*["']?(\.\/[^"')\s]+)/g)) {
      const target = join(base, m[1].replace(/\\/g, "/"));
      if (!existsSync(target)) broken.push(`${id}/${f} -> ${m[1]}`);
    }
  }
}
check("no missing local asset references", broken.length === 0, broken.join("; "));

// 3. outro is mounted at 13.2s for 1.8s in every reel
let timing = [];
for (const id of REELS) {
  const s = readFileSync(join(root, "projects", id, "index.html"), "utf8");
  const m = s.match(/data-composition-src="compositions\/outro\.html" data-start="([\d.]+)" data-duration="([\d.]+)"/);
  if (!m || m[1] !== "13.2" || m[2] !== "1.8") timing.push(`${id}: start=${m ? m[1] : "?"} dur=${m ? m[2] : "?"}`);
}
check("logo outro mounted at 13.2s / 1.8s in all 22 reels", timing.length === 0, timing.join("; "));

// 4. no old-logo backups or leftover artifacts
const oldFiles = [];
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) { if (f !== ".git" && f !== "node_modules" && f !== "dist" && f !== "preview") walk(p); }
    else if (/\.old\.png$|logo-v2\.old/.test(f) || /(^|\/)(cache|\.hyperframes|renders)\//.test(relative(root, p).replace(/\\/g, "/") + "/")) oldFiles.push(relative(root, p));
  }
};
walk(root);
check("no old-logo backups / build artifacts", oldFiles.length === 0, oldFiles.slice(0, 5).join("; "));

// 5. the Pro reels carry their in-scene brand pill logo
for (const id of ["ai-chat", "bento-grid", "crypto-wallet", "dark-mode-toggle", "dynamic-island", "liquid-glass", "smart-home", "swipe-cards", "weather-app", "wrapped-story"]) {
  check(`project ${id}: assets/logo-v2.png present`, existsSync(join(root, "projects", id, "assets", "logo-v2.png")));
}

// 6. gallery + docs + license + logo-motion
check("gallery app homepage exists", existsSync(join(root, "apps", "gallery", "src", "pages", "index.astro")));
check("stories page in the gallery app", existsSync(join(root, "apps", "gallery", "src", "pages", "stories.astro")));
check("logo-motion standalone is self-contained", existsSync(join(root, "public", "logo-motion", "vendor", "gsap.min.js")) && existsSync(join(root, "public", "logo-motion", "assets", "poppins-400.woff2")));
check("LICENSE present", existsSync(join(root, "LICENSE")));
check("audit report present", existsSync(join(root, "docs", "AUDIT.md")));

// 7. README: no links to files that do not exist
const readme = readFileSync(join(root, "README.md"), "utf8");
const mdLinks = [...readme.matchAll(/\]\((?!https?:|#|mailto)([^)\s]+)/g)].map((m) => m[1]);
const missingMd = mdLinks.filter((l) => !existsSync(join(root, l)) && !existsSync(join(root, l.replace(/\/$/, ""))));
check("README relative links resolve", missingMd.length === 0, missingMd.join("; "));
check("README no longer claims the timeline plays in a plain browser", !/timeline plays/.test(readme));
check("README no longer links logo-motion/index.html", !/logo-motion\/index\.html/.test(readme));

// 8. covers and stories counts
check("22 covers", readdirSync(join(root, "public", "covers")).filter((f) => f.endsWith(".jpg")).length === 22);
check("22 gallery thumbnails", readdirSync(join(root, "public", "thumbnails")).filter((f) => f.endsWith(".jpg")).length === 22);
check("50 stories", readdirSync(join(root, "public", "stories")).filter((f) => f.endsWith(".jpg")).length === 50);

// 9. captions complete
const caps = JSON.parse(readFileSync(join(root, "captions", "captions.json"), "utf8"));
check("22 captions with >=13 hashtags", caps.length === 22 && caps.every((c) => c.hashtags.split(" ").length >= 13));

console.log(`\n${checks.filter((c) => c.ok).length}/${checks.length} checks passed`);
if (failures.length) {
  console.error(`\nFAILURES (${failures.length}):\n- ` + failures.join("\n- "));
  process.exit(1);
}
