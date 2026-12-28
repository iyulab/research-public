import type { APIRoute } from "astro";
import { address, sitePages } from "../lib/site-pages";

export const GET: APIRoute = async ({ site }) => {
  const pages = await sitePages();
  const urls = pages.map((p) => {
    const versions = pages.filter((o) => o.path === p.path);
    const links = versions.map((o) => `<xhtml:link rel="alternate" hreflang="${o.lang}" href="${address(site, o)}"/>`).join("");
    return `  <url><loc>${address(site, p)}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ""}${links}</url>`;
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
};
