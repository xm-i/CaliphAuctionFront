import { describe, expect, it } from "vitest";
import { genieLine } from "@/components/lamp/genie";

const base = {
  remainingSeconds: 30,
  ended: false,
  isHighest: false,
  overtaken: false,
};

describe("genieLine", () => {
  it.each([
    ["何も起きていない", {}, "ふだんのせりふ", "smiling"],
    ["残り10秒", { remainingSeconds: 10 }, "もうすぐ吸い込んじゃうよ", "pray"],
    [
      "自分が最高",
      { isHighest: true, remainingSeconds: 5 },
      "いまは、きみが1位。このまま待ってみる？",
      "smiling",
    ],
    [
      "抜かれた",
      { overtaken: true, remainingSeconds: 5 },
      "あっ、抜かれちゃった！",
      "normal",
    ],
    ["ほかの人が落札", { ended: true }, "吸い込んだ！", "smiling"],
    [
      "自分が落札",
      { ended: true, isHighest: true },
      "おめでとう！きみのものだよ",
      "smiling",
    ],
  ])("%s", (_, situation, text, mood) => {
    const line = genieLine({ ...base, ...situation }, ["ふだんの", "せりふ"]);
    expect(line.lines.join("")).toBe(text);
    expect(line.mood).toBe(mood);
  });
});
