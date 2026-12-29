import { T, type Lang } from "./i18n";
import { address, sitePages } from "./site-pages";

/** The text of every article in one language, for language models. */
export async function fullText(lang: Lang, site: URL | undefined) {
  const pages = (await sitePages()).filter((p) => p.lang === lang && p.body);
  const parts = pages.map((p) => {
    // Addresses on this site are written from its root; a figure the build draws leaves its caption only.
    const body = p.body!
      .replace(/\]\((\/[^)]*)\)/g, (_, path) => `](${new URL(path, site).href})`)
      .replace(/^```figure\s+(.*)\n[\s\S]*?^```$/gm, (_, caption) => `(${caption})`)
      .replace(/^(#{2,5}) /gm, "#$1 ");
    return `## ${p.title}\n\n${address(site, p)}${p.lastmod ? ` · ${T[lang].updated} ${p.lastmod}` : ""}\n\n> ${p.summary}\n\n${body.trim()}\n`;
  });
  return new Response([`# ${T[lang].homeTitle}\n`, `> ${T[lang].heroP.join(" ")}\n`, ...parts].join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
