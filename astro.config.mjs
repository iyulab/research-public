// @ts-check
import { defineConfig } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import { diagrams } from "./src/lib/diagrams.mjs";

export default defineConfig({
  site: "https://research.iyulab.com",
  trailingSlash: "ignore",
  build: { format: "directory" },
  i18n: {
    defaultLocale: "ko",
    locales: ["ko", "en"],
    routing: { prefixDefaultLocale: false },
  },
  markdown: { processor: satteri({ features: { smartPunctuation: false }, mdastPlugins: [diagrams] }) },
});
