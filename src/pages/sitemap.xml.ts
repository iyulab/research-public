import type { APIRoute } from "astro";
import { research, tech, techPages, liveAreas } from "../lib/data";

export const GET: APIRoute = async ({ site }) => {
  const base = ["/", "/areas/", "/patents/", "/technology/", ...(await liveAreas()).map((a) => `/areas/${a.id}/`)];
  const pages: { path: string; langs: string[]; lastmod?: string }[] = base.map((p) => ({ path: p, langs: ["ko", "en"] }));
  const ko = (await research("ko")).filter((e) => e.data.has_page);
  const en = new Set((await research("en")).filter((e) => e.data.has_page).map((e) => e.data.slug));
  for (const e of ko) pages.push({ path: `/research/${e.data.slug}/`, langs: en.has(e.data.slug) ? ["ko", "en"] : ["ko"], lastmod: e.data.updated.toISOString().slice(0, 10) });
  const items = new Map((await tech()).map((e) => [e.data.id, e]));
  const techEn = new Set((await techPages("en")).map((e) => e.data.id));
  const techKo = new Set((await techPages("ko")).map((e) => e.data.id));
  for (const id of new Set([...techKo, ...techEn])) {
    if (!items.has(id)) continue;
    pages.push({ path: `/technology/${id}/`, langs: ["ko", "en"].filter((l) => (l === "ko" ? techKo : techEn).has(id)) });
  }
  const loc = (lang: string, p: string) => new URL((lang === "en" ? "/en" : "") + p, site).href;
  const urls = pages.flatMap((p) => p.langs.map((l) => `  <url><loc>${loc(l, p.path)}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ""}${p.langs.map((o) => `<xhtml:link rel="alternate" hreflang="${o}" href="${loc(o, p.path)}"/>`).join("")}</url>`));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
};
