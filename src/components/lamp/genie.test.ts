import { describe, expect, it } from "vitest";
import { genieLine } from "@/components/lamp/genie";

const base = {
  remainingSeconds: 30,
  ended: false,
  isHighest: false,
  overtaken: false,
  bidderName: "にゃんこ山田",
  price: 1286,
};

describe("genieLine", () => {
  it.each([
    [
      "ほかの人が最高",
      {},
      "このままならにゃんこ山田 さんが1,286円で落札だよ",
      "smiling",
    ],
    [
      "入札がない",
      { bidderName: null },
      "まだだれも入札していないよ",
      "smiling",
    ],
    ["残り10秒", { remainingSeconds: 10 }, "もうすぐ決まっちゃうよ", "pray"],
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
    [
      "ほかの人が落札",
      { ended: true },
      "にゃんこ山田 さん、おみごと！",
      "smiling",
    ],
    [
      "入札がないまま終了",
      { ended: true, bidderName: null },
      "だれも入札しなかったよ",
      "normal",
    ],
    [
      "自分が落札",
      { ended: true, isHighest: true },
      "おめでとう！きみのものだよ",
      "smiling",
    ],
  ])("%s", (_, situation, text, mood) => {
    const line = genieLine({ ...base, ...situation });
    expect(line.lines.join("")).toBe(text);
    expect(line.mood).toBe(mood);
  });
});
