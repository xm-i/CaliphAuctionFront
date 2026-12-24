import { createApp, defineComponent, h } from "vue";
import { AxiosError, type AxiosResponse } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuctionStatus, type AuctionDetailDto } from "@/api/auction";

const mocks = vi.hoisted(() => ({
  getAuctionItem: vi.fn(),
  subscribeItem: vi.fn(async () => {}),
  unsubscribeItem: vi.fn(async () => {}),
  bid: null as null | ((dto: unknown) => void),
  closed: null as null | ((dto: unknown) => void),
  resync: null as null | (() => void),
}));

vi.mock("@/api/auction", () => ({
  AuctionStatus: { Preparing: 0, Active: 1, Ended: 2 },
  getAuctionItem: mocks.getAuctionItem,
}));
vi.mock("@/realtime/auctionHub", () => {
  const bind = (key: "bid" | "closed" | "resync") => (cb: never) => {
    mocks[key] = cb;
    return () => (mocks[key] = null);
  };
  return {
    auctionHub: {
      onBidUpdate: bind("bid"),
      onAuctionClosed: bind("closed"),
      onResync: bind("resync"),
      subscribeItem: mocks.subscribeItem,
      unsubscribeItem: mocks.unsubscribeItem,
    },
  };
});

import { useAuctionDetail } from "@/composables/useAuctionDetail";

function detail(price: number, extra: Partial<AuctionDetailDto> = {}) {
  return {
    id: 1,
    currentPrice: price,
    bidCount: price - 100,
    status: AuctionStatus.Active,
    endTime: new Date("2026-01-01T00:00:00Z"),
    currentHighestBidUserId: 2,
    currentHighestBidUserName: "買うぞー！",
    bidHistories: Array.from({ length: 20 }, (_, i) => ({
      userId: 2,
      username: "買うぞー！",
      bidAmount: price - i,
      bidTime: new Date(),
    })),
    ...extra,
  } as AuctionDetailDto;
}

function bid(price: number, auctionItemId = 1) {
  mocks.bid?.({
    auctionItemId,
    currentPrice: price,
    endTime: "2026-01-01T00:01:00Z",
    bidTime: "2026-01-01T00:00:30Z",
    bidId: 9,
    currentHighestBidUserId: 3,
    currentHighestBidUserName: "にゃんこ山田",
  });
}

const flush = () => new Promise((r) => setTimeout(r));

async function mountDetail() {
  let api!: ReturnType<typeof useAuctionDetail>;
  const app = createApp(
    defineComponent({
      setup() {
        api = useAuctionDetail(1);
        return () => h("div");
      },
    }),
  );
  app.mount(document.createElement("div"));
  await flush();
  return { app, api };
}

describe("useAuctionDetail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getAuctionItem.mockResolvedValue(detail(200));
  });

  it("入札が届くと、価格と履歴と回数に反映する", async () => {
    const { api } = await mountDetail();
    expect(mocks.subscribeItem).toHaveBeenCalledWith(1);
    bid(201);
    const item = api.item.value!;
    expect(item.currentPrice).toBe(201);
    expect(item.currentHighestBidUserName).toBe("にゃんこ山田");
    expect(item.endTime).toEqual(new Date("2026-01-01T00:01:00Z"));
    expect(item.bidCount).toBe(101);
    expect(item.bidHistories).toHaveLength(20);
    expect(item.bidHistories[0].bidAmount).toBe(201);
  });

  it("ほかの商品の入札と、すでに反映した入札は数えない", async () => {
    const { api } = await mountDetail();
    bid(500, 2);
    bid(200);
    bid(199);
    expect(api.item.value!.currentPrice).toBe(200);
    expect(api.item.value!.bidCount).toBe(100);
    expect(api.item.value!.bidHistories[0].username).toBe("買うぞー！");
  });

  it("取り直している間に届いた入札を、古い内容で上書きしない", async () => {
    const { api } = await mountDetail();
    let respond!: (d: AuctionDetailDto) => void;
    mocks.getAuctionItem.mockReturnValue(new Promise((r) => (respond = r)));
    const refreshing = api.refresh();
    bid(201);
    respond(detail(200));
    await refreshing;
    expect(api.item.value!.currentPrice).toBe(201);
  });

  it("この商品の終了が届いたときだけ取り直す", async () => {
    const { api } = await mountDetail();
    mocks.getAuctionItem.mockResolvedValue(
      detail(200, { status: AuctionStatus.Ended }),
    );
    mocks.closed?.({ auctionItemId: 2 });
    await flush();
    expect(api.item.value!.status).toBe(AuctionStatus.Active);
    mocks.closed?.({ auctionItemId: 1 });
    await flush();
    expect(api.item.value!.status).toBe(AuctionStatus.Ended);
  });

  it("商品がないときと通信に失敗したときを分け、読み込み直せる", async () => {
    mocks.getAuctionItem.mockRejectedValue(
      new AxiosError("", "", undefined, undefined, {
        status: 404,
      } as AxiosResponse),
    );
    const { api } = await mountDetail();
    expect(api.error.value).toBe("missing");

    mocks.getAuctionItem.mockRejectedValue(new AxiosError("Network Error"));
    await api.load();
    expect(api.error.value).toBe("failed");

    mocks.getAuctionItem.mockResolvedValue(detail(200));
    await api.load();
    expect(api.error.value).toBeNull();
    expect(api.item.value!.currentPrice).toBe(200);
  });

  it("画面を離れたら購読をやめる", async () => {
    const { app } = await mountDetail();
    app.unmount();
    expect(mocks.unsubscribeItem).toHaveBeenCalledWith(1);
    expect([mocks.bid, mocks.closed, mocks.resync]).toEqual([null, null, null]);
  });
});
