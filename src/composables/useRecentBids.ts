import { onMounted, onUnmounted, ref, type Ref } from "vue";
import { getAuctionItem, type SearchItemDto } from "@/api/auction";
import { auctionHub } from "@/realtime/auctionHub";

export type RecentBid = {
  key: string;
  itemId: number;
  itemName: string;
  thumbnailImageUrl: string;
  userId: number;
  userName: string;
  price: number;
  time: number;
};

/** 表示中の商品に入った入札を、新しい順に limit 件まで持つ */
export function useRecentBids(items: Ref<SearchItemDto[]>, limit: number) {
  const bids = ref<RecentBid[]>([]);

  function add(entries: RecentBid[]) {
    const byKey = new Map(bids.value.map((b) => [b.key, b]));
    for (const entry of entries) byKey.set(entry.key, entry);
    bids.value = [...byKey.values()]
      .sort((a, b) => b.time - a.time || b.price - a.price)
      .slice(0, limit);
  }

  function toBid(
    item: Pick<SearchItemDto, "id" | "name" | "thumbnailImageUrl">,
    bid: { userId: number; userName: string; price: number; time: number },
  ): RecentBid {
    return {
      key: `${item.id}-${bid.price}`,
      itemId: item.id,
      itemName: item.name,
      thumbnailImageUrl: item.thumbnailImageUrl,
      ...bid,
    };
  }

  /** 最初の表示用に、商品の入札履歴から埋める */
  async function seed(targets: SearchItemDto[]) {
    const details = await Promise.allSettled(
      targets.map((x) => getAuctionItem(x.id)),
    );
    add(
      details.flatMap((d) =>
        d.status !== "fulfilled"
          ? []
          : d.value.bidHistories.map((h) =>
              toBid(d.value, {
                userId: Number(h.userId),
                userName: h.username,
                price: h.bidAmount,
                time: new Date(h.bidTime).getTime(),
              }),
            ),
      ),
    );
  }

  let unbind: (() => void) | null = null;
  onMounted(() => {
    unbind = auctionHub.onBidUpdate((dto) => {
      const item = items.value.find((x) => x.id === dto.auctionItemId);
      if (!item) return;
      add([
        toBid(item, {
          userId: dto.currentHighestBidUserId,
          userName: dto.currentHighestBidUserName,
          price: dto.currentPrice,
          time: new Date(dto.bidTime).getTime(),
        }),
      ]);
    });
  });
  onUnmounted(() => unbind?.());

  return { bids, seed };
}
