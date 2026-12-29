import { liveAreas, overview, patents, research, tech, techPages } from "./data";
import { LANGS, T, url, type Lang } from "./i18n";
import { modified } from "./modified";

export type SitePage = {
  group: "home" | "research" | "technology" | "areas" | "patents";
  /** The address without the language prefix; the same page in another language shares it. */
  path: string; lang: Lang; title: string; summary: string; lastmod?: string;
  /** The article itself, for pages that have one. */
  body?: string;
};

const TECH = "src/content/tech.json";
const PATENTS = "src/content/patents.json";
const text = (kind: "research" | "tech", id: string) => `src/content/${kind}/${id}.md`;

/** Every page this site serves, in the order the site lists them. */
export async function sitePages(): Promise<SitePage[]> {
  const out: SitePage[] = [];
  const items = new Map((await tech()).map((e) => [e.data.id, e.data]));
  const pts = await patents();
  for (const lang of LANGS) {
    const t = T[lang];
    const add = (group: SitePage["group"], path: string, title: string, summary: string, files: string[], body?: string) =>
      out.push({ group, path, lang, title, summary, lastmod: modified(files), body });
    const articles = await research(lang);
    const explainers = await techPages(lang);
    const picture = await overview(lang);

    add("home", "/", t.homeTitle, t.homeDesc, [...articles.map((e) => text("research", e.id)), TECH, PATENTS]);
    for (const e of articles) if (e.data.has_page) add("research", `/research/${e.data.slug}/`, e.data.title, e.data.summary, [text("research", e.id)], e.body);
    add("technology", "/technology/", t.techH, t.techP, [TECH, ...(picture ? [`src/content/overview/${lang}.md`] : [])]);
    for (const [id, item] of items) {
      const page = explainers.find((e) => e.data.id === id);
      if (page) add("technology", `/technology/${id}/`, `${item[lang].title} — ${item.name}`, page.data.dek, [text("tech", page.id)], page.body);
    }
    add("areas", "/areas/", t.areaH, t.areaP, ["src/lib/i18n.ts"]);
    for (const a of await liveAreas()) {
      const files = articles.filter((e) => e.data.areas[0] === a.id).map((e) => text("research", e.id));
      if ([...items.values()].some((i) => i.area === a.id)) files.push(TECH);
      if (pts.some((p) => p.data.area === a.id)) files.push(PATENTS);
      add("areas", `/areas/${a.id}/`, a[lang][0], a[lang][1], files);
    }
    add("patents", "/patents/", t.ptH, t.ptP, [PATENTS]);
  }
  return out;
}

export const address = (site: URL | undefined, p: { lang: Lang; path: string }) => new URL(url(p.lang, p.path), site).href;
