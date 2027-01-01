import type { APIRoute } from "astro";
import { liveAreas, patents, rows } from "../lib/data";
import { fmt, url } from "../lib/i18n";

/**
 * Everything the site lists, for other sites to read while somebody visits them (public/_headers lets any origin in).
 * Korean at the top level, English under `en`. Built from the same rows as the pages.
 */
export const GET: APIRoute = async ({ site }) => {
  const abs = (path: string) => new URL(path, site).href;
  const [areas, ko, en, registered] = await Promise.all([liveAreas(), rows("ko"), rows("en"), patents()]);
  const nameOf = (id: string) => areas.find((a) => a.id === id)!.ko[0];
  // An entry without a page of its own is found on the page of its area; `doi` has the original.
  const link = (r: (typeof ko)[number], lang: "ko" | "en") => abs(r.external ? url(lang, `/areas/${r.area}/`) : r.href);

  const posts = ko.map((r) => {
    const e = en.find((o) => o.key === r.key && o.group === r.group) ?? r;
    return {
      id: r.key,
      kind: r.kind === "tech" ? "technology" : "research",
      title: r.title,
      summary: r.summary,
      date: fmt(r.date),
      area: nameOf(r.area),
      url: link(r, "ko"),
      ...(r.doi && { doi: r.doi }),
      en: { title: e.title, summary: e.summary, url: link(e, "en") },
    };
  });
  const body = {
    areas: areas.map((a) => ({
      id: a.id,
      name: a.ko[0],
      description: a.ko[1],
      url: abs(url("ko", `/areas/${a.id}/`)),
      patents: registered.filter((p) => p.data.area === a.id).length,
      en: { name: a.en[0], description: a.en[1], url: abs(url("en", `/areas/${a.id}/`)) },
    })),
    posts,
    patents: registered.map(({ data: p }) => ({
      id: p.id,
      title: p.ko,
      date: fmt(p.registered),
      area: nameOf(p.area),
      url: abs(url("ko", "/patents/")),
      doi: `10.8080/${p.application}`,
      en: { title: p.en, url: abs(url("en", "/patents/")) },
    })),
  };
  return new Response(JSON.stringify(body, null, 2) + "\n", { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
