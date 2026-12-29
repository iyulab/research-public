import type { APIRoute } from "astro";
import { liveAreas, patents, rows } from "../lib/data";
import { LANGS, fmt, url, type Lang } from "../lib/i18n";

/** Everything the site lists, for other sites to read at build time. Built from the same rows as the pages. */
export const GET: APIRoute = async ({ site }) => {
  const abs = (path: string) => new URL(path, site).href;
  const both = <V>(value: (lang: Lang) => V) => Object.fromEntries(LANGS.map((l) => [l, value(l)])) as Record<Lang, V>;
  const list = Object.fromEntries(await Promise.all(LANGS.map(async (l) => [l, await rows(l)] as const))) as Record<Lang, Awaited<ReturnType<typeof rows>>>;

  const articles = list.ko.map((r) => {
    const inLang = both((l) => list[l].find((o) => o.key === r.key && o.group === r.group) ?? r);
    return {
      id: r.key,
      kind: r.kind === "tech" ? "technology" : "research",
      area: r.area,
      date: fmt(r.date),
      title: both((l) => inLang[l].title),
      summary: both((l) => inLang[l].summary),
      url: both((l) => abs(inLang[l].href)),
      doi: r.doi ?? null,
    };
  });
  const registered = (await patents()).map(({ data: p }) => ({
    id: p.id,
    kind: "patent",
    area: p.area,
    date: fmt(p.registered),
    title: both((l) => p[l]),
    // The register gives a patent a title only.
    summary: null,
    url: both((l) => abs(url(l, "/patents/"))),
    doi: `10.8080/${p.application}`,
  }));
  const items = [...articles, ...registered].sort((a, b) => b.date.localeCompare(a.date));

  const count = (area?: string) => {
    const of = (kind: string) => items.filter((i) => i.kind === kind && (!area || i.area === area)).length;
    return { research: of("research"), technology: of("technology"), patent: of("patent") };
  };
  const areas = (await liveAreas()).map((a) => ({
    id: a.id,
    name: both((l) => a[l][0]),
    description: both((l) => a[l][1]),
    url: both((l) => abs(url(l, `/areas/${a.id}/`))),
    count: count(a.id),
  }));
  return new Response(JSON.stringify({ count: count(), areas, items }, null, 2) + "\n", { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
