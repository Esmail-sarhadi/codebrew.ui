#!/usr/bin/env node
// Gallery verification: data integrity, app structure and (if present) the built output.
// Usage: node tests/verify-gallery.mjs [repoRoot]
// Exits non-zero on failure. No dependencies.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.argv[2] ? join(process.cwd(), process.argv[2]) : dirname(dirname(fileURLToPath(import.meta.url)));
const failures = [];
let total = 0;
const check = (name, ok, detail = "") => {
  total++;
  if (!ok) failures.push(`${name}${detail ? " — " + detail : ""}`);
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};

const data = JSON.parse(readFileSync(join(root, "data", "projects.json"), "utf8"));
const projects = data.projects;
const slugs = projects.map((p) => p.slug);

// --- data integrity -------------------------------------------------------------------
check("22 projects", projects.length === 22, String(projects.length));
check("slugs are unique", new Set(slugs).size === slugs.length);
check("categories list is non-empty", data.categories.length > 0);

const required = ["id", "slug", "title", "description", "category", "categories", "tags", "technologies", "series",
  "featured", "createdAt", "thumbnail", "cover", "screenshot", "video", "preview", "sourceFiles", "githubUrl", "install", "related"];
const missingFields = projects.flatMap((p) => required.filter((f) => p[f] === undefined).map((f) => `${p.slug}.${f}`));
check("every project has all required fields", missingFields.length === 0, missingFields.join(", "));

const badCats = projects.flatMap((p) => p.categories.filter((c) => !data.categories.includes(c)).map((c) => `${p.slug}:${c}`));
check("project categories exist in the category list", badCats.length === 0, badCats.join(", "));

const badRelated = projects.flatMap((p) => p.related.filter((r) => !slugs.includes(r) || r === p.slug).map((r) => `${p.slug}->${r}`));
check("related projects resolve to real projects", badRelated.length === 0, badRelated.join(", "));

const missingFiles = projects.flatMap((p) => {
  const files = [p.thumbnail, p.cover, p.screenshot, p.video, ...p.sourceFiles.map((f) => f.path)];
  return files.filter((f) => !existsSync(join(root, "public", f)) && !existsSync(join(root, f))).map((f) => `${p.slug}:${f}`);
});
check("every referenced asset exists", missingFiles.length === 0, missingFiles.slice(0, 6).join(", "));

const badPreview = projects.filter((p) => !p.preview.url.startsWith("preview/") || !p.preview.url.endsWith("/index.html"));
check("preview urls live under /preview/ (no collision with project pages)", badPreview.length === 0, badPreview.map((p) => p.slug).join(", "));

check("every project has a source file list", projects.every((p) => p.sourceFiles.length >= 2));
check("every project has a description of reasonable length", projects.every((p) => p.description.length >= 60 && p.description.length <= 400));

// --- app structure --------------------------------------------------------------------
const app = join(root, "apps", "gallery");
for (const f of ["package.json", "astro.config.mjs", "src/layouts/Base.astro", "src/pages/index.astro",
  "src/pages/projects/[slug].astro", "src/pages/categories/index.astro", "src/pages/categories/[category].astro",
  "src/pages/stories.astro", "src/components/ProjectCard.astro", "src/components/PreviewPlayer.astro",
  "src/components/CodeTabs.astro", "src/styles/tokens.css"]) {
  check(`app file ${f}`, existsSync(join(app, f)));
}
check("preview player package", existsSync(join(root, "packages", "preview-player", "player.js")));
check("prepare-public script", existsSync(join(root, "scripts", "prepare-public.mjs")));
check("data generator script", existsSync(join(root, "scripts", "build-projects-data.mjs")));

const cfg = readFileSync(join(app, "astro.config.mjs"), "utf8");
check("astro publicDir points at the repo public folder", /publicDir:\s*"\.\.\/\.\.\/public"/.test(cfg));

// --- built output (only if it exists) --------------------------------------------------
const dist = join(app, "dist");
if (existsSync(dist)) {
  const count = (d, ext) => (existsSync(join(dist, d)) ? readdirSync(join(dist, d)).filter((f) => f.endsWith(ext)).length : 0);
  check("dist: 22 project pages", readdirSync(join(dist, "projects")).filter((d) => statSync(join(dist, "projects", d)).isDirectory()).length === 22);
  check("dist: 22 preview compositions", readdirSync(join(dist, "preview")).filter((d) => statSync(join(dist, "preview", d)).isDirectory()).length === 22);
  check("dist: 22 covers", count("covers", ".jpg") === 22);
  check("dist: 22 thumbnails", count("thumbnails", ".jpg") === 22);
  check("dist: 50 stories", count("stories", ".jpg") === 50);
  check("dist: 22 videos", count("videos", ".mp4") === 22);
  const page = readFileSync(join(dist, "projects", "lamp-login", "index.html"), "utf8");
  check("project page has the live preview", /data-preview/.test(page));
  check("project page has the code tabs", /data-tab="html"/.test(page) && /data-tab="css"/.test(page) && /data-tab="js"/.test(page));
  check("project page has the screenshot", /screenshots\/lamp-login\.jpg/.test(page));
  check("project page has no intro-video section", !/class="project__video"/.test(page));
  check("project page has no related-projects section", !/class="related"/.test(page));
} else {
  console.log("SKIP  dist checks (not built)");
}

console.log(`\n${total - failures.length}/${total} checks passed`);
if (failures.length) {
  console.error(`\nFAILURES (${failures.length}):\n- ` + failures.join("\n- "));
  process.exit(1);
}
