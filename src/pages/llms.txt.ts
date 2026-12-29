import type { APIRoute } from "astro";
import { T } from "../lib/i18n";
import { address, sitePages } from "../lib/site-pages";

// A plain list of the site for language models (https://llmstxt.org): Korean first, with the English page beside it.
export const GET: APIRoute = async ({ site }) => {
  const pages = await sitePages();
  const ko = pages.filter((p) => p.lang === "ko");
  const line = (p: (typeof ko)[number]) => {
    const en = pages.find((o) => o.lang === "en" && o.path === p.path);
    return `- [${p.title}](${address(site, p)}): ${p.summary}${en ? ` [EN](${address(site, en)})` : ""}`;
  };
  const section = (group: string, title: string) => `## ${title}\n\n${ko.filter((p) => p.group === group).map(line).join("\n")}\n`;
  const out = [
    `# ${T.ko.homeTitle}\n`,
    `> ${T.ko.heroP.join(" ")}\n>\n> ${T.en.heroP.join(" ")}\n`,
    `Korean pages are the originals; English versions live under ${new URL("/en/", site).href}. Text is CC BY 4.0.\n`,
    section("research", "연구 해설 (Research)"),
    section("technology", "기술 (Technology)"),
    section("areas", "연구 영역 (Research areas)"),
    section("patents", "특허 (Patents)"),
    `## 전문 (Full text)\n\n- [한국어 해설 전문](${new URL("/llms-full.txt", site).href}): 연구 해설과 기술 해설의 본문을 한 파일에 모았습니다.\n- [English full text](${new URL("/en/llms-full.txt", site).href}): The research and technology articles in one file.\n`,
  ];
  return new Response(out.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
