import { getCollection } from "astro:content";
import { AREAS, type Lang } from "./i18n";
import { cover } from "./covers";

// Publication gate: the public build carries only entries with an `approved` date.
// The preview build (RESEARCH_PREVIEW=1) also carries the rest, marked on the page.
export const PREVIEW = process.env.RESEARCH_PREVIEW === "1";
const visible = (e: { data: { approved?: Date } }) => PREVIEW || !!e.data.approved;

export async function research(lang: Lang) {
  const all = await getCollection("research", (e) => e.data.lang === lang && visible(e));
  return all.sort((a, b) => +b.data.published - +a.data.published);
}

export async function tech() {
  return (await getCollection("tech", visible)).sort((a, b) => +b.data.date - +a.data.date);
}

export async function techPages(lang: Lang) {
  return getCollection("techPages", (e) => e.data.lang === lang && visible(e));
}

// The owner/name of a repository URL, for labels.
export const repoName = (repo: string) => new URL(repo).pathname.slice(1);

// Where a technology links to: its explainer page when one is visible in that language, else its first repository.
export async function techLinks(lang: Lang) {
  const base = lang === "en" ? "/en" : "";
  const pages = new Set((await techPages(lang)).map((e) => e.data.id));
  return (id: string, repos: string[]) => (pages.has(id) ? { href: `${base}/technology/${id}/`, external: false } : { href: repos[0], external: true });
}

// The overview of how the technologies connect, when it is visible in that language.
export async function overview(lang: Lang) {
  return (await getCollection("overview", (e) => e.data.lang === lang && visible(e)))[0];
}

export async function patents() {
  return (await getCollection("patents", visible)).sort((a, b) => +b.data.registered - +a.data.registered);
}

// Areas that have at least one published entry; an area with nothing to show is not listed or built.
export async function liveAreas() {
  const used = new Set<string>([
    ...(await research("ko")).flatMap((e) => e.data.areas),
    ...(await tech()).map((e) => e.data.area),
    ...(await patents()).map((e) => e.data.area),
  ]);
  return AREAS.filter((a) => used.has(a.id));
}

export type Row = {
  key: string; kind: string; group: "report" | "note" | "tech"; date: Date; area: string;
  title: string; summary: string; href: string; external: boolean; doi?: string; repos?: string[]; cover: string;
};

export async function rows(lang: Lang): Promise<Row[]> {
  const base = lang === "en" ? "/en" : "";
  const r = (await research(lang)).map((e) => {
    const d = e.data;
    const external = !d.has_page;
    return {
      key: d.slug, kind: d.type, group: d.type === "research-note" ? "note" : "report", date: d.published, area: d.areas[0],
      title: d.title, summary: d.summary,
      href: external ? `https://doi.org/${d.cite_doi}` : `${base}/research/${d.slug}/`,
      external, doi: d.cite_doi, cover: cover(d.slug).src,
    } satisfies Row;
  });
  const link = await techLinks(lang);
  const t = (await tech()).map((e) => ({
    key: e.data.id, kind: "tech", group: "tech", date: e.data.date, area: e.data.area,
    title: e.data[lang].title, summary: e.data[lang].summary, ...link(e.data.id, e.data.repos), repos: e.data.repos, cover: cover(e.data.id).src,
  } satisfies Row));
  return [...r, ...t].sort((a, b) => +b.date - +a.date);
}
