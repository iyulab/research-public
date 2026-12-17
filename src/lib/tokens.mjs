// Dates and patent numbers are read and copied as one piece, but a browser may break a line after
// any hyphen in them. Wrap each in a no-break span.
const TOKEN = /\b(?:\d{2}-\d{7}|\d{4}-\d{2}-\d{2})\b/g;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Plain text to HTML, with every date and number kept on one line. */
export const keepTokens = (/** @type {string} */ text) => esc(text).replace(TOKEN, '<span class="nb">$&</span>');

/** Sätteri hast plugin: the same for running text, headings and table cells. */
export const keepTokensPlugin = {
  name: "iyulab-keep-tokens",
  text(node, ctx) {
    const out = [];
    let at = 0;
    for (const m of node.value.matchAll(TOKEN)) {
      if (m.index > at) out.push({ type: "text", value: node.value.slice(at, m.index) });
      out.push({ type: "element", tagName: "span", properties: { className: ["nb"] }, children: [{ type: "text", value: m[0] }] });
      at = m.index + m[0].length;
    }
    if (!out.length) return;
    if (at < node.value.length) out.push({ type: "text", value: node.value.slice(at) });
    ctx.replaceNode(node, out);
  },
};
