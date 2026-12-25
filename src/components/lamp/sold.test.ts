import { describe, expect, it } from "vitest";
import { AuctionStatus } from "@/api/auction";
import { soldTo } from "@/components/lamp/sold";

const item = {
  status: AuctionStatus.Ended,
  currentHighestBidUserName: "にゃんこ山田",
  currentPrice: 1286,
};

describe("soldTo", () => {
  it("落札した人の名前と価格を返す", () => {
    expect(soldTo(item, false)).toEqual({
      name: "にゃんこ山田 さん",
      price: 1286,
    });
    expect(soldTo(item, true)).toEqual({ name: "あなた", price: 1286 });
  });

  it("開催中や、入札がないまま終わった商品では null", () => {
    expect(soldTo({ ...item, status: AuctionStatus.Active }, false)).toBeNull();
    expect(
      soldTo({ ...item, currentHighestBidUserName: null }, false),
    ).toBeNull();
  });
});
