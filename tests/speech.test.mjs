import test from "node:test";
import assert from "node:assert/strict";
import { choose, sentences, usable } from "../src/lib/speech.mjs";

const say = (s, lang) => sentences(s, lang).join(" | ");

test("Korean text becomes words that can be followed by ear", () => {
  assert.equal(say("이를 승격 게이트(promotion gate)라고 부릅니다. 값은 0.85입니다.", "ko"), "이를 승격 게이트라고 부릅니다. | 값은 0.85입니다.");
  assert.equal(say("사인분류(KCD)는 1997~2025년 자료입니다.", "ko"), "사인분류 KCD는 1997에서 2025년 자료입니다.");
  assert.equal(say("언어 모델(LLM)는 다릅니다.", "ko"), "언어 모델 LLM은 다릅니다.");
  assert.equal(say("구간은 −0.001에서 +0.006입니다.", "ko"), "구간은 마이너스 0.001에서 +0.006입니다.");
  assert.equal(say("«승인 20건»뿐입니다", "ko"), "승인 20건 뿐입니다");
});

test("English text keeps initials together and reads ranges and signs", () => {
  assert.equal(say("See Jung, U. J. and others. It runs from −0.001 to 3.", "en"), "See Jung, U. J. and others. | It runs from minus 0.001 to 3.");
  assert.equal(say("Data of 1997–2025 (KCD).", "en"), "Data of 1997 to 2025 (KCD).");
  assert.deepEqual(sentences(" · — ", "en"), []);
});

test("a voice on the device comes first, an online one only when there is none", () => {
  const v = (name, lang, localService = true, d = false) => ({ name, lang, localService, voiceURI: name, default: d });
  const all = [v("Google 한국의", "ko-KR", false), v("Reed", "ko-KR"), v("Yuna", "ko_KR"), v("Konkani", "kok-IN"), v("Bad News", "en-US", true, true), v("Samantha", "en-US")];
  assert.deepEqual(usable(all, "ko").map((x) => x.name), ["Yuna"]);
  assert.deepEqual(usable(all, "en").map((x) => x.name), ["Samantha"]);
  assert.deepEqual(usable([all[0]], "ko").map((x) => x.name), ["Google 한국의"]);
  const two = [v("Minsu", "ko-KR"), v("Yuna", "ko-KR")];
  assert.equal(choose(two, "ko").name, "Yuna");
  assert.equal(choose(two, "ko", "Minsu").name, "Minsu", "the reader's choice wins");
  assert.equal(choose([], "ko"), undefined);
});
