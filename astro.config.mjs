// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://research.iyulab.com",
  trailingSlash: "ignore",
  build: { format: "directory" },
  i18n: {
    defaultLocale: "ko",
    locales: ["ko", "en"],
    routing: { prefixDefaultLocale: false },
  },
  markdown: { smartypants: false },
});
