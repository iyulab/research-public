// Open every page of a running copy of the site at a narrow width and fail when a page scrolls
// sideways or when a registration number, a date or a number in a
// table cell wraps in the middle.
//   node scripts/check-narrow.mjs                                 # the public site, 360px
//   node scripts/check-narrow.mjs http://127.0.0.1:8787 320       # a local copy, 320px
// Uses the Chrome installed on the machine (no browser download).
import { chromium } from "playwright-core";

const SITE = "https://research.iyulab.com";
const base = (process.argv[2] ?? SITE).replace(/\/$/, "");
const width = Number(process.argv[3] ?? 360);

const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, base));
if (pages.length === 0) {
  console.error(`FAIL no pages in ${base}/sitemap.xml`);
  process.exit(1);
}

const browser = await chromium.launch({ channel: "chrome" });
let failed = 0;
const queue = [...pages];
const visit = async (page, url) => {
  await page.goto(url, { waitUntil: "networkidle" });
  const found = await page.evaluate(() => {
    const out = [];
    const vw = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > vw) {
      const wide = [...document.querySelectorAll("body *")]
        .filter((el) => el.getBoundingClientRect().right > vw + 1)
        .slice(0, 3)
        .map((el) => el.tagName.toLowerCase() + (el.className ? "." + String(el.className).split(" ")[0] : ""));
      out.push(`scrolls sideways (${document.documentElement.scrollWidth}px): ${wide.join(", ")}`);
    }
    // Tokens a reader copies as a whole: patent and application numbers, dates.
    const token = /\b\d{2}-\d{7}\b|\b\d{13}\b|\b\d{4}-\d{2}-\d{2}\b/g;
    const cell = /\d[\d,.]*\d/g;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (const m of [...node.data.matchAll(token), ...(node.parentElement.closest("td") ? node.data.matchAll(cell) : [])]) {
        const range = document.createRange();
        range.setStart(node, m.index);
        range.setEnd(node, m.index + m[0].length);
        const tops = new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top)));
        if (tops.size > 1) out.push(`«${m[0]}» wraps across lines`);
      }
    }
    return out;
  });
  for (const f of found) console.log(`FAIL ${url} ${f}`);
  if (found.length) failed++;
};
await Promise.all(Array.from({ length: 4 }, async () => {
  const page = await browser.newPage({ viewport: { width, height: 800 }, deviceScaleFactor: 1 });
  for (let url = queue.shift(); url; url = queue.shift()) await visit(page, url);
}));
await browser.close();
console.log(`pages ${pages.length} · width ${width}px · failing ${failed}`);
if (failed) process.exit(1);
console.log("OK");
