// What to say and with which voice. No browser objects here, so the rules can be tested in Node.

/** @typedef {{ name: string, lang: string, voiceURI: string, localService?: boolean, default?: boolean }} Voice */

const closed = (c) => (/[가-힣]/.test(c) ? (c.charCodeAt(0) - 0xac00) % 28 > 0 : /[013678LMNR]/i.test(c)); // ends in a final consonant when spoken in Korean
const PAIR = { 은: "은는", 는: "은는", 이: "이가", 가: "이가", 을: "을를", 를: "을를", 과: "과와", 와: "과와" };

/** @type {Record<string, [RegExp, any][]>} */
const RULES = {
  ko: [
    // An original term in brackets is for the eye. An acronym stays, since the text uses it again, with the particle that fits it.
    [/([가-힣])\s*\(([A-Za-z][A-Za-z0-9 ,.'’&/−-]*)\)(?:([은는이가을를과와])(?=[\s,.]))?/g, (_, k, en, j) => {
      const short = (en.match(/^[A-Z][A-Z0-9&/-]+(?=,|$)/) || [""])[0];
      return short ? `${k} ${short}${j ? PAIR[j][closed(short.at(-1)) ? 0 : 1] : ""}` : k + (j || "");
    }],
    [/(\d)\s*[~–]\s*(?=\d)/g, "$1에서 "],
    [/(^|[^\d\p{L})\]%])−(?=\d)/gu, "$1마이너스 "], [/\s*×\s*/g, " 곱하기 "], [/\s*÷\s*/g, " 나누기 "],
    [/\s*≤\s*/g, " 이하 "], [/\s*≥\s*/g, " 이상 "],
  ],
  en: [
    [/(\d)\s*[~–]\s*(?=\d)/g, "$1 to "],
    [/(^|[^\d\p{L})\]%])−(?=\d)/gu, "$1minus "], [/\s*×\s*/g, " times "], [/\s*÷\s*/g, " divided by "],
    [/\s*≤\s*/g, " at most "], [/\s*≥\s*/g, " at least "],
  ],
};
/** @type {[RegExp, string][]} */
const BOTH = [[/\s*→\s*/g, ", "], [/\s*·\s*/g, ", "], [/["“”«»[\]{}*_`↗]/g, " "], [/\s+([,.?!])/g, "$1"], [/\s+/g, " "]];

/** The sentences of a text, as they are to be spoken. One utterance each: some browsers fall silent in a long one.
 * @param {string} text @param {string} lang @returns {string[]} */
export function sentences(text, lang) {
  const said = [...RULES[lang], ...BOTH].reduce((t, [a, b]) => t.replace(a, b), text.replace(/\s+/g, " ").trim()).trim();
  // A full stop after a single capital is an initial, not the end of a sentence.
  return said.split(/(?<=[.?!])(?<!\b[A-Z]\.)\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x));
}

// Joke and effect voices that macOS lists among the English ones.
const EFFECT = /^(albert|bad news|bahh|bells|boing|bubbles|cellos|wobble|fred|good news|jester|junior|kathy|organ|superstar|ralph|trinoids|whisper|zarvox|grandma|grandpa|rocko|eddy|flo|reed|sandy|shelley)\b/i;
const NATURAL = { ko: /yuna|유나|heami|sunhi|injoon/i, en: /samantha|ava|allison|zoe|aria|jenny|zira|daniel|karen/i };

/** The voices for a language: those on the device, or the browser's online ones when the device has none.
 * @template {Voice} V @param {V[]} all @param {"ko" | "en"} lang @returns {V[]} */
export function usable(all, lang) {
  const mine = all.filter((v) => v.lang.toLowerCase().split(/[-_]/)[0] === lang);
  const local = mine.filter((v) => v.localService !== false);
  const list = local.length ? local : mine;
  const plain = list.filter((v) => !EFFECT.test(v.name));
  return plain.length ? plain : list;
}

/** The voice the reader chose, else one known to sound natural, else the default.
 * @template {Voice} V @param {V[]} list @param {"ko" | "en"} lang @param {string} [saved] @returns {V | undefined} */
export const choose = (list, lang, saved) =>
  list.find((v) => v.voiceURI === saved) ?? list.find((v) => NATURAL[lang].test(v.name)) ?? list.find((v) => v.default) ?? list[0];
