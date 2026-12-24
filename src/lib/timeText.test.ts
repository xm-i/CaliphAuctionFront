import { describe, expect, it } from "vitest";
import { agoText, remainingText, bidTimeText } from "@/lib/timeText";

describe("remainingText", () => {
  it.each([
    [-5, "0秒"],
    [0, "0秒"],
    [18.9, "18秒"],
    [60, "1分00秒"],
    [192, "3分12秒"],
    [599, "9分59秒"],
    [600, "10分"],
    [3599, "59分"],
    [3900, "1時間5分"],
  ])("%d秒 → %s", (seconds, expected) => {
    expect(remainingText(seconds)).toBe(expected);
  });
});

describe("agoText", () => {
  it.each([
    [-3, "たった今"],
    [1.9, "たった今"],
    [19, "19秒前"],
    [75, "1分前"],
    [7300, "2時間前"],
  ])("%d秒 → %s", (seconds, expected) => {
    expect(agoText(seconds)).toBe(expected);
  });
});

describe("bidTimeText", () => {
  it("1日以内は経過時間、それより前は日時で出す", () => {
    const time = new Date(2026, 0, 5, 3, 7);
    expect(bidTimeText(time, time.getTime() + 180_000)).toBe("3分前");
    expect(bidTimeText(time, time.getTime() + 86_400_000)).toBe("1/5 3:07");
  });
});
