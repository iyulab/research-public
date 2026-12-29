// Turns ```declart and ```mermaid fences into figures: inline SVG drawn at build time, a light and
// a dark copy switched by CSS. The reader's browser runs no diagram code, so a figure is there
// without scripts and on paper too.
// A ```chart fence is a table drawn as bars (charts.mjs), in a wide and a narrow copy.
// A ```figure fence names a figure of figures.mjs in its body; figures-live.mjs adds the handles.
// The rest of the fence's info string is the caption: ```declart 그림 2. …
import { renderDetailed, render, describe } from "@iyulab/declart";
import mermaidApi from "mermaid";
import { renderToSvgString } from "@iyulab/u-scene";
import { open } from "./figures.mjs";
import { readChart, drawChart } from "./charts.mjs";

// The Mermaid diagram types in use. Another type fails the build by name until it is added here.
await mermaidApi.preload({ types: ["flowchart", "xychart"], themes: ["base"] });

// Every color is named, from the palette in styles/site.css: a library theme's defaults change
// between versions, and a transparent background lets lines cross edge labels.
const FONT = '"Pretendard","Inter",system-ui,-apple-system,"Segoe UI","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
const PALETTE = {
  light: { paper: "#fbfaf7", box: "#f1ede4", border: "#9a9384", ink: "#151515", line: "#555555", accent: "#1c3d8f" },
  dark: { paper: "#121212", box: "#262626", border: "#8a8a8a", ink: "#ededed", line: "#b0b0b0", accent: "#8fb0ff" },
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function figure(cls, inner, caption) {
  const cap = caption ? `<figcaption>${esc(caption)}</figcaption>` : "";
  return `<figure class="diagram ${cls}">${inner}${cap}</figure>`;
}

/** The two copies of a figure. @param {string} label @param {string} light @param {string} dark */
function copies(label, light, dark) {
  return `<div class="dg-light" role="img" aria-label="${esc(label)}">${light}</div>` +
    `<div class="dg-dark" role="img" aria-label="${esc(label)}">${dark}</div>`;
}

function mermaid(src, caption, file) {
  const draw = (/** @type {"light" | "dark"} */ scheme) => {
    const c = PALETTE[scheme];
    const { svg, warnings } = mermaidApi.renderSync(src, {
      config: {
        securityLevel: "strict",
        theme: "base",
        fontFamily: FONT,
        themeVariables: {
          fontFamily: FONT,
          background: c.paper,
          primaryColor: c.box,
          primaryBorderColor: c.border,
          primaryTextColor: c.ink,
          lineColor: c.line,
          xyChart: { plotColorPalette: c.accent, backgroundColor: "transparent" },
        },
      },
    });
    for (const w of warnings ?? []) console.warn(`mermaid: ${file}: ${w.message ?? w}`);
    return svg;
  };
  return figure("dg-mermaid", copies(caption || "diagram", draw("light"), draw("dark")), caption);
}

// Text below this size (in the drawing's own units) is too small to read at the page's text width.
const SMALLEST = 11.5;

function declart(source, caption, file) {
  // The page's language picks the words the renderer adds itself, such as the description for screen readers.
  const src = `lang = "${/(^|[\\/])en(\.md$|[\\/])/.test(file) ? "en" : "ko"}"\n${source}`;
  const { svg, warnings } = renderDetailed(src, "default", undefined, { transparent: true });
  const smallest = Math.min(...[...svg.matchAll(/<text\b[^>]*font-size="([\d.]+)"/g)].map((m) => Number(m[1])));
  for (const w of warnings) {
    if (w.code === "label_shrunk" && smallest >= SMALLEST) continue;
    if (/^label_(truncated|split|shrunk)$/.test(w.code)) throw new Error(`declart: ${w.code} in ${file}: «${w.label}» — ${w.hint}`);
  }
  const dark = render(src, "dark", undefined, { transparent: true });
  let alt = "";
  try { alt = describe(src); } catch { /* optional */ }
  const inner = copies(alt || caption || "diagram", svg, dark);
  const kind = (src.match(/^\s*kind\s*=\s*"([a-z_]+)"/m) || [])[1] || "x";
  return figure(`dg-declart dg-${kind}`, inner, caption);
}

/** The first state of a figure the reader can move. Its colors are CSS variables, so one copy serves both schemes. */
function movable(source, caption, file) {
  const name = source.trim(), f = open(name, /(^|[\\/])en(\.md$|[\\/])/.test(file) ? "en" : "ko");
  return `<figure class="diagram dg-scene" data-figure="${esc(name)}">${renderToSvgString(f.scene(f.first))}` +
    `<div class="fig-read">${esc(f.read(f.first))}</div><figcaption>${esc(caption)}</figcaption></figure>`;
}

/** Bars for the shape of the numbers, and the table they came from folded underneath. */
function chart(source, caption, file) {
  const lang = /(^|[\\/])en(\.md$|[\\/])/.test(file) ? "en" : "ko", c = readChart(source, file);
  const pictures = [["wide", 560], ["narrow", 320]].map(([cls, width]) =>
    `<div class="ch-${cls}">${copies(caption, drawChart(c, "light", width, lang), drawChart(c, "dark", width, lang))}</div>`).join("");
  const row = (tag, cells) => `<tr>${cells.map((x) => `<${tag}>${esc(x)}</${tag}>`).join("")}</tr>`;
  const table = `<details><summary>${lang === "en" ? "Show the table" : "표로 보기"}</summary><table><thead>${row("th", c.head)}</thead><tbody>${c.rows.map((r) => row("td", r)).join("")}</tbody></table></details>`;
  return `<figure class="diagram dg-chart">${pictures}<figcaption>${esc(caption)}</figcaption>${table}</figure>`;
}

/** Sätteri mdast plugin (Astro 7's default Markdown processor). */
export const diagrams = {
  name: "iyulab-diagrams",
  code(node, ctx) {
    const draw = { declart, mermaid, chart, figure: movable }[node.lang];
    if (!draw) return;
    const caption = (node.meta || "").trim();
    // The file tells the language, so a figure without one would be drawn in the wrong one.
    if (!ctx.fileURL) throw new Error(`diagrams: no file for «${caption}»`);
    const value = draw(node.value, caption, decodeURIComponent(ctx.fileURL.pathname));
    ctx.replaceNode(node, { type: "html", value });
  },
};
