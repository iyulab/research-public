// Reads an article aloud with the browser's own speech synthesis: no server, no audio files, no cost.
import { choose, sentences, usable } from "./speech.mjs";

const TEXT = {
  ko: { region: "듣기", play: "이어 듣기", pause: "일시 정지", again: "처음부터", prev: "앞 단락", next: "다음 단락", rate: "속도", times: "배", voice: "음성", online: "온라인", close: "닫기", end: "끝",
    table: "표는 화면에서 확인해 주세요.", code: "코드는 화면에서 확인해 주세요.", figure: "그림.",
    none: "이 기기에 한국어 음성이 없습니다. 운영체제 설정에서 한국어 음성을 설치하면 들을 수 있습니다.", failed: "음성을 재생하지 못했습니다. 다시 눌러 주세요." },
  en: { region: "Listen", play: "Resume", pause: "Pause", again: "From the start", prev: "Previous paragraph", next: "Next paragraph", rate: "Speed", times: "×", voice: "Voice", online: "online", close: "Close", end: "End",
    table: "See the table on the page.", code: "See the code on the page.", figure: "Figure.",
    none: "This device has no English voice. Install one in the system settings to listen.", failed: "The voice could not be played. Press again to retry." },
};
const RATES = [0.8, 1, 1.2, 1.5, 2];
const KEY = "listen";

type Unit = { el: Element; says: string[] };

export function listen(button: HTMLButtonElement) {
  if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return;
  const lang = document.documentElement.lang === "en" ? "en" : "ko";
  const t = TEXT[lang];
  const synth = window.speechSynthesis;
  const pref: { rate?: number; voice?: Record<string, string> } = (() => { try { return JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {}; } catch { return {}; } })();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch { /* kept for this visit only */ } };
  const voices = () => usable(synth.getVoices(), lang);

  let units: Unit[] = [], at = 0, line = 0, on = false, turn = 0;
  let lit: Element | null = null;
  let current: SpeechSynthesisUtterance | null = null; // held, since some browsers drop the end event of an unreferenced utterance

  function collect() {
    const out: Unit[] = [];
    const add = (el: Element, text: string) => { const says = sentences(text, lang); if (says.length) out.push({ el, says }); };
    const walk = (el: Element) => {
      if (el.matches(".cite, .contact, hr")) return;
      if (el.matches("figure")) { const c = el.querySelector("figcaption"); if (c?.textContent?.trim()) add(el, `${t.figure} ${c.textContent}`); return; }
      if (el.matches("pre")) { add(el, t.code); return; }
      const table = el.matches("table") ? el : null;
      if (table) { // a wide table cannot be followed by ear
        const rows = [...table.querySelectorAll("tr")];
        if (rows.some((r) => r.children.length > 3)) add(table, t.table);
        else rows.forEach((r) => add(r, [...r.children].map((c) => (c.textContent ?? "").trim().replace(/[.,]$/, "")).filter(Boolean).join(", ")));
        return;
      }
      if (el.matches("h2, h3, h4, p, li")) { add(el, el.textContent ?? ""); return; }
      [...el.children].forEach(walk);
    };
    document.querySelectorAll(".art-head .retract, .art-head h1, .art-head .dek").forEach((el) => add(el, el.textContent ?? ""));
    const prose = document.querySelector(".prose");
    if (prose) [...prose.children].forEach(walk);
    return out;
  }

  const bar = document.createElement("div");
  bar.className = "listen-bar";
  bar.hidden = true;
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", t.region);
  const make = (label: string, name: string, act: () => void) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = name; b.textContent = label;
    b.addEventListener("click", act);
    return b;
  };
  const pick = (label: string, act: (value: string) => void) => {
    const l = document.createElement("label"), s = document.createElement("select");
    l.append(label, s);
    s.addEventListener("change", () => { act(s.value); save(); if (on) play(); });
    return { l, s };
  };
  const status = document.createElement("span");
  status.className = "listen-now";
  const prev = make("◀\uFE0E◀\uFE0E", "listen-prev", () => move(-1)), next = make("▶\uFE0E▶\uFE0E", "listen-next", () => move(1));
  prev.setAttribute("aria-label", t.prev); next.setAttribute("aria-label", t.next);
  const main = make("", "listen-play", () => { if (at >= units.length) start(); else if (on) pause(); else play(); });
  const rate = pick(t.rate, (v) => { pref.rate = Number(v); });
  const voice = pick(t.voice, (v) => { pref.voice = { ...pref.voice, [lang]: v }; });
  rate.s.append(...RATES.map((r) => new Option(`${r}${t.times}`, String(r))));
  rate.s.value = String(RATES.includes(pref.rate ?? 1) ? pref.rate ?? 1 : 1);
  const controls = document.createElement("span"), settings = document.createElement("span");
  controls.append(prev, main, next);
  settings.append(rate.l, voice.l, make(t.close, "listen-close", close));
  bar.append(status, controls, settings);

  const light = (el: Element | null) => {
    const seen = (e: Element) => { const r = e.getBoundingClientRect(); return r.bottom > 80 && r.top < innerHeight - 80; };
    const follow = !lit || seen(lit); // a reader looking elsewhere is not pulled back
    lit?.classList.remove("is-reading");
    lit = el;
    if (!el) return;
    el.classList.add("is-reading");
    const r = el.getBoundingClientRect();
    if (follow && (r.top < 90 || r.bottom > innerHeight - bar.offsetHeight - 24))
      scrollTo({ top: scrollY + r.top - 140, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };
  const paint = (message?: string) => {
    const ended = at >= units.length;
    main.textContent = ended ? t.again : on ? t.pause : t.play;
    prev.disabled = at === 0; next.disabled = ended;
    status.textContent = message ?? (ended ? t.end : `${at + 1} / ${units.length}`);
  };
  const hush = () => { turn++; current = null; const busy = synth.speaking || synth.pending; if (busy) synth.cancel(); return busy; };

  function speak() {
    if (at >= units.length) { on = false; light(null); paint(); return; }
    const v = choose(voices(), lang, pref.voice?.[lang]);
    if (!v) { on = false; paint(t.none); return; }
    light(units[at].el); paint();
    const u = (current = new SpeechSynthesisUtterance(units[at].says[line]));
    u.voice = v; u.lang = v.lang; u.rate = pref.rate ?? 1;
    u.onend = () => { if (current !== u) return; if (++line >= units[at].says.length) { line = 0; at++; } speak(); };
    u.onerror = () => { if (current !== u) return; on = false; paint(t.failed); };
    synth.speak(u);
  }
  // Words given right after a cancel can be lost, so a short rest comes first.
  function play() { on = true; if (!hush()) { speak(); return; } const mine = turn; setTimeout(() => { if (mine === turn && on) speak(); }, 60); }
  // The browser's own pause does nothing on some devices: stop, and resume from the start of the sentence.
  function pause() { on = false; hush(); paint(); }
  function move(d: number) { at = Math.min(Math.max(at + d, 0), units.length); line = 0; if (on) play(); else { light(units[at]?.el ?? null); paint(); } }
  function start() { light(null); units = collect(); at = line = 0; play(); }
  function close() { on = false; hush(); light(null); bar.hidden = true; document.body.classList.remove("has-listen"); button.focus({ preventScroll: true }); }

  const open = () => {
    if (!bar.isConnected) document.body.append(bar);
    const list = voices(), chosen = choose(list, lang, pref.voice?.[lang]);
    voice.s.replaceChildren(...list.map((v) => new Option(v.name.replace(/\s*\(.*\)$/, "") + (v.localService === false ? ` (${t.online})` : ""), v.voiceURI, false, v === chosen)));
    voice.l.hidden = list.length < 2 && list[0]?.localService !== false;
    bar.hidden = false; document.body.classList.add("has-listen");
    start();
  };
  button.addEventListener("click", () => {
    // The list of voices can arrive late. Speak at once when it is there: some browsers require it within the press.
    if (synth.getVoices().length) { open(); return; }
    let done = false;
    const go = () => { if (!done) { done = true; open(); } };
    synth.addEventListener?.("voiceschanged", go, { once: true });
    setTimeout(go, 1500);
  });
  synth.getVoices(); // ask for the list early
  addEventListener("pagehide", () => { on = false; hush(); }); // some browsers keep talking after the page is left
  button.hidden = false;
}
