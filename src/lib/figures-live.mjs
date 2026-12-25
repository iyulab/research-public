// Adds handles and sliders to the figures drawn at build time. Without this script the static drawing stays.
import "@iyulab/u-scene/element";
import { snapToStep } from "@iyulab/u-scene";
import { open } from "./figures.mjs";

const lang = document.documentElement.lang === "en" ? "en" : "ko";

for (const root of document.querySelectorAll("[data-figure]")) {
  const f = open(root.dataset.figure, lang);
  const still = root.querySelector("svg"), result = root.querySelector(".fig-read");
  const scene = document.createElement("u-scene");
  let v = f.first;
  const bars = f.inputs.map((i) => {
    const label = document.createElement("label"), name = document.createElement("span"), input = document.createElement("input"), out = document.createElement("output");
    name.textContent = i.label;
    Object.assign(input, { type: "range", min: i.min, max: i.max, step: i.step });
    input.addEventListener("input", () => set(i.param, Number(input.value)));
    label.append(name, input, out);
    return { i, label, input, out };
  });
  const paint = () => {
    scene.scene = f.scene(v);
    result.textContent = f.read(v);
    for (const { i, input, out } of bars) {
      input.value = v[i.param];
      out.textContent = i.show(v[i.param]);
      input.setAttribute("aria-valuetext", out.textContent);
    }
  };
  const set = (param, value) => {
    const next = snapToStep(value, f.inputs.find((i) => i.param === param));
    if (next === v[param]) return;
    v = { ...v, [param]: next };
    paint();
  };
  const panel = document.createElement("div");
  panel.className = "fig-inputs";
  panel.append(...bars.map((b) => b.label));
  scene.addEventListener("u-scene-param", (e) => set(e.detail.param, e.detail.value));
  scene.addEventListener("u-scene-error", () => { scene.replaceWith(still); panel.remove(); }, { once: true });
  paint();
  result.setAttribute("aria-live", "polite");
  still.replaceWith(scene);
  result.before(panel);
}
