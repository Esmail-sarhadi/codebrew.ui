import { defineConfig } from "astro/config";
import { fileURLToPath } from "node:url";

// publicDir points at the repository-level public/ folder so videos, thumbnails,
// stories, brand assets and the generated project copies are served from one place.
export default defineConfig({
  site: "https://codebrew-ui.vercel.app",
  publicDir: "../../public",
  outDir: "./dist",
  build: { format: "directory" },
  compressHTML: true,
  vite: {
    resolve: {
      alias: {
        "@data": fileURLToPath(new URL("../../data", import.meta.url)),
        "@player": fileURLToPath(new URL("../../packages/preview-player", import.meta.url)),
      },
    },
  },
});
