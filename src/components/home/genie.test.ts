import { describe, expect, it } from "vitest";
import { genieLine } from "@/components/home/genie";

const base = {
  leadName: "iPhone 16e",
  remainingSeconds: 30,
  ended: false,
  isHighest: false,
  overtaken: false,
};

describe("genieLine", () => {
  it.each([
    ["つぎの商品", {}, "つぎはiPhone 16eを吸い込むよ", "smiling"],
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
    ["商品なし", { leadName: null }, "つぎの商品を準備しているよ", "normal"],
  ])("%s", (_, situation, text, mood) => {
    const line = genieLine({ ...base, ...situation });
    expect(line.lines.join("")).toBe(text);
    expect(line.mood).toBe(mood);
  });
});
