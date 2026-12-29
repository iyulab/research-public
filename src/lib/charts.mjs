// A ```chart fence: a bar chart drawn at build time from the Markdown table in its body, with the
// table itself folded underneath. Its first line names the form; the first column is the category.
//   sides   every row sums to the same total: good for us | even | against us
//   shares  every row is a whole in percent: one part | the other part | the rest
//   pair    two scores a row: ours | the one compared with
import { renderToSvgString } from "@iyulab/u-widgets/static";

const FONT = '"Pretendard","Inter",system-ui,-apple-system,"Segoe UI","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
// first · second series, checked for color blindness and contrast on the page's two backgrounds.
// The part between them, or the one we are compared with, is a neutral.
const INK = {
  light: { first: "#3f63c4", second: "#b5651d", quiet: "#d5cfc2", other: "#8f8878", on: "#ffffff", text: "#151515", muted: "#555555", paper: "#fbfaf7" },
  dark: { first: "#5b82e0", second: "#c9772c", quiet: "#4a4a4a", other: "#7d7d7d", on: "#121212", text: "#ededed", muted: "#b0b0b0", paper: "#121212" },
};
const FORMS = {
  sides: { stack: true, colors: ["first", "quiet", "second"], ink: ["on", "text", "on"] },
  shares: { stack: true, colors: ["first", "second", "quiet"], ink: ["on", "on", "text"] },
  pair: { stack: false, colors: ["first", "other"], ink: ["text", "text"] },
};

const cells = (line) => line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());

/** @param {string} source @param {string} file */
export function readChart(source, file) {
  const [form, ...lines] = source.trim().split("\n");
  const shape = FORMS[form.trim()];
  if (!shape) throw new Error(`chart: unknown form «${form}» in ${file} (${Object.keys(FORMS).join(", ")})`);
  const [head, , ...rows] = lines.filter((l) => l.trim()).map(cells);
  if (head.length !== shape.colors.length + 1) throw new Error(`chart: ${form} takes ${shape.colors.length} columns of numbers in ${file}`);
  const values = rows.map((r) => r.slice(1).map((c) => {
    const n = Number(c.replace(/%$/, ""));
    if (c === "" || Number.isNaN(n) || r.length !== head.length) throw new Error(`chart: «${r.join(" | ")}» does not read as numbers in ${file}`);
    return n;
  }));
  return { form: form.trim(), shape, head, rows, values, percent: rows.every((r) => r.slice(1).every((c) => c.endsWith("%"))) };
}

/** The chart in one color scheme and width. A zero draws no bar and no label. */
export function drawChart(chart, scheme, width, lang) {
  const { shape, head, rows, values, percent } = chart, c = INK[scheme];
  const data = rows.map((r, i) => Object.fromEntries([["name", r[0]], ...values[i].map((v, k) => [`v${k}`, v || null])]));
  const digits = Math.max(...rows.flatMap((r) => r.slice(1)).map((x) => (x.replace(/%$/, "").split(".")[1] || "").length));
  const bar = shape.stack ? 26 : 13;
  return renderToSvgString({
    widget: "chart.bar",
    title: head.join(", "),
    data,
    mapping: { x: "name", y: shape.colors.map((_, k) => `v${k}`) },
    options: {
      horizontal: true, stack: shape.stack, valueAxis: false, showLabel: true, locale: lang,
      series: shape.colors.map((name, k) => ({ label: head[k + 1], color: c[name] })),
      echarts: {
        grid: { left: 4, right: shape.stack ? 4 : 40, top: 34, bottom: 4 },
        legend: { top: 0, left: 0, itemWidth: 12, itemHeight: 12, itemGap: 16, textStyle: { fontSize: 13, color: c.muted } },
        yAxis: { axisLine: { show: false }, axisTick: { show: false }, axisLabel: { fontSize: 13, color: c.text, lineHeight: 16, ...(width < 400 && { formatter: (v) => v.replace(" (", "\n(") }) } },
        xAxis: { max: shape.stack ? Math.max(...values.map((r) => r.reduce((a, b) => a + b, 0))) : Math.max(...values.flat()) },
        series: shape.colors.map((_, k) => ({
          barWidth: bar, barGap: "15%",
          itemStyle: { borderRadius: shape.stack ? 0 : [0, 4, 4, 0], borderColor: c.paper, borderWidth: shape.stack ? 1 : 0 },
          label: { show: true, position: shape.stack ? "inside" : "right", fontSize: 13, color: c[shape.ink[k]], textBorderWidth: 0, formatter: (p) => (p.value?.[`v${k}`] ?? p.value) == null ? "" : `${Number(p.value?.[`v${k}`] ?? p.value).toFixed(digits)}${percent ? "%" : ""}` },
        })),
      },
    },
  }, {
    width, height: 40 + rows.length * (shape.stack ? 42 : 48), theme: scheme, locale: lang,
    tokens: { "--u-widget-font-family": FONT, "--u-widget-text": c.text, "--u-widget-text-secondary": c.muted },
  });
}
