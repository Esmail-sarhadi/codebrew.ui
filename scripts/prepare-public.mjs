#!/usr/bin/env node
// Copies the real project compositions into public/preview/ so they can be served
// same-origin by the gallery and the preview player.
// public/preview/ is generated and git-ignored; projects/ stays the source of truth.
// NOTE: the URL space must differ from the project pages (/projects/<slug>/), otherwise
// Astro skips the page because a public file already owns that path.
import { cpSync, rmSync, mkdirSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const src = join(root, "projects");
const dst = join(root, "public", "preview");

rmSync(dst, { recursive: true, force: true });
mkdirSync(dst, { recursive: true });

let n = 0;
for (const slug of readdirSync(src)) {
  const from = join(src, slug);
  if (!statSync(from).isDirectory()) continue;
  cpSync(from, join(dst, slug), { recursive: true });
  n++;
}
console.log(`prepare-public: ${n} projects copied to public/preview`);
if (!existsSync(join(dst, "lamp-login", "index.html"))) {
  console.error("prepare-public: lamp-login/index.html missing after copy");
  process.exit(1);
}
