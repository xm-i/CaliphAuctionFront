import { describe, expect, it } from "vitest";
import { savingsPercent } from "@/lib/savings";

describe("savingsPercent", () => {
  it.each([
    [99_800, 1_286, 98],
    [100, 100, 0],
    [100, 120, 0],
    [0, 100, 0],
  ])("元値 %i 円、いま %i 円なら %i%%", (original, current, percent) => {
    expect(savingsPercent(original, current)).toBe(percent);
  });
});
