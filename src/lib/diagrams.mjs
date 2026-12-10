// Turns ```declart and ```mermaid fences into figures.
// declart is rendered to inline SVG at build time (a light and a dark copy, switched by CSS);
// mermaid is left as source for the client script on the article page.
// The rest of the fence's info string is the caption: ```declart 그림 2. …
import { renderDetailed, render, describe } from "@iyulab/declart";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function figure(cls, inner, caption) {
  const cap = caption ? `<figcaption>${esc(caption)}</figcaption>` : "";
  return `<figure class="diagram ${cls}">${inner}${cap}</figure>`;
}

function declart(src, caption, file) {
  const { svg, warnings } = renderDetailed(src, "default", undefined, { transparent: true });
  for (const w of warnings) {
    if (w.code === "label_truncated") throw new Error(`declart: label cut short in ${file}: «${w.label}» — ${w.hint}`);
  }
  const dark = render(src, "dark", undefined, { transparent: true });
  let alt = "";
  try { alt = describe(src); } catch { /* optional */ }
  const label = esc(alt || caption || "diagram");
  const inner =
    `<div class="dg-light" role="img" aria-label="${label}">${svg}</div>` +
    `<div class="dg-dark" role="img" aria-label="${label}">${dark}</div>`;
  const kind = (src.match(/^\s*kind\s*=\s*"([a-z_]+)"/m) || [])[1] || "x";
  return figure(`dg-declart dg-${kind}`, inner, caption);
}

/** Sätteri mdast plugin (Astro 7's default Markdown processor). */
export const diagrams = {
  name: "iyulab-diagrams",
  code(node, ctx) {
    if (node.lang !== "declart" && node.lang !== "mermaid") return;
    const caption = (node.meta || "").trim();
    const value = node.lang === "declart"
      ? declart(node.value, caption, ctx?.file?.path ?? "")
      : figure("dg-mermaid", `<pre class="mermaid">${esc(node.value)}</pre>`, caption);
    ctx.replaceNode(node, { type: "html", value });
  },
};
