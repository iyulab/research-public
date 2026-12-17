// @ts-check
import { defineConfig } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import { existsSync, renameSync, rmdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { diagrams } from "./src/lib/diagrams.mjs";
import { keepTokensPlugin } from "./src/lib/tokens.mjs";

// The host answers a missing address with the nearest `404.html` up the tree. Only the root
// 404 is written as a file by default, so the per-language one is moved to `<lang>/404.html`
// to let a missing English address get the English page.
const localized404 = {
  name: "localized-404",
  hooks: {
    /** @param {{ dir: URL }} o */
    "astro:build:done": ({ dir }) => {
      const from = fileURLToPath(new URL("en/404/index.html", dir));
      if (!existsSync(from)) return;
      renameSync(from, fileURLToPath(new URL("en/404.html", dir)));
      rmdirSync(fileURLToPath(new URL("en/404/", dir)));
    },
  },
};

export default defineConfig({
  site: "https://research.iyulab.com",
  trailingSlash: "ignore",
  build: { format: "directory" },
  // The only SVG sources are the cover illustrations this repository generates
  // (scripts/covers.py), so rasterizing them for link previews is safe.
  image: { dangerouslyProcessSVG: true },
  // Ship every script as a file so the Content-Security-Policy in public/_headers can allow
  // scripts from this origin only, with no inline exception.
  vite: { build: { assetsInlineLimit: 0 } },
  i18n: {
    defaultLocale: "ko",
    locales: ["ko", "en"],
    routing: { prefixDefaultLocale: false },
  },
  markdown: { processor: satteri({ features: { smartPunctuation: false }, mdastPlugins: [diagrams], hastPlugins: [keepTokensPlugin] }) },
  integrations: [localized404],
});
