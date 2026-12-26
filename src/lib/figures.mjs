// Figures a reader can move. Pure functions only: the build draws the first state as static SVG
// and the browser draws the later ones, both from here.
// Each figure has the inputs a reader can change, a scene for the current values and one line that
// reads the result out. `w` holds the words of the page's language.
import { curveDiagram } from "@iyulab/u-scene/engineering";

const f3 = (v) => v.toFixed(3);
const range = (from, to, step) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => Number((from + i * step).toFixed(6)));
const ticks = (values, label = String) => values.map((value) => ({ value, label: label(value) }));
const text = (x, y, t, o = {}) => ({ kind: "text", x, y, text: t, anchor: "start", paint: "ink", size: 12, weight: 500, ...o });
const line = (x1, y1, x2, y2, stroke) => ({ kind: "line", x1, y1, x2, y2, stroke });
/** A key inside the plot, where no curve passes. @param {number} x @param {number} y */
const key = (x, y, rows) => rows.flatMap(([paint, label, dash], i) => [
  line(x, y + i * 17 - 4, x + 18, y + i * 17 - 4, { paint, width: 2, ...(dash ? { dash: [5, 4] } : {}) }),
  text(x + 24, y + i * 17, label),
]);

// ---------- Probability that the gate opens at least once ----------
// Report tables, rule under test at its defaults, 10,000 decisions, 20,000 simulated runs per point.
const Q = [0.7, 0.75, 0.8, 0.825, 0.85, 0.875, 0.9, 0.95, 0.99];
const OPENED = {
  rule: [0.0326, 0.1263, 0.3794, 0.5805, 0.779, 0.9216, 0.9859, 1, 1],
  fifth: [0.0726, 0.3181, 0.8247, 0.9713, 0.9988, 1, 1, 1, 1],
  fiftieth: [0.0072, 0.0373, 0.1507, 0.2782, 0.4666, 0.6904, 0.8843, 0.9991, 1],
};
const gate = {
  words: {
    ko: { title: "실제 일치율에 따라 게이트를 한 번이라도 통과할 확률", q: "실제 일치율", y: "통과할 확률", rule: "LegateAI 적응형 샘플링", fifth: "고정 20% 재판정", fiftieth: "고정 2% 재판정", bar: "임계값 0.85",
      read: (q, a, b, c) => `일치율 ${q}인 에이전트가 통과할 확률: 적응형 샘플링 ${a}, 고정 20% ${b}, 고정 2% ${c}` },
    en: { title: "Probability of passing the gate at least once, by true agreement", q: "True agreement", y: "Probability of passing", rule: "our rule's sampling", fifth: "constant 20%", fiftieth: "constant 2%", bar: "bar 0.85",
      read: (q, a, b, c) => `An agent with agreement ${q} passes with probability ${a} under our rule, ${b} at a constant 20%, ${c} at a constant 2%` },
  },
  inputs: (w) => [{ param: "i", label: w.q, min: 0, max: Q.length - 1, step: 1, value: 2, show: (i) => String(Q[i]) }],
  scene(v, w, grip) {
    const points = (k) => Q.map((x, i) => ({ x, y: OPENED[k][i] }));
    const s = curveDiagram({
      title: w.title,
      x: { min: 0.68, max: 1, label: w.q, ticks: ticks([0.7, 0.75, 0.8, 0.85, 0.9, 0.95]) },
      y: { min: 0, max: 1.04, label: w.y, ticks: ticks([0, 0.25, 0.5, 0.75, 1]) },
      series: [{ points: points("rule"), paint: "accent" }, { points: points("fifth"), paint: "alarm" }, { points: points("fiftieth"), paint: "muted", dash: true }],
      references: [{ axis: "x", value: 0.85, label: w.bar, paint: "warn" }],
      markers: [
        { x: Q[v.i], y: OPENED.fifth[v.i], paint: "alarm" }, { x: Q[v.i], y: OPENED.fiftieth[v.i], paint: "muted" },
        { x: Q[v.i], y: OPENED.rule[v.i], paint: "accent", handle: { ...grip("i"), value: v.i, stops: Q.map((x, i) => ({ value: i, x, y: OPENED.rule[i] })) } },
      ],
    });
    return { ...s, nodes: [...s.nodes, ...key(256, 150, [["alarm", w.fifth], ["accent", w.rule], ["muted", w.fiftieth, true]])] };
  },
  read: (v, w) => w.read(Q[v.i], f3(OPENED.rule[v.i]), f3(OPENED.fifth[v.i]), f3(OPENED.fiftieth[v.i])),
};

// ---------- An average that hides a group ----------
// Answers during the switch: 5,893 on new codes, 10,567 on old codes, 4,982 on codes outside it.
const NEW = { stated: 0.936, real: 0.808 };
const REST = { stated: (0.93 * 10567 + 0.917 * 4982) / 15549, real: (0.973 * 10567 + 0.967 * 4982) / 15549 };
const mix = (k, s) => (NEW[k] * s + REST[k] * (100 - s)) / 100;
const hidden = {
  words: {
    ko: { title: "새 코드의 비중에 따른 전체 정확도", x: "답 가운데 새 코드가 차지하는 비중 (%)", y: "전체 정확도", share: "새 코드의 비중", stated: "약속", real: "실제", seen: "이번 데이터 27.5%",
      read: (s, a, b, broken) => `새 코드가 ${s}%일 때 전체 평균: 약속 ${a}, 실제 ${b}. 차이가 0.05를 ${broken ? "넘습니다" : "넘지 않습니다"}` },
    en: { title: "Overall accuracy by the share of new codes", x: "Share of answers on new codes (%)", y: "Overall accuracy", share: "Share of new codes", stated: "stated", real: "actual", seen: "this data, 27.5%",
      read: (s, a, b, broken) => `With ${s}% new codes the overall average is ${a} stated and ${b} actual. The gap is ${broken ? "over" : "within"} 0.05` },
  },
  inputs: (w) => [{ param: "s", label: w.share, min: 2.5, max: 97.5, step: 5, value: 27.5, show: (s) => `${s}%` }],
  scene(v, w, grip) {
    const points = (k) => [0, 100].map((x) => ({ x, y: mix(k, x) })), S = range(2.5, 97.5, 5);
    const s = curveDiagram({
      title: w.title,
      x: { min: 0, max: 100, label: w.x, ticks: ticks([0, 25, 50, 75, 100]) },
      y: { min: 0.78, max: 1, label: w.y, ticks: ticks([0.8, 0.85, 0.9, 0.95, 1], (y) => y.toFixed(2)) },
      series: [{ points: points("real"), paint: "accent" }, { points: points("stated"), paint: "warn", dash: true }],
      references: [{ axis: "x", value: 27.5, label: w.seen, paint: "muted" }],
      markers: [
        { x: v.s, y: mix("stated", v.s), paint: "warn" },
        { x: v.s, y: mix("real", v.s), paint: "accent", handle: { ...grip("s"), value: v.s, stops: S.map((x) => ({ value: x, x, y: mix("real", x) })) } },
      ],
    });
    return { ...s, nodes: [...s.nodes, ...key(66, 170, [["warn", w.stated, true], ["accent", w.real]])] };
  },
  read: (v, w) => w.read(v.s, f3(mix("stated", v.s)), f3(mix("real", v.s)), mix("stated", v.s) - mix("real", v.s) > 0.05),
};

// ---------- Four equal, one different ----------
const boundary = {
  words: {
    ko: { title: "다섯 번 측정한 차이와 그 평균, 표준오차", one: "한 번의 차이 d", other: "다른 한 번의 차이", runs: "다섯 번 측정한 차이", mean: "평균", se: "표준오차",
      read: (m, s, k) => `평균 ${m}, 표준오차 ${s}: ${["표준오차가 더 커서 «같다»", "크기가 똑같아 경계선 위", "평균이 더 커서 «다르다»"][k + 1]}` },
    en: { title: "Five measured differences, their mean and standard error", one: "The one difference, d", other: "Another run's difference", runs: "Five differences", mean: "mean", se: "standard error",
      read: (m, s, k) => `Mean ${m}, standard error ${s}: ${['the error is larger, so "equal"', "exactly the same, on the line", 'the mean is larger, so "different"'][k + 1]}` },
  },
  inputs: (w) => [
    { param: "d", label: w.one, min: 1, max: 10, step: 1, value: 5, show: String },
    { param: "e", label: w.other, min: -3, max: 6, step: 1, value: 0, show: String },
  ],
  calc({ d, e }) {
    const mean = (d + e) / 5, spread = [0, 0, 0, e, d].reduce((a, x) => a + (x - mean) ** 2, 0) / 4;
    const se = Math.sqrt(spread / 5), gap = Math.abs(mean) - se;
    return { mean, se, side: Math.abs(gap) < 1e-9 ? 0 : Math.sign(gap) };
  },
  scene(v, w) {
    const { mean, se, side } = boundary.calc(v), x = (n) => 128 + (n + 3) * 19.5, paint = side ? "accent" : "alarm";
    const bar = (y, to, p) => ({ kind: "rect", x: Math.min(x(0), x(to)), y, width: Math.max(1, Math.abs(x(to) - x(0))), height: 16, fill: { paint: p, opacity: 0.75 } });
    const track = (param, from, to, y) => ({ param, track: [from, to].map((n) => ({ value: n, x: x(n), y })) });
    return {
      width: 400, height: 232, maxWidth: "40rem", title: w.title,
      nodes: [
        text(4, 14, w.runs, { weight: 700 }),
        ...[-2, 0, 2, 4, 6, 8, 10].flatMap((n) => [line(x(n), 24, x(n), 206, { paint: n ? "line" : "faint", width: n ? 1 : 1.5 }), text(x(n), 224, String(n), { anchor: "middle", paint: "muted" })]),
        ...[0, 0, 0, v.e, v.d].flatMap((n, i) => [
          text(118, 42 + i * 22, String(i + 1), { anchor: "end", paint: "muted" }),
          line(x(0), 38 + i * 22, x(n), 38 + i * 22, { paint: "ink", width: 1.5 }),
          { kind: "circle", cx: x(n), cy: 38 + i * 22, r: 5, fill: { paint: "ink" } },
        ]),
        text(118, 165, w.mean, { anchor: "end", weight: 700 }), bar(153, mean, paint),
        text(118, 191, w.se, { anchor: "end", weight: 700 }), bar(179, se, paint),
        line(x(se), 146, x(se), 202, { paint, width: 1.5, dash: [4, 3] }),
      ],
      handles: [track("d", 1, 10, 126), track("e", -3, 6, 104)],
    };
  },
  read(v, w) { const { mean, se, side } = boundary.calc(v); return w.read(mean.toFixed(2), se.toFixed(2), side); },
};

// ---------- No-fit polygon ----------
// Two convex parts, clockwise on screen. The outline is the still part widened by the mirrored moving part.
const STILL = [[150, 92], [226, 78], [262, 128], [214, 174], [146, 158]];
const MOVING = [[0, 0], [52, 14], [18, 50]]; // the first corner is the point that is followed
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const hull = (points) => {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (q) => { const h = []; for (const c of q) { while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], c) <= 0) h.pop(); h.push(c); } h.pop(); return h; };
  return [...half(p), ...half(p.reverse())];
};
const OUTLINE = hull(STILL.flatMap(([x, y]) => MOVING.map(([a, b]) => [x - a, y - b])));
const EDGES = OUTLINE.map((a, i) => { const b = OUTLINE[(i + 1) % OUTLINE.length]; return { a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]) }; });
const AROUND = EDGES.reduce((s, e) => s + e.len, 0);
/** Signed distance to the outline: below zero the parts overlap. */
const outside = (p) => Math.max(...EDGES.map((e) => -cross(e.a, e.b, p) / e.len));
const place = (t, off) => {
  let left = (t / 100) * AROUND, i = 0;
  while (i < EDGES.length - 1 && left > EDGES[i].len) left -= EDGES[i++].len;
  const { a, b, len } = EDGES[i], ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
  return [a[0] + ux * left + uy * off, a[1] + uy * left - ux * off];
};
const nofit = {
  words: {
    ko: { title: "고정한 부품과 그 둘레를 도는 부품", t: "둘레를 도는 위치", off: "선에서 떨어진 거리", still: "고정한 부품", states: ["점이 안쪽에 있습니다: 두 부품이 겹칩니다", "점이 선 위에 있습니다: 두 부품이 딱 붙습니다", "점이 바깥에 있습니다: 두 부품이 떨어져 있습니다"] },
    en: { title: "A part held still and a part going round it", t: "Position on the way round", off: "Distance from the line", still: "held still", states: ["The point is inside: the parts overlap", "The point is on the line: the parts just touch", "The point is outside: the parts are apart"] },
  },
  inputs: (w) => [
    { param: "t", label: w.t, min: 0, max: 100, step: 1, value: 8, show: (t) => `${t}%` },
    { param: "off", label: w.off, min: -20, max: 20, step: 5, value: 0, show: String },
  ],
  state({ t, off }) { const d = outside(place(t, off)); return Math.abs(d) < 1e-6 ? 1 : d < 0 ? 0 : 2; },
  scene(v, w) {
    const at = place(v.t, v.off), paint = ["alarm", "accent", "muted"][nofit.state(v)];
    const poly = (points, o) => ({ kind: "path", d: `M${points.map((p) => p.map((n) => n.toFixed(2)).join(" ")).join("L")}Z`, ...o });
    return {
      width: 400, height: 250, maxWidth: "40rem", title: w.title,
      nodes: [
        poly(OUTLINE, { stroke: { paint: "accent", width: 1.5, dash: [5, 4] } }),
        poly(STILL, { fill: { paint: "faint", opacity: 0.45 }, stroke: { paint: "ink", width: 1.5 } }),
        text(202, 132, w.still, { anchor: "middle" }),
        poly(MOVING.map(([a, b]) => [at[0] + a, at[1] + b]), { fill: { paint, opacity: 0.35 }, stroke: { paint, width: 1.5 } }),
        { kind: "circle", cx: at[0], cy: at[1], r: 5, fill: { paint } },
      ],
      handles: [{ param: "t", track: range(0, 100, 1).map((t) => { const [x, y] = place(t, v.off); return { value: t, x, y }; }) }],
    };
  },
  read: (v, w) => w.states[nofit.state(v)],
};

export const FIGURES = { gate, hidden, boundary, nofit };

/** A figure in one language. @param {string} name @param {string} lang */
export function open(name, lang) {
  const f = FIGURES[name];
  if (!f) throw new Error(`figure: no figure is named «${name}»`);
  const w = f.words[lang], inputs = f.inputs(w), by = Object.fromEntries(inputs.map((i) => [i.param, i]));
  const grip = (param) => ({ param, min: by[param].min, max: by[param].max, label: by[param].label, valueText: "" });
  return {
    inputs,
    first: Object.fromEntries(inputs.map((i) => [i.param, i.value])),
    read: (v) => f.read(v, w),
    scene(v) {
      const s = f.scene(v, w, grip);
      const handles = (s.handles ?? []).map((h) => ({ ...h, id: `h-${h.param}`, value: v[h.param], step: by[h.param].step, label: by[h.param].label, valueText: by[h.param].show(v[h.param]) }));
      return { ...s, description: f.read(v, w), handles };
    },
  };
}
