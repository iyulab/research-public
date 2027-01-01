// Press Listen on two pages of a running copy and follow what would be spoken. A stand-in for the
// browser's voices records the sentences, so the check is silent and the same on every machine.
//   node scripts/check-listen.mjs http://127.0.0.1:8787
// Uses the Chrome installed on the machine (no browser download).
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const base = (process.argv[2] ?? "https://research.iyulab.com").replace(/\/$/, "");
const standIn = (voices) => {
  const said = (window.__said = []);
  let cur = null;
  const synth = {
    get speaking() { return !!cur; }, pending: false, getVoices: () => voices, addEventListener() {},
    cancel() { const c = cur; cur = null; c?.onerror({ error: "canceled" }); },
    speak(u) { cur = u; said.push(u.text); window.__last = { voice: u.voice.name, rate: u.rate, lang: u.lang }; },
  };
  window.__next = () => { const c = cur; cur = null; c?.onend({}); };
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
};
const V = (name, lang, localService = true) => ({ name, lang, localService, voiceURI: name });
const voices = [V("Yuna", "ko-KR"), V("Minsu", "ko-KR"), V("Samantha", "en-US")];

const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
const paths = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1]);
const find = (re) => { const p = paths.find((x) => re.test(x)); assert.ok(p, `no page for ${re}`); return p; };

const browser = await chromium.launch({ channel: "chrome" });
const visit = async (path, list, width = 1280) => {
  const page = await browser.newPage({ viewport: { width, height: 800 } });
  await page.addInitScript(standIn, list);
  await page.goto(base + path, { waitUntil: "networkidle" });
  return page;
};
const said = (p) => p.evaluate(() => window.__said);
const grows = (p, n) => p.waitForFunction((k) => window.__said.length > k, n);

for (const [path, voice, resume] of [[find(/^\/research\/./), "Yuna", "이어 듣기"], [find(/^\/en\/technology\/./), "Samantha", "Resume"]]) {
  const p = await visit(path, voices);
  const title = (await p.locator("h1").innerText()).replace(/\s+/g, " ").slice(0, 6);
  await p.click("[data-listen]");
  assert.ok((await said(p))[0].startsWith(title), "starts at the title");
  assert.equal((await p.evaluate(() => window.__last)).voice, voice);
  assert.equal(await p.locator(".is-reading").evaluate((e) => e.tagName), "H1", "marks what is being read");

  await p.click(".listen-play");
  let n = (await said(p)).length;
  await p.waitForTimeout(150);
  assert.equal((await said(p)).length, n, "silent while paused");
  assert.equal(await p.locator(".listen-play").innerText(), resume);
  await p.click(".listen-play"); await grows(p, n);
  assert.equal((await said(p)).at(-1), (await said(p))[0], "resumes at the same sentence");

  n = (await said(p)).length;
  await p.click(".listen-next"); await grows(p, n);
  assert.equal(await p.locator(".is-reading").getAttribute("class"), "dek is-reading");
  n = (await said(p)).length;
  await p.locator(".listen-bar select").first().selectOption("1.5"); await grows(p, n);
  assert.equal((await p.evaluate(() => window.__last)).rate, 1.5);

  await p.evaluate(() => { for (let i = 0; i < 3000 && document.querySelector(".is-reading"); i++) window.__next(); });
  const all = await said(p);
  assert.equal(await p.locator(".is-reading").count(), 0, "reaches the end");
  assert.ok(all.length > 20, "reads the body");
  assert.ok(!all.some((s) => /BibTeX|↗|\bundefined\b/.test(s)), "leaves the citation and the controls out");
  await p.click(".listen-close");
  assert.ok(await p.locator(".listen-bar").isHidden());
  await p.reload({ waitUntil: "networkidle" });
  await p.click("[data-listen]");
  assert.equal((await p.evaluate(() => window.__last)).rate, 1.5, "the speed is kept");
  await p.close();
  console.log(`OK ${path} (${all.length} sentences)`);
}

const path = find(/^\/research\/./);
const online = await visit(path, [V("Remote", "ko-KR", false)]);
await online.click("[data-listen]");
assert.match(await online.locator(".listen-bar").innerText(), /온라인/, "an online voice is named as such");
const none = await visit(path, [V("Samantha", "en-US")], 360);
await none.click("[data-listen]");
await none.waitForSelector(".listen-bar:not([hidden])");
assert.deepEqual(await said(none), []);
assert.match(await none.locator(".listen-now").innerText(), /한국어 음성이 없습니다/);
assert.ok(await none.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.querySelector(".listen-bar").getBoundingClientRect().width <= innerWidth), "fits a phone");
await browser.close();
console.log("OK");
