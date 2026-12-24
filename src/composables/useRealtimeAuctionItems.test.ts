import { createApp, defineComponent, h } from "vue";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuctionStatus, type SearchItemDto } from "@/api/auction";

const mocks = vi.hoisted(() => ({
  getAuctionItem: vi.fn(),
  setVisibleItems: vi.fn(async () => {}),
  onBidUpdate: null as null | ((dto: unknown) => void),
  onAuctionClosed: null as null | ((dto: unknown) => Promise<void>),
}));

vi.mock("@/api/auction", () => ({
  AuctionStatus: { Preparing: 0, Active: 1, Ended: 2 },
  getAuctionItem: mocks.getAuctionItem,
}));
vi.mock("@/realtime/auctionHub", () => ({
  auctionHub: {
    onBidUpdate: (cb: (dto: unknown) => void) => {
      mocks.onBidUpdate = cb;
      return () => (mocks.onBidUpdate = null);
    },
    onAuctionClosed: (cb: (dto: unknown) => Promise<void>) => {
      mocks.onAuctionClosed = cb;
      return () => (mocks.onAuctionClosed = null);
    },
    onResync: () => () => {},
    setVisibleItems: mocks.setVisibleItems,
  },
}));

import { useRealtimeAuctionItems } from "@/composables/useRealtimeAuctionItems";

function item(id: number, endsInSeconds: number): SearchItemDto {
  return {
    id,
    name: `商品${id}`,
    thumbnailImageUrl: "",
    currentPrice: 100,
    bidIncrement: 1,
    bidPointCost: 50,
    endTime: new Date(Date.now() + endsInSeconds * 1000),
    categoryId: 1,
    status: AuctionStatus.Active,
    currentHighestBidUserName: null,
    currentHighestBidUserId: null,
  };
}

function bid(id: number, price: number, endsInSeconds: number) {
  mocks.onBidUpdate?.({
    auctionItemId: id,
    currentPrice: price,
    endTime: new Date(Date.now() + endsInSeconds * 1000).toISOString(),
    bidTime: new Date().toISOString(),
    bidId: 1,
    currentHighestBidUserId: 9,
    currentHighestBidUserName: "にゃんこ山田",
  });
}

async function mountItems(
  list: SearchItemDto[],
  options: { sortByEndTime?: boolean } = {},
) {
  let api!: ReturnType<typeof useRealtimeAuctionItems>;
  const app = createApp(
    defineComponent({
      setup() {
        api = useRealtimeAuctionItems({
          fetchFn: async () => ({
            items: list
              .filter((x) => x.status === AuctionStatus.Active)
              .slice(0, 3)
              .map((x) => ({ ...x })),
            totalCount: list.length,
          }),
          maxCount: () => 3,
          removalDelayMs: 6_000,
          ...options,
        });
        return () => h("div");
      },
    }),
  );
  app.mount(document.createElement("div"));
  await vi.advanceTimersByTimeAsync(0);
  return { app, ids: () => api.items.value.map((x) => x.id), api };
}

async function close(list: SearchItemDto[], id: number) {
  const target = list.find((x) => x.id === id)!;
  target.status = AuctionStatus.Ended;
  mocks.getAuctionItem.mockResolvedValue({ ...target });
  await mocks.onAuctionClosed?.({ auctionItemId: id });
}

describe("useRealtimeAuctionItems", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mocks.setVisibleItems.mockClear();
  });
  afterEach(() => vi.useRealTimers());

  it("入札を反映しても並びは変えない", async () => {
    const { ids, api, app } = await mountItems(
      [item(1, 10), item(2, 20), item(3, 30)],
      { sortByEndTime: true },
    );
    bid(1, 101, 35);
    expect(ids()).toEqual([1, 2, 3]);
    expect(api.items.value[0].currentPrice).toBe(101);
    expect(api.items.value[0].currentHighestBidUserName).toBe("にゃんこ山田");
    app.unmount();
  });

  it("終了した商品は少し残してから外し、補充して終了の早い順に並べ直す", async () => {
    const list = [item(1, 10), item(2, 20), item(3, 30), item(4, 40)];
    const { ids, app } = await mountItems(list, { sortByEndTime: true });
    bid(2, 101, 35);

    await close(list, 1);
    await vi.advanceTimersByTimeAsync(5_900);
    expect(ids()).toEqual([1, 2, 3]);

    await vi.advanceTimersByTimeAsync(200);
    expect(ids()).toEqual([3, 2, 4]);
    expect(mocks.setVisibleItems).toHaveBeenLastCalledWith([3, 2, 4]);
    app.unmount();
  });

  it("sortByEndTime を指定しなければ、終了しても残りの並びを保つ", async () => {
    const list = [item(1, 10), item(2, 20), item(3, 30), item(4, 40)];
    const { ids, app } = await mountItems(list);
    bid(2, 101, 35);
    await close(list, 1);
    await vi.advanceTimersByTimeAsync(6_100);
    expect(ids()).toEqual([2, 3, 4]);
    app.unmount();
  });

  it("画面を離れたら更新を受け取らない", async () => {
    const { app } = await mountItems([item(1, 10)]);
    app.unmount();
    expect(mocks.onBidUpdate).toBeNull();
    expect(mocks.onAuctionClosed).toBeNull();
  });
});
